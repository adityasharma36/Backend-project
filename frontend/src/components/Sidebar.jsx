export default function Sidebar({ chats, activeChat, selectChat, newChat }) {

    return (

        <div className="w-72 bg-(--app-surface) border-r border-(--app-border)">

            <button
                onClick={newChat}
                className="m-4 bg-indigo-600 w-[90%] py-2 rounded"
            >
                New Chat
            </button>

            {chats.map(chat => (

                <div
                    key={chat.id}
                    onClick={() => selectChat(chat.id)}
                    className={`px-4 py-3 cursor-pointer
${activeChat === chat.id
                            ? "bg-(--app-surface-soft)"
                            : "hover:bg-(--app-surface-soft)"}
`}
                >
                    {chat.title}
                </div>

            ))}

        </div>

    )

}