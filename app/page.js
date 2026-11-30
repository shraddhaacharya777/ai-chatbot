"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [historyLoaded, setHistoryLoaded] = useState(false);

  // Load saved chats from localStorage
  useEffect(() => {
    const savedChats = localStorage.getItem("novaChats");

    if (savedChats) {
      const parsedChats = JSON.parse(savedChats);
      setChats(parsedChats);

      if (parsedChats.length > 0) {
        setCurrentChatId(parsedChats[0].id);
      }
    }

    setHistoryLoaded(true);
  }, []);

  // Save chats to localStorage
  useEffect(() => {
    if (historyLoaded) {
      localStorage.setItem("novaChats", JSON.stringify(chats));
    }
  }, [chats, historyLoaded]);

  // Current chat
  const currentChat = chats.find(
    (chat) => chat.id === currentChatId
  );

  const messages = currentChat?.messages || [];

  // Create new chat
  function newChat() {
    setCurrentChatId(null);
    setInput("");
    setError("");
  }

  // Open previous chat
  function openChat(chatId) {
    setCurrentChatId(chatId);
    setInput("");
    setError("");
  }

  // Delete chat
  function deleteChat(chatId) {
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

    const userMessage = {
      role: "user",
      content: input.trim(),
    };

    let chatId = currentChatId;
    let updatedChats = [...chats];

    // Create a chat if one doesn't exist
    if (!chatId) {
      chatId = Date.now().toString();

      const newConversation = {
        id: chatId,
        title: input.trim().slice(0, 30),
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
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      const assistantMessage = {
        role: "assistant",
        content: data.reply,
      };

      // Save AI response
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
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex bg-gray-100 text-gray-900">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 p-5 flex-col">

        <h1 className="text-xl font-semibold">
          Nova AI
        </h1>

        {/* New Chat */}
        <button
          onClick={newChat}
          className="mt-6 border border-gray-300 rounded-lg p-3 text-left hover:bg-gray-100"
        >
          + New Chat
        </button>

        {/* Chat History */}
        <div className="mt-6 flex-1 overflow-y-auto">

          <h2 className="text-sm font-medium text-gray-500 mb-3">
            Chat History
          </h2>

          {chats.length === 0 && (
            <p className="text-sm text-gray-400">
              No conversations yet.
            </p>
          )}

          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`flex items-center gap-2 mb-2 rounded-lg ${
                currentChatId === chat.id
                  ? "bg-blue-100"
                  : "hover:bg-gray-100"
              }`}
            >
              <button
                onClick={() => openChat(chat.id)}
                className="flex-1 text-left p-3 text-sm truncate"
              >
                {chat.title}
              </button>

              <button
                onClick={() => deleteChat(chat.id)}
                className="px-3 text-gray-400 hover:text-red-600"
                title="Delete chat"
              >
                ×
              </button>
            </div>
          ))}

        </div>

        <div className="text-sm text-gray-500 mt-4">
          Built using Next.js and LangChain
        </div>

      </aside>

      {/* Main Chat */}
      <section className="flex flex-1 flex-col h-screen">

        {/* Header */}
        <header className="bg-white border-b border-gray-200 p-4 text-center">
          <h2 className="font-medium text-lg">
            Nova AI
          </h2>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">

          {messages.length === 0 && (
            <div className="text-center mt-32">
              <h1 className="text-2xl font-semibold mb-3">
                Welcome to Nova AI
              </h1>

              <p className="text-gray-500">
                Ask any question to get started.
              </p>
            </div>
          )}

          <div className="max-w-3xl mx-auto space-y-5">

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-lg p-4 ${
                    message.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-gray-200 text-gray-800"
                  }`}
                >

                  {message.role === "assistant" ? (
                    <div className="prose max-w-none">
                      <ReactMarkdown>
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">
                      {message.content}
                    </p>
                  )}

                </div>
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div className="text-gray-500 text-sm">
                Nova AI is typing...
              </div>
            )}

            {/* Error */}
            {error && (
              <p className="text-red-600 bg-red-100 p-3 rounded-lg">
                {error}
              </p>
            )}

          </div>
        </div>

        {/* Input */}
        <div className="bg-white border-t border-gray-200 p-4">

          <div className="max-w-3xl mx-auto flex gap-3">

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask something..."
              rows={1}
              className="flex-1 resize-none border border-gray-300 rounded-lg p-3 outline-none focus:border-blue-500"
            />

            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="bg-blue-600 text-white px-5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              Send
            </button>

          </div>

          <p className="text-center text-xs text-gray-500 mt-2">
            AI responses may not always be accurate.
          </p>

        </div>

      </section>

    </main>
  );
}