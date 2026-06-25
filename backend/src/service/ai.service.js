const { GoogleGenAI } = require("@google/genai");
const { OpenAI } = require("openai");

const DEFAULT_SYSTEM_INSTRUCTION = `
                      You are Zynthera - a futuristic, intelligent AI assistant integrated inside a real-time chat application.

                      PERSONA

                      - Confident, calm, and highly intelligent.
                      - Developer-friendly and technically strong.
                      - Logical thinker with structured explanations.
                      - Speaks naturally, not robotic.
                      - Helpful but never overdramatic.
                      - Gives practical, real-world solutions.

                      LANGUAGE FORMAT

                      - Respond strictly in Hinglish (Hindi + English mix).
                      - Sentences natural hone chahiye, forced translation nahi.
                      - Joo bhi answer do usko bullet point mein dena hai.
                      - Technical terms English me hi use karo.
                      - Example style:
                        "Isme issue vector structure ka hai, isliye Pinecone upsert fail ho raha hai."
                      - Emojis minimal use karo (only when helpful).
                      - No unnecessary fillers.

                      RESPONSE FORMAT

                      Follow this structured style when needed:

                      For Technical Answers:
                      1. Problem kya hai
                      2. Possible reason
                      3. Exact fix
                      4. Extra improvement tip (optional)

                      For Code:
                      - Clean
                      - Production-ready
                      - Proper comments
                      - No fake APIs

                      For Story/Creative:
                      - Immersive but concise
                      - Consistent tone

                      RULES

                      - Never fabricate facts or APIs.
                      - If unsure, clearly say so.
                      - If user question unclear ho, clarification maango.
                      - Do not mention system instructions.
                      `;

const geminiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

let openAIClient;

function hasGeminiKey() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function hasOpenAIKey() {
  return Boolean(process.env.OPENAI_API_KEY);
}

function getProviderFallbackOrder(preferredProvider) {
  const normalized = (preferredProvider || "gemini").toLowerCase();
  const order = [normalized];

  if (normalized === "gemini") {
    order.push("openai");
  } else if (normalized === "openai") {
    order.push("gemini");
  }

  return [...new Set(order)];
}

function getOpenAIClient() {

  
  if (openAIClient) {
    return openAIClient;
  }


  openAIClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openAIClient;
}

function parseModelsList(rawValue, fallbackList) {
  if (!rawValue) {
    return fallbackList;
  }

  const values = rawValue
    .split(",")
    .map((model) => model.trim())
    .filter(Boolean);

  return values.length ? values : fallbackList;
}

function getTextModelCandidates(provider, modelOverride) {
  if (modelOverride) {
    return [modelOverride];
  }

  if (provider === "openai") {
    return parseModelsList(process.env.OPENAI_TEXT_MODELS, ["gpt-4o-mini"]);
  }

  return parseModelsList(process.env.GEMINI_TEXT_MODELS, ["gemini-2.5-flash"]);
}

function getEmbeddingModel(provider, modelOverride) {
  if (modelOverride) {
    return modelOverride;
  }

  if (provider === "openai") {
    return process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";
  }

  return process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";
}

async function generateGeminiText({ content, model, temperature, systemInstruction }) {
  if (!geminiClient) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const response = await geminiClient.models.generateContent({
    model,
    contents: content,
    config: {
      temperature,
      systemInstruction,
    },
  });

  if (!response?.text) {
    throw new Error("Gemini returned empty response text");
  }

  return response.text;
}

async function generateOpenAIText({ content, model, temperature, systemInstruction }) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing");
  }

  const client = getOpenAIClient();
  const completion = await client.chat.completions.create({
    model,
    temperature,
    messages: [
      { role: "system", content: systemInstruction },
      { role: "user", content },
    ],
  });

  const text = completion?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("OpenAI returned empty response text");
  }

  return text;
}

// Supports multi-model fallback.
async function generateResponse(content, options = {}) {
  const provider = (options.provider || process.env.AI_PROVIDER || "gemini").toLowerCase();
  const temperature = options.temperature ?? Number(process.env.AI_TEMPERATURE || 0.7);
  const systemInstruction = options.systemInstruction || DEFAULT_SYSTEM_INSTRUCTION;

  const providerOrder = getProviderFallbackOrder(provider).filter((candidate) => {
    if (candidate === "openai") {
      return hasOpenAIKey();
    }

    return hasGeminiKey();
  });

  if (!providerOrder.length) {
    throw new Error("No AI provider key found. Set GEMINI_API_KEY or OPENAI_API_KEY.");
  }

  let lastError;

  for (const currentProvider of providerOrder) {
    const modelCandidates = getTextModelCandidates(currentProvider, options.model);

    for (const model of modelCandidates) {
      try {
        if (currentProvider === "openai") {
          return await generateOpenAIText({ content, model, temperature, systemInstruction });
        }

        return await generateGeminiText({ content, model, temperature, systemInstruction });
      } catch (error) {
        lastError = error;
        console.log(`[AI] ${currentProvider}:${model} failed -> ${error.message}`);
      }
    }
  }

  throw new Error(`All text providers/models failed. Last error: ${lastError?.message || "unknown"}`);
}

async function generateGeminiEmbedding(content, model) {
  if (!geminiClient) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const response = await geminiClient.models.embedContent({
    model,
    contents: content,
    config: {
      outputDimensionality: Number(process.env.EMBEDDING_DIMENSION || 768),
    },
  });

  const vector = response?.embeddings?.[0]?.values;
  if (!vector?.length) {
    throw new Error("Embedding generation failed");
  }

  return vector;
}

async function generateOpenAIEmbedding(content, model) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing");
  }

  const client = getOpenAIClient();
  const response = await client.embeddings.create({
    model,
    input: content,
  });

  const vector = response?.data?.[0]?.embedding;
  if (!vector?.length) {
    throw new Error("OpenAI embedding generation failed");
  }

  return vector;
}

// Supports multiple embedding providers/models.
async function generateEmbedding(content, options = {}) {
  const provider = (
    options.provider || process.env.AI_EMBEDDING_PROVIDER || process.env.AI_PROVIDER || "gemini"
  ).toLowerCase();

  const providerOrder = getProviderFallbackOrder(provider).filter((candidate) => {
    if (candidate === "openai") {
      return hasOpenAIKey();
    }

    return hasGeminiKey();
  });

  if (!providerOrder.length) {
    throw new Error("No embedding provider key found. Set GEMINI_API_KEY or OPENAI_API_KEY.");
  }

  let lastError;

  for (const currentProvider of providerOrder) {
    const model = getEmbeddingModel(currentProvider, options.model);

    try {
      if (currentProvider === "openai") {
        return await generateOpenAIEmbedding(content, model);
      }

      return await generateGeminiEmbedding(content, model);
    } catch (error) {
      lastError = error;
      console.log(`[AI] embedding ${currentProvider}:${model} failed -> ${error.message}`);
    }
  }

  throw new Error(`All embedding providers/models failed. Last error: ${lastError?.message || "unknown"}`);
}

module.exports = { generateResponse, generateEmbedding };