// Load environment variables before importing services that depend on them.
require("dotenv").config();

// Core HTTP and app bootstrap dependencies.
const http = require("http");
const app = require("./src/app");
const connectToDB = require("./src/db/db");
const initSocketServer = require("./src/socket/socket.service");

// Wrap Express app in an HTTP server so Socket.IO can attach to it.
const httpServer = http.createServer(app);

// Start database, socket server, and HTTP listener in sequence.
async function startServer() {

  try {

    await connectToDB();

    // Initialize WebSocket handlers on the same server instance.
    initSocketServer(httpServer);

    // Start accepting incoming requests.
    httpServer.listen(process.env.PORT, () => {

      console.log("Server started on port", process.env.PORT);
    });

  } catch (error) {

    console.error("Server start error:", error);
    
  }
}

// Bootstrap application startup.
startServer();