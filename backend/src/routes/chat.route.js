const express = require('express')
const { authUser } = require('../midlleware/auth.middleware')

const {
    createChat,
    sendMessage,
    getChats,
    getMessages
} = require('../controller/chat.controller')

const router = express.Router()


// create chat
router.post('/',authUser,createChat)


// get all chats
router.get('/',authUser,getChats)


// get messages
router.get('/:chatId/messages',authUser,getMessages)


// send message
router.post('/:chatId/message',authUser,sendMessage)


module.exports = router