import { useEffect, useRef, useState } from "react";
import API from "../api/api";
import socket from "../socket/socket";

import Sidebar from "../components/Sidebar";
import ChatMessages from "../components/ChatMessages";
import ChatInput from "../components/ChatInput";
import Navbar from "../components/Navbar";

export default function Home() {

  const [chats, setChats] = useState([])
  const [messages, setMessages] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const streamingMsgId = useRef(null)

  useEffect(() => {

    API.get("/chat")
      .then(res => {
        setChats(res.data.chats)
      })

  }, [])

  useEffect(() => {

    socket.connect()

    const handleAiChunk = (data) => {
      if (!streamingMsgId.current) return
      setMessages(prev => {
        const existing = prev.find(m => m.id === streamingMsgId.current)
        if (existing) {
          return prev.map(m =>
            m.id === streamingMsgId.current
              ? { ...m, text: m.text + data.content }
              : m
          )
        }
        return [...prev, { id: streamingMsgId.current, text: data.content, sender: "ai" }]
      })
    }

    const handleAiDone = () => {
      setIsStreaming(false)
      streamingMsgId.current = null
    }

    socket.off("ai-chunk")
    socket.off("ai-done")
    socket.on("ai-chunk", handleAiChunk)
    socket.on("ai-done", handleAiDone)

    return () => {
      socket.off("ai-chunk", handleAiChunk)
      socket.off("ai-done", handleAiDone)
      socket.disconnect()
    }

  }, [])

  const newChat = async () => {

    const title = prompt("Chat title")

    if (!title) return

    const res = await API.post("/chat", { title })

    setChats(prev => [res.data.chat, ...prev])
    setMessages([])
    setActiveChat(res.data.chat.id)

  }

  const selectChat = async (id) => {

    setActiveChat(id)
    setMessages([])

    const res = await API.get(`/chat/${id}/messages`)

    setMessages(res.data.messages)

  }

  const sendMessage = (text) => {

    const userMsgId = Date.now()
    const aiMsgId = userMsgId + 1
    streamingMsgId.current = aiMsgId

    setMessages(prev => [...prev, { id: userMsgId, text, sender: "user" }])
    setIsStreaming(true)

    socket.emit("ai-message", {
      content: text,
      chat: activeChat
    })

  }

  const cancelResponse = () => {
    socket.emit("cancel-message")
    setIsStreaming(false)
    streamingMsgId.current = null
  }

  return (

    <div className="flex h-screen bg-(--app-bg) text-(--app-text)">

      <Sidebar
        chats={chats}
        activeChat={activeChat}
        selectChat={selectChat}
        newChat={newChat}
      />

      <div className="flex flex-col flex-1">

        <Navbar />

        {activeChat ? (
          <>
            <ChatMessages messages={messages} isLoading={isStreaming} />
            <ChatInput sendMessage={sendMessage} isStreaming={isStreaming} cancelResponse={cancelResponse} />
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-(--app-muted)">
            Select a chat to start
          </div>
        )}

      </div>

    </div>

  )

}