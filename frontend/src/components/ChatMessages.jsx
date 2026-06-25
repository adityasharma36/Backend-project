import { useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export default function ChatMessages({ messages, isLoading }) {

  const { user } = useAuth();
  const bottomRef = useRef(null);

  const initials = user?.fullName
    ? `${user.fullName.firstName[0]}${user.fullName.lastName[0]}`.toUpperCase()
    : "U";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const lastIsAi = messages.length > 0 && messages[messages.length - 1].sender === "ai";

  return (

    <div className="flex-1 overflow-y-auto p-6 space-y-4">

      {messages.map((msg, index) => (

        <div
          key={msg.id}
          className={`flex items-end gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
        >

          {msg.sender === "ai" && (
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold shrink-0">
              AI
            </div>
          )}

          <div
            className={`px-4 py-2 rounded-lg max-w-lg ${
              msg.sender === "user" ? "bg-indigo-600 text-white" : "bg-(--app-surface-soft)"
            }`}
          >
            {msg.text}
            {isLoading && index === messages.length - 1 && msg.sender === "ai" && (
              <span className="inline-block w-0.5 h-4 bg-(--app-muted) ml-0.5 animate-pulse align-middle" />
            )}
          </div>

          {msg.sender === "user" && (
            <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
          )}

        </div>

      ))}

      {isLoading && !lastIsAi && (
        <div className="flex items-end gap-2 justify-start">
          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold shrink-0">
            AI
          </div>
          <div className="px-4 py-3 rounded-lg bg-(--app-surface-soft) flex gap-1 items-center">
            <span className="w-2 h-2 bg-(--app-muted) rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-2 h-2 bg-(--app-muted) rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-2 h-2 bg-(--app-muted) rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      )}

      <div ref={bottomRef} />

    </div>

  )

}
