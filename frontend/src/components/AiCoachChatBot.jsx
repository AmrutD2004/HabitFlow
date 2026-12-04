import React, { useState, useRef, useEffect, useContext } from "react";
import { Bot, X, StepForward, LoaderPinwheel } from "lucide-react";
import ReactMarkdown from "react-markdown";

const markdownComponents = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  ol: ({ children }) => (
    <ol className="list-decimal ms-4 mb-2 space-y-1">{children}</ol>
  ),
  ul: ({ children }) => (
    <ul className="list-disc ms-4 mb-2 space-y-1">{children}</ul>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="underline text-[#8a0194]"
    >
      {children}
    </a>
  ),
};

const AiChatbot = () => {
  const BASE_URL = import.meta.env.VITE_BACKEND_URL
  const [openChat, setOpenChat] = useState(false);
  const [userMessage, setUserMessage] = useState("");
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hi 👋, how can I help you today?" },
  ]);
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);


  // Auto scroll to bottom whenever messages or loading state change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const prompt = userMessage.trim();
    if (!prompt || loading) return;

    // Show the user message in the chat
    setMessages((prev) => [...prev, { sender: "user", text: prompt }]);
    setUserMessage("");
    setLoading(true);

      try {
        const response = await fetch(`${BASE_URL}/user/ai-coach`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userQuery: prompt,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        const aiReply = data.message;
        setMessages((prev) => [...prev, { sender: "ai", text: aiReply }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { sender: "ai", text: data.message || "Sorry, something went wrong." },
        ]);
      }
    } catch (error) {
      console.error("AI Coach Error:", error);
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Window */}
      {openChat && (
        <div className="w-80 h-96 bg-white flex flex-col border border-neutral-300 rounded-lg shadow-lg mb-3 overflow-hidden">
          {/* Header */}
          <div className="p-3 flex items-center justify-between border-b bg-gray-100">
            <h2 className="text-sm font-semibold text-neutral-700">
              Support Assistant
            </h2>
            <X
              size={18}
              className="cursor-pointer text-neutral-600 hover:text-red-500"
              onClick={() => setOpenChat(false)}
            />
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3 bg-gray-50">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex w-full ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`px-3 py-2 text-sm rounded-lg shadow max-w-[85%] break-words ${
                    msg.sender === "user"
                      ? "bg-[#ed1d25] text-white"
                      : "bg-white border border-neutral-300 text-neutral-800"
                  }`}
                >
                  {msg.sender === "ai" ? (
                    <ReactMarkdown components={markdownComponents}>
                      {msg.text}
                    </ReactMarkdown>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))}

            {/* AI is typing... */}
            {loading && (
              <div className="flex items-center gap-2 text-neutral-400">
                <LoaderPinwheel className="animate-spin" size={18} />
                <span className="text-xs">Flo is typing...</span>
              </div>
            )}

            <div ref={chatEndRef}></div>
          </div>

          {/* Input Area */}
          <form onSubmit={handleSubmit} className="p-3 border-t bg-white">
            <div className="relative w-full">
              <input
                type="text"
                name="message"
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                className="w-full pr-10 px-4 py-2 bg-gray-50 text-sm border border-neutral-300 rounded-lg focus:outline-none"
                placeholder="Type a message..."
              />
              <button
                type="submit"
                disabled={loading || !userMessage.trim()}
                className="absolute top-1/2 -translate-y-1/2 right-2 p-1.5 rounded-lg bg-[#ed1d25] transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <StepForward className="text-white" size={18} />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setOpenChat((prev) => !prev)}
        className="bg-[#ed1d25] p-3 rounded-full shadow-md border border-white cursor-pointer hover:bg-[#e3282f] transition-all duration-300 hover:rotate-180"
      >
        <Bot className="text-white" size={30} />
      </button>
    </div>
  );
};

export default AiChatbot;