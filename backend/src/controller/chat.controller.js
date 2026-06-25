const chatModel = require('../model/chat.model')
const messageModel = require('../model/message.model')
const { generateResponse } = require('../service/ai.service')


// =============================
// Create Chat
// =============================
async function createChat(req,res){

    try{

        const { title } = req.body
        const user = req.user

        // Create a new chat owned by the authenticated user.
        const chat = await chatModel.create({
            user:user._id,
            title
        })

        res.status(201).json({
            message:"Chat has been created",
            chat:{
                id:chat._id,
                title:chat.title,
                lastActivity:chat.lastActivity
            }
        })

    }catch(error){

        console.log("Create Chat Error:",error)

        res.status(500).json({
            message:"Server Error"
        })

    }

}



// =============================
// Get All Chats
// =============================
async function getChats(req,res){

    try{

        // Return the latest active chats first.
        const chats = await chatModel
        .find({user:req.user._id})
        .sort({lastActivity:-1})

        res.json({

            chats:chats.map(chat=>({

                id:chat._id,
                title:chat.title,
                date:chat.createdAt

            }))

        })

    }catch(error){

        console.log("Get Chats Error:",error)

        res.status(500).json({
            message:"Server Error"
        })

    }

}



// =============================
// Get Messages of Chat
// =============================
async function getMessages(req,res){

    try{

        const {chatId} = req.params

        // Load ordered messages so UI can render a proper timeline.
        const messages = await messageModel
        .find({chat:chatId})
        .sort({createdAt:1})

        res.json({

            messages:messages.map(msg=>({

                id:msg._id,
                text:msg.content,
                sender:msg.role === "user" ? "user" : "ai",
                timestamp:new Date(msg.createdAt).toLocaleTimeString([], {
                    hour:"2-digit",
                    minute:"2-digit"
                })

            }))

        })

    }catch(error){

        console.log("Get Messages Error:",error)

        res.status(500).json({
            message:"Server Error"
        })

    }

}



// =============================
// Send Message + AI Response
// =============================
async function sendMessage(req, res) {

    try {

        const { message } = req.body
        const { chatId } = req.params
        const user = req.user

        // Ensure empty messages are never persisted.
        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Message cannot be empty"
            })
        }

        // Confirm that chat belongs to the logged-in user.
        const chat = await chatModel.findOne({
            _id: chatId,
            user: user._id
        })

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            })
        }

        // Save user message first so it appears in history.
        const userMessage = await messageModel.create({
            user:user._id,
            chat:chatId,
            content:message,
            role:"user"
        })

        const previousMessages = await messageModel
        .find({chat:chatId})
        .sort({createdAt:1})

        // Build conversation history for model context.
        const history = previousMessages.map(msg=>({
            role:msg.role === "user" ? "user" : "model",
            parts:[{text:msg.content}]
        }))

        // Ask model for next response.
        const aiResponse = await generateResponse(history)

        const aiText = aiResponse || "AI response failed"

        // Store generated model response.
        const aiMessage = await messageModel.create({
            user:user._id,
            chat:chatId,
            content:aiText,
            role:"model"
        })

        // Touch chat activity for sorting in chat list.
        await chatModel.updateOne(
            {_id:chatId},
            {lastActivity:new Date()}
        )

        res.status(201).json({

            message:"Message processed successfully",

            response:{
                id:aiMessage._id,
                text:aiText,
                sender:"ai",
                timestamp:new Date().toLocaleTimeString([],{
                    hour:"2-digit",
                    minute:"2-digit"
                })
            }

        })

    } catch (error) {

        console.log("Send Message Error:",error)

        res.status(500).json({
            message:"Server error"
        })

    }

}



module.exports = {
    createChat,
    sendMessage,
    getChats,
    getMessages
}