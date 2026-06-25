// Mongoose model for user chat threads.
const mongoose = require('mongoose')

// Each document represents one chat owned by one user.
const chatSchema = new mongoose.Schema({

    // Chat owner reference.
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'user',
        required:true
    },

    // Chat display title.
    title:{
        type:String,
        required:true
    },

    // Timestamp used to sort recent chats.
    lastActivity:{
        type:Date,
        default: Date.now
    }

},{timestamps:true})

const chatModel = mongoose.model('chats', chatSchema);

module.exports = chatModel;