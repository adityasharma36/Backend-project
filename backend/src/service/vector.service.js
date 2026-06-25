// Import Pinecone SDK
const { Pinecone } = require('@pinecone-database/pinecone');

// Initialize Pinecone client
const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY, // API key from env
});

// Get index reference (v7 uses lowercase index)
const chatgptIndex = pc.index('cohort-chatgpt');

// Function to store embedding in Pinecone
async function createMemory({ vector, metadata, messageId }) {

  try {

    console.log("➡️ Inside createMemory"); // Debug log

    // Upsert record into Pinecone (v7 format uses records)
    await chatgptIndex.upsert({
      records: [
        {
          id: String(messageId), // Ensure ID is string
          values: vector, // Embedding vector
          metadata, // Extra info
        }
      ]
    });

    console.log("✅ Pinecone upsert successful"); // Success log

  } catch (error) {

    console.error("🚨 Pinecone ERROR:", error); // Error log

  }
}

// Function to query similar vectors
async function queryMemory({ queryVector, limit = 5, metadata }) {

  // Query Pinecone for similar vectors
  const data = await chatgptIndex.query({
    vector: queryVector, // Query embedding
    topK: limit, // Number of results
    filter: metadata ? metadata : undefined , // Optional metadata filter
    includeMetadata: true, // Return metadata
  });

  // Return matched vectors
  return data.matches;
}

// Export functions
module.exports = { createMemory, queryMemory };