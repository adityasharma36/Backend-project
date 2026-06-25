// ================================
// Import required modules
// ================================
const { Server } = require("socket.io"); // Socket.io server
const cookie = require("cookie"); // Cookie parser
const jwt = require("jsonwebtoken"); // JWT verification

const UserModel = require("../model/user.model"); // User DB model
const { generateResponse, generateEmbedding } = require("../service/ai.service"); // Gemini AI
const { createMemory, queryMemory } = require("../service/vector.service"); // Pinecone
const messageModel = require("../model/message.model"); // MongoDB message model

function getClientFacingErrorMessage(error) {
  const message = error?.message || "";

  if (message.includes("No AI provider key found")) {
    return "AI service key missing hai. Backend .env me GEMINI_API_KEY ya OPENAI_API_KEY set karo.";
  }

  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("quota")) {
    return "AI quota exceed ho gaya. Thodi der baad retry karo ya fallback provider key configure karo.";
  }

  return "Something went wrong. Please retry.";
}


// ================================
// Initialize Socket Server
// ================================
function initSocketServer(httpServer) {

  const io = new Server(httpServer); // Create socket instance

  // ================================
  // 🔐 Authentication Middleware
  // ================================
  io.use(async (socket, next) => {
    try {

      // Parse cookies
      const cookies = cookie.parse(socket.handshake.headers?.cookie || "");

      // If no token found
      if (!cookies.token) {
        return next(new Error("Authentication error: No token"));
      }

      // Verify JWT token
      const decoded = jwt.verify(cookies.token, process.env.JWT_SIGN);

      // Find user in database
      const user = await UserModel.findById(decoded.id);

      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      // Attach user to socket
      socket.user = user;

      next();

    } catch (error) {
      console.error("🔐 Auth Error:", error.message);
      next(new Error("Authentication error"));
    }
  });


  // ================================
  // 🔌 Connection Event
  // ================================
  io.on("connection", (socket) => {

    console.log("✅ User connected:", socket.user.email);

    socket.on("ai-message", async (messagePayload) => {

      try {

        // Validate payload
        if (!messagePayload?.content || !messagePayload?.chat) {
          console.log("❌ Invalid payload");
          return;
        }

        const { content, chat } = messagePayload;
        socket.isCancelled = false;

      
        // 1️⃣ Save user message + generate embedding (parallel)
      
        const savedUserMessage = await messageModel.create({
          chat,
          user: socket.user._id,
          content,
          role: "user",
        });

        let userVector = null;
        try {
          userVector = await generateEmbedding(content);
        } catch (embeddingError) {
          console.log("[AI] user embedding skipped ->", embeddingError.message);
        }

      
        // 2️⃣ Store user embedding (non-blocking)
      
        if (userVector?.length) {
          createMemory({
            vector: userVector,
            messageId: savedUserMessage._id.toString(),
            metadata: {
              chat: chat.toString(),
              user: socket.user._id.toString(),
              content,
            },
          }).catch(console.error);
        }

      
        // 3️⃣ Retrieve memory + recent chat (parallel)
      
        const memoryPromise = userVector?.length
          ? queryMemory({
              queryVector: userVector,
              limit: 3,
              metadata: {
                chat: { $eq: chat.toString() }, // ✅ Correct Pinecone filter
              },
            }).catch((memoryError) => {
              console.log("[AI] memory query skipped ->", memoryError.message);
              return [];
            })
          : Promise.resolve([]);

        const [memory, chatHistoryRaw] = await Promise.all([
          memoryPromise,
          messageModel.find({ chat })
            .sort({ createdAt: -1 })
            .limit(4)
            .lean(),
        ]);

        // Reverse chat after fetch
        const chatHistory = chatHistoryRaw.reverse();

      
        // 4️⃣ Prepare short-term memory
      
        const shortTermMemo = chatHistory.map(item => ({
          role: item.role,
          parts: [{ text: item.content }],
        }));

      
        // 5️⃣ Prepare long-term memory safely
      
        const memoryText = memory?.length
          ? memory
              .map(item => item.metadata?.content)
              .filter(Boolean)
              .join("\n")
          : "No previous relevant memory.";

        const longTermMemo = [
          {
            role: "user",
            parts: [
              {
                text: `Use the following past relevant messages only if helpful:\n\n${memoryText}`
              }
            ]
          }
        ];

      
        // 6️⃣ Generate AI response
      
        const response = await generateResponse([
          ...longTermMemo,
          ...shortTermMemo
        ]);

      
        // 7️⃣ Stream response word by word
      
        const words = response.split(" ");
        let wordIndex = 0;
        let fullEmitted = "";

        await new Promise((resolve) => {
          const interval = setInterval(() => {
            if (socket.isCancelled || wordIndex >= words.length) {
              clearInterval(interval);
              socket.streamInterval = null;
              socket.emit("ai-done", { chat });
              resolve();
              return;
            }
            const chunk = words.slice(wordIndex, wordIndex + 3).join(" ") + " ";
            wordIndex += 3;
            fullEmitted += chunk;
            socket.emit("ai-chunk", { content: chunk, chat });
          }, 40);
          socket.streamInterval = interval;
        });

      
        // 8️⃣ Save AI message + generate embedding (parallel)
      
        const textToSave = fullEmitted.trim();
        if (textToSave) {
          const savedAIMessage = await messageModel.create({
            chat,
            user: socket.user._id,
            content: textToSave,
            role: "model",
          });

          let responseVector = null;
          try {
            responseVector = await generateEmbedding(textToSave);
          } catch (embeddingError) {
            console.log("[AI] response embedding skipped ->", embeddingError.message);
          }

      
          // 9️⃣ Store AI embedding (non-blocking)
      
          if (responseVector?.length) {
            createMemory({
              vector: responseVector,
              messageId: savedAIMessage._id.toString(),
              metadata: {
                chat: chat.toString(),
                user: socket.user._id.toString(),
                content: textToSave,
              },
            }).catch(console.error);
          }
        }

      } catch (error) {

        console.error("🔥 AI MESSAGE ERROR:", error);

        socket.emit("ai-chunk", {
          content: getClientFacingErrorMessage(error),
          chat: messagePayload?.chat,
        });
        socket.emit("ai-done", { chat: messagePayload?.chat });
      }
    });

    socket.on("cancel-message", () => {
      socket.isCancelled = true;
      if (socket.streamInterval) {
        clearInterval(socket.streamInterval);
        socket.streamInterval = null;
      }
    });

    socket.on("disconnect", () => {
      console.log("❌ User disconnected:", socket.user.email);
    });

  });
}

module.exports = initSocketServer;