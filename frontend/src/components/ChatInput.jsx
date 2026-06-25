import { useState } from "react";

export default function ChatInput({ sendMessage, isStreaming, cancelResponse }) {

  const [text, setText] = useState("")

  const send = () => {

    if (!text.trim()) return

    sendMessage(text)

    setText("")

  }

  return (

    <div className="border-t border-(--app-border) p-4 bg-(--app-surface)">

      <div className="flex gap-3">

        <input
          className="flex-1 bg-(--app-surface-soft) p-3 rounded disabled:opacity-50 outline-none border border-(--app-border)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !isStreaming && send()}
          placeholder={isStreaming ? "Generating..." : "Ask anything..."}
          disabled={isStreaming}
        />

        {isStreaming ? (
          <button
            onClick={cancelResponse}
            className="bg-red-600 hover:bg-red-500 px-5 rounded flex items-center gap-2 transition"
          >
            <span className="w-3 h-3 bg-white rounded-sm shrink-0" />
            Stop
          </button>
        ) : (
          <button
            onClick={send}
            className="bg-indigo-600 px-5 rounded"
          >
            Send
          </button>
        )}

      </div>

    </div>

  )

}