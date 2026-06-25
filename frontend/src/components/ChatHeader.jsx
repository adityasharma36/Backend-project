// ─── React core ─────────────────────────────────────────────────────────────
// node_modules/react  →  useState: editing mode + draft title
//                        useRef: focuses/selects the title input
//                        useEffect: syncs draft when chatTitle prop changes
import { useState, useRef, useEffect } from 'react';

// ─── Context (src/context/) ──────────────────────────────────────────────────
// AuthContext.jsx  →  useAuth()  provides { user, logout } used for the logout button
import { useAuth } from '../context/AuthContext';

// ─── Props (received from src/pages/Home.jsx) ───────────────────────────────
// chatTitle     → string   the active chat's title held in Home.jsx state (chatTitle)
// onTitleChange → fn(str)  calls Home.jsx → setChatTitle to update the displayed title
const ChatHeader = ({ chatTitle, onTitleChange }) => {
  // Get user info and logout function from auth context
  const { logout } = useAuth();
  
  // Track if user is currently editing the chat title
  const [isEditing, setIsEditing] = useState(false);
  
  // Store the draft title while editing before committing changes
  const [draft, setDraft] = useState(chatTitle);
  
  // Reference to the input field for focusing and selecting text
  const inputRef = useRef(null);

  // Update draft when the chat title prop changes (when switching chats)
  useEffect(() => {
    setDraft(chatTitle);
  }, [chatTitle]);

  // Enable editing mode and select all text in the input field
  const startEditing = () => {
    setDraft(chatTitle);
    setIsEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  };

  // Save the edited title - calls parent component callback with new title
  // TODO: Could call backend endpoint to update chat title in database
  const commitEdit = () => {
    const trimmed = draft.trim();
    if (trimmed) onTitleChange(trimmed);
    else setDraft(chatTitle);
    setIsEditing(false);
  };

  // Handle keyboard shortcuts while editing the chat title
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') commitEdit();  // Save title on Enter
    if (e.key === 'Escape') { setDraft(chatTitle); setIsEditing(false); }  // Cancel on Escape
  };

  return (
    <div className="chat-header">
      <div className="chat-header-content">
        <div className="chat-header-left">
          {/* Chat title section - editable by clicking on it */}
          <div className="model-selector" title="Click to rename">
            <span className="model-icon">⚙️</span>
            {isEditing ? (
              /* Input field appears while editing - allows user to change chat title */
              <input
                ref={inputRef}
                className="chat-title-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={handleKeyDown}
                maxLength={50}
              />
            ) : (
              /* Display current chat title - click to edit */
              <span className="model-name" onClick={startEditing} style={{ cursor: 'pointer' }} title="Click to edit heading">
                {chatTitle} ✏️
              </span>
            )}
          </div>
        </div>
        <div className="chat-header-right">
          <button className="header-icon-btn" title="Share">
            📤
          </button>
          <button className="header-icon-btn" title="Settings">
            ⚡
          </button>
          <button className="header-icon-btn" title="More options">
            ⋯
          </button>
          {/* Logout button - calls logout from AuthContext to clear user session */}
          {/* This removes user from memory, clears localStorage, and triggers navigation to login */}
          <button className="logout-btn" onClick={logout} title="Logout">
            👤
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
