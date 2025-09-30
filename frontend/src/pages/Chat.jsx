import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import io from "socket.io-client";
import axios from "axios";

const socket = io("/", { autoConnect: false });

const Chat = () => {
  const { user, token } = useContext(AuthContext);
  const [chatsData, setChats] = useState([]); // List of users/groups
  const [messages, setMessages] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    socket.auth = { token };
    socket.connect();
    return () => socket.disconnect();
  }, [token]);

  useEffect(() => {
    if (!activeChat) return;
    // Fetch messages for active chat
    axios
      .get(`/api/messages/${activeChat._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setMessages(res.data));
  }, [activeChat, token]);

  useEffect(() => {
    socket.on("receive_message", (msg) => {
      if (
        msg.groupId === activeChat?._id ||
        msg.receiverId === activeChat?._id
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });
    return () => socket.off("receive_message");
  }, [activeChat]);

  useEffect(() => {
    // Fetch chat list (users or groups)
    axios
      .get("/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setChats(res.data));
  }, [token]);
  const chats = Array.isArray(chatsData) ? chatsData : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeChat) return;
    // If activeChat is a user (not a group/room), use REST API
    if (!activeChat.isRoom && !activeChat.isGroup) {
      // Direct user-to-user message
      try {
        const res = await axios.post(
          "/api/messages/send",
          { receiverId: activeChat._id, text: input },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessages((prev) => [...prev, res.data]);
      } catch (err) {
        // Optionally show error
      }
    } else {
      // Group/room chat via socket
      socket.emit("send_message", {
        roomId: activeChat._id,
        text: input,
      });
    }
    setInput("");
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar: chat list */}
      <div className="w-64 bg-gray-800 p-4 flex flex-col">
        <h2 className="text-xl font-bold mb-4">Chats</h2>
        <div className="flex-1 overflow-y-auto">
          {chats.map((chat) => (
            <div
              key={chat._id}
              className={`p-3 rounded-lg mb-2 cursor-pointer hover:bg-gray-700 ${
                activeChat?._id === chat._id ? "bg-blue-700" : ""
              }`}
              onClick={() => setActiveChat(chat)}
            >
              {chat.username || chat.name}
            </div>
          ))}
        </div>
      </div>
      {/* Chat window */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 p-6 overflow-y-auto">
          {activeChat ? (
            <>
              <div className="mb-4 font-bold text-lg">
                {activeChat.username || activeChat.name}
              </div>
              <div>
                {messages.map((msg, idx) => (
                  <div
                    key={msg._id || idx}
                    className={`mb-2 flex ${
                      msg.senderId === user.userId
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`px-4 py-2 rounded-xl max-w-xs ${
                        msg.senderId === user.userId
                          ? "bg-blue-600"
                          : "bg-gray-700"
                      }`}
                    >
                      <div>{msg.text}</div>
                      <div className="text-xs text-gray-300 mt-1 text-right">
                        {msg.createdAt
                          ? new Date(msg.createdAt).toLocaleTimeString()
                          : ""}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </>
          ) : (
            <div className="text-gray-400">
              Select a chat to start messaging.
            </div>
          )}
        </div>
        {activeChat && (
          <form onSubmit={sendMessage} className="p-4 flex">
            <input
              className="flex-1 p-2 rounded bg-gray-700 text-white mr-2"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
            />
            <button
              type="submit"
              className="bg-blue-600 px-4 py-2 rounded text-white font-bold"
            >
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Chat;
