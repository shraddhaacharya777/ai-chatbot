"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

const SUGGESTIONS = [
  "Help me plan a productive day",
  "Explain a difficult topic simply",
  "Write and improve something",
];

export default function Home() {
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedMessageIndex, setCopiedMessageIndex] = useState(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const abortControllerRef = useRef(null);
  const chatSequenceRef = useRef(0);

  // Load saved chats from localStorage
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedChats = localStorage.getItem("novaChats");
        if (savedChats) {
          const parsedChats = JSON.parse(savedChats);
          if (Array.isArray(parsedChats)) {
            setChats(parsedChats);
            if (parsedChats.length > 0) {
              setCurrentChatId(parsedChats[0].id);
            }
          }
        }
      } catch {
        localStorage.removeItem("novaChats");
      }

      setHistoryLoaded(true);
    });
  }, []);

  // Save chats to localStorage
  useEffect(() => {
    if (historyLoaded) {
      try {
        localStorage.setItem("novaChats", JSON.stringify(chats));
      } catch {
        // Keep the chat usable if browser storage is unavailable or full.
      }
    }
  }, [chats, historyLoaded]);

  // Current chat
  const currentChat = chats.find(
    (chat) => chat.id === currentChatId
  );

  const messages = currentChat?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  // Create new chat
  function newChat() {
    abortControllerRef.current?.abort();
    setCurrentChatId(null);
    setInput("");
    setError("");
    setLoading(false);
    setSidebarOpen(false);
  }

  // Open previous chat
  function openChat(chatId) {
    abortControllerRef.current?.abort();
    setCurrentChatId(chatId);
    setInput("");
    setError("");
    setLoading(false);
    setSidebarOpen(false);
  }

  // Delete chat
  function deleteChat(chatId) {
    if (currentChatId === chatId) {
      abortControllerRef.current?.abort();
      setLoading(false);
    }
    const updatedChats = chats.filter(
      (chat) => chat.id !== chatId
    );

    setChats(updatedChats);

    if (currentChatId === chatId) {
      setCurrentChatId(
        updatedChats.length > 0 ? updatedChats[0].id : null
      );
    }
  }

  // Send message
  async function sendMessage() {
    if (!input.trim() || loading) return;

    await submitMessage(input.trim());
  }

  async function submitMessage(text) {
    if (!text.trim() || loading) return;

    const userMessage = { role: "user", content: text.trim() };
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    let chatId = currentChatId;
    let updatedChats = [...chats];

    // Create a chat if one doesn't exist
    if (!chatId) {
      chatId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `chat-${++chatSequenceRef.current}`;

      const newConversation = {
        id: chatId,
        title: text.trim().slice(0, 36),
        messages: [],
        createdAt: new Date().toISOString(),
      };

      updatedChats.unshift(newConversation);
    }

    // Add user message
    updatedChats = updatedChats.map((chat) => {
      if (chat.id === chatId) {
        return {
          ...chat,
          messages: [...chat.messages, userMessage],
        };
      }

      return chat;
    });

    setChats(updatedChats);
    setCurrentChatId(chatId);

    const updatedMessages = updatedChats.find(
      (chat) => chat.id === chatId
    ).messages;

    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
        signal: abortController.signal,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      const assistantMessage = {
        role: "assistant",
        content: data.reply,
      };

      setChats((previousChats) =>
        previousChats.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [...chat.messages, assistantMessage],
              }
            : chat
        )
      );
    } catch (error) {
      if (error.name !== "AbortError") {
        setError(error.message || "Something went wrong.");
      }
    } finally {
      abortControllerRef.current = null;
      setLoading(false);
    }
  }

  function stopResponse() {
    abortControllerRef.current?.abort();
  }

  async function copyMessage(content, index) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageIndex(index);
      window.setTimeout(() => setCopiedMessageIndex(null), 1600);
    } catch {
      setError("Could not copy to the clipboard.");
    }
  }

  const sidebar = (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          AI
        </div>
        <span>Chatbot</span>
      </div>

      <button onClick={newChat} className="new-chat-button">
        <span aria-hidden="true">+</span>
        New chat
      </button>

      <div className="history">
        <p className="history-label">Recent chats</p>
        {chats.length === 0 && (
          <p className="empty-history">Your conversations will appear here.</p>
        )}
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={`chat-item ${currentChatId === chat.id ? "active" : ""}`}
          >
            <button
              onClick={() => openChat(chat.id)}
              className="chat-title"
              title={chat.title}
            >
              {chat.title}
            </button>
            <button
              onClick={() => deleteChat(chat.id)}
              className="delete-chat"
              aria-label={`Delete ${chat.title}`}
              title="Delete chat"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <span className="status-dot" />
        Chatbot is online
      </div>
    </aside>
  );

  return (
    <main className="app-shell">
      <div className="desktop-sidebar">{sidebar}</div>

      {sidebarOpen && (
        <>
          <button
            className="sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          />
          <div className="mobile-sidebar">{sidebar}</div>
        </>
      )}

      <section className="chat-shell">
        <header className="chat-header">
          <button
            className="menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open chat history"
          >
            <span />
            <span />
            <span />
          </button>
          <div>
            <h1>{currentChat?.title || "Chatbot"}</h1>
            <p><span className="status-dot" /> Online</p>
          </div>
          <button
            className="header-new-chat"
            onClick={newChat}
            title="Start a new chat"
          >
            +
          </button>
        </header>

        <div className="messages-panel">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-mark" aria-hidden="true">
                AI
              </div>
              <h2>How can I help you today?</h2>
              <p>Ask a question, explore an idea, or start with one of these.</p>
              <div className="suggestions">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => submitMessage(suggestion)}
                    disabled={loading}
                  >
                    {suggestion}
                    <span aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`message-row ${message.role}`}
                >
                  {message.role === "assistant" && (
                    <div className="avatar" aria-label="Chatbot">
                      AI
                    </div>
                  )}
                  <div className="message-stack">
                    <div className="message-bubble">
                      {message.role === "assistant" ? (
                        <div className="prose">
                          <ReactMarkdown>{message.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p>{message.content}</p>
                      )}
                    </div>
                    {message.role === "assistant" && (
                      <button
                        className="copy-button"
                        onClick={() => copyMessage(message.content, index)}
                        title="Copy response"
                      >
                        {copiedMessageIndex === index ? "Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <div className="avatar" aria-label="Chatbot">
                    AI
                  </div>
                  <div className="typing" aria-label="Chatbot is typing">
                    <span /><span /><span />
                  </div>
                </div>
              )}

              {error && (
                <div className="error-message">
                  <span>{error}</span>
                  <button onClick={() => {
                    setError("");
                    const lastUser = [...messages].reverse().find((item) => item.role === "user");
                    if (lastUser) setInput(lastUser.content);
                  }}>
                    Edit & retry
                  </button>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <div className="composer">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Message Chatbot..."
              rows={1}
              aria-label="Message Chatbot"
              disabled={loading}
            />
            <button
              onClick={loading ? stopResponse : sendMessage}
              disabled={loading ? false : !input.trim()}
              className={`send-button ${loading ? "stop-button" : ""}`}
              aria-label={loading ? "Stop response" : "Send message"}
              title={loading ? "Stop response" : "Send message"}
            >
              <span aria-hidden="true">{loading ? "■" : "↑"}</span>
            </button>
          </div>
          <p className="disclaimer">Chatbot can make mistakes. Check important information.</p>
        </div>
      </section>
    </main>
  );
}