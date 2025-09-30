import React, { useState, useEffect, useRef, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

const UserMessages = ({ user, currentUser, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const { token } = useContext(AuthContext);

  useEffect(() => {
    if (!user || !token) return;
    fetch(`/api/messages/${user._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setMessages(Array.isArray(data) ? data : []));
  }, [user, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !token) return;
    const res = await fetch(`/api/messages/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ receiverId: user._id, text: input }),
    });
    const data = await res.json();
    setMessages([...messages, data]);
    setInput("");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <div className="bg-[#161b22] rounded-lg shadow-lg w-full max-w-md p-4 relative">
        <button
          className="absolute top-2 right-2 text-[#8b949e] hover:text-white"
          onClick={onClose}
        >
          &times;
        </button>
        <div className="font-mono text-lg text-[#58a6ff] mb-2">
          Chat with {user.username}
        </div>
        <div className="h-64 overflow-y-auto bg-[#0d1117] rounded p-2 mb-2 border border-[#21262d]">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`mb-1 flex ${
                msg.from === currentUser._id ? "justify-end" : "justify-start"
              }`}
            >
              <span
                className={`inline-block px-3 py-1 rounded text-sm ${
                  msg.from === currentUser._id
                    ? "bg-[#238636] text-white"
                    : "bg-[#30363d] text-[#e3b341]"
                }`}
              >
                {msg.text}
              </span>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            className="flex-1 px-3 py-2 rounded bg-[#0d1117] text-white border border-[#21262d] focus:outline-none"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#238636] hover:bg-[#2ea043] text-white rounded font-bold border border-[#21262d]"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserMessages;
