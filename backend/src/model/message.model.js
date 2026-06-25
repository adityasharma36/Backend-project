// Mongoose model for chat messages.
const mongoose = require('mongoose')

// Message schema for both user and model messages.
const messageSchma = new mongoose.Schema({

    // Sender user reference.
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'user',
        required:true
    },

    // Parent chat reference.
    chat:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'chats',
        required:true
    },

    // Message text body.
    content:{
        type:String,
        required:true
    },

    // Message source role.
    role:{
        type:String,
        enum:['user','model'],
        default:'user'
    }

},
{
    timestamps:true
})

const messageModel = mongoose.model('message',messageSchma)

module.exports = messageModel