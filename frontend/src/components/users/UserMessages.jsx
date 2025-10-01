import React, { useState, useEffect, useRef, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import Skeleton from "../Skeleton";

const EMOJIS = ["👍", "😂", "❤️", "🔥", "😮", "😢", "👏", "🎉"];

export default function UserMessages({ user, open, onClose, chatId }) {
  const { currentUser, token } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [pendingDeletes, setPendingDeletes] = useState([]);
  const [undoToast, setUndoToast] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    fetchMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    try {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      console.warn("scrollToBottom failed", err);
    }
  };

  async function fetchMessages() {
    if (!chatId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/messages/${chatId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
      // mark all as read for 1:1
      data?.forEach((m) => {
        if (
          !m.readBy ||
          !m.readBy.find((id) => String(id) === String(currentUser._id))
        ) {
          markRead(m._id);
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage(e) {
    e?.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    const body = { chatId, text: input.trim(), replyTo };
    try {
      const res = await fetch(`/api/messages/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const msg = await res.json();
      setMessages((prev) => [...prev, msg]);
      setInput("");
      setReplyTo(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  }

  // optimistic delete with undo
  async function requestDeleteMessage(id) {
    const msg = messages.find((m) => m._id === id);
    if (!msg) return;
    setMessages((prev) => prev.filter((m) => m._id !== id));
    const timeout = setTimeout(async () => {
      try {
        await fetch(`/api/messages/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (err) {
        console.error("Delete failed", err);
      }
    }, 6000);
    setPendingDeletes((p) => [...p, { id, timeout, msg }]);
    setUndoToast({ id, message: msg.text || "Message" });
  }

  function undoDelete(id) {
    const pd = pendingDeletes.find((p) => p.id === id);
    if (!pd) return;
    clearTimeout(pd.timeout);
    setMessages((prev) => [...prev, pd.msg]);
    setPendingDeletes((p) => p.filter((x) => x.id !== id));
    setUndoToast(null);
  }

  async function handleAddReaction(id, emoji) {
    try {
      const res = await fetch(`/api/messages/${id}/reactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ emoji }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMessages((prev) => prev.map((m) => (m._id === id ? updated : m)));
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleRemoveReaction(id) {
    try {
      const res = await fetch(`/api/messages/${id}/reactions`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const updated = await res.json();
        setMessages((prev) => prev.map((m) => (m._id === id ? updated : m)));
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function markRead(id) {
    try {
      await fetch(`/api/messages/${id}/read`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      console.error(err);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md h-[80vh] bg-slate-900 text-white rounded-2xl shadow-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-700">
          <img
            src={user.profilePic || "/default-avatar.svg"}
            alt="avatar"
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1">
            <div className="font-semibold text-white">{user.username}</div>
            <div className="text-xs text-slate-400">Direct message</div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 bg-slate-800">
          <div className="flex flex-col gap-4">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-32 rounded-2xl" />
              ))
            ) : messages.length === 0 ? (
              <div className="text-center text-slate-400 mt-8">
                No messages yet. Say hi!
              </div>
            ) : (
              messages.map((msg, i) => {
                const senderId =
                  msg?.senderId?._id || msg?.senderId || msg?.from;
                const currentUserId = currentUser?._id;
                const isMe =
                  senderId &&
                  currentUserId &&
                  String(senderId) === String(currentUserId);
                const reactions = Array.isArray(msg.reactions)
                  ? msg.reactions
                  : [];
                const reactionMap = {};
                reactions.forEach((r) => {
                  if (!reactionMap[r.emoji]) reactionMap[r.emoji] = [];
                  reactionMap[r.emoji].push(r.userId);
                });
                const myReaction = reactions.find(
                  (r) => String(r.userId) === String(currentUserId)
                );

                return (
                  <div
                    key={msg._id || i}
                    className={`flex ${
                      isMe ? "justify-end" : "justify-start"
                    } items-end gap-3 relative group`}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setReplyTo(msg._id);
                    }}
                  >
                    {!isMe && (
                      <img
                        src={user.profilePic || "/default-avatar.svg"}
                        alt="u"
                        className="w-8 h-8 rounded-full"
                      />
                    )}

                    <div
                      className={`${
                        isMe
                          ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white"
                          : "bg-slate-700 text-slate-100"
                      } px-4 py-2 rounded-2xl shadow max-w-[75%]`}
                    >
                      {msg.replyTo && (
                        <div className="mb-2 p-2 rounded-md bg-slate-800 text-slate-300 text-xs border-l-2 border-slate-600">
                          <div className="font-medium text-slate-200">
                            {msg.replyTo.senderId?.username || "Unknown"}
                          </div>
                          <div className="truncate">
                            {msg.replyTo.text ||
                              (msg.replyTo.attachment ? "Attachment" : "")}
                          </div>
                        </div>
                      )}
                      <div>{msg.text}</div>
                      <div className="text-xs mt-1 text-right text-slate-400">
                        {msg.createdAt
                          ? new Date(msg.createdAt).toLocaleTimeString()
                          : ""}
                      </div>

                      {/* Reactions row */}
                      <div className="flex gap-2 items-center mt-2 flex-wrap">
                        {Object.entries(reactionMap).map(([emoji, users]) => (
                          <button
                            key={emoji}
                            className={`flex items-center px-2 py-1 rounded-full text-sm border ${
                              myReaction && myReaction.emoji === emoji
                                ? "ring-2 ring-blue-400"
                                : "bg-slate-800 border-slate-700 text-slate-200"
                            }`}
                            onClick={() => {
                              if (myReaction && myReaction.emoji === emoji)
                                handleRemoveReaction(msg._id);
                              else handleAddReaction(msg._id, emoji);
                            }}
                            title={
                              users.length === 1
                                ? "1 reaction"
                                : `${users.length} reactions`
                            }
                          >
                            <span className="mr-1">{emoji}</span>
                            <span className="text-xs text-slate-300">
                              {users.length}
                            </span>
                          </button>
                        ))}

                        {/* Add reaction picker toggle */}
                        <div className="relative">
                          <button
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-800 border border-slate-700 text-slate-200"
                            onClick={() => {
                              setMessages((prev) =>
                                prev.map((m, idx) =>
                                  idx === i
                                    ? {
                                        ...m,
                                        showEmojiPicker: !m.showEmojiPicker,
                                      }
                                    : { ...m, showEmojiPicker: false }
                                )
                              );
                            }}
                          >
                            ＋
                          </button>

                          {messages[i]?.showEmojiPicker && (
                            <div className="absolute z-40 mt-2 left-0 bg-slate-800 border border-slate-700 rounded-xl shadow-lg p-2 flex gap-1">
                              {EMOJIS.map((emoji) => (
                                <button
                                  key={emoji}
                                  className="text-2xl p-1"
                                  onClick={() => {
                                    setMessages((prev) =>
                                      prev.map((m, idx) =>
                                        idx === i
                                          ? { ...m, showEmojiPicker: false }
                                          : m
                                      )
                                    );
                                    handleAddReaction(msg._id, emoji);
                                  }}
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Delete (own messages) */}
                      {isMe && (
                        <button
                          aria-label="Delete message"
                          title="Delete message"
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-full text-xs shadow-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            requestDeleteMessage(msg._id);
                          }}
                        >
                          🗑
                        </button>
                      )}
                    </div>

                    {/* Seen avatar for own messages */}
                    {isMe &&
                      Array.isArray(msg.readBy) &&
                      msg.readBy.map(String).includes(String(user._id)) && (
                        <img
                          src={user.profilePic || "/default-avatar.svg"}
                          alt="seen"
                          className="w-6 h-6 rounded-full -mb-3"
                          title="Seen"
                        />
                      )}
                  </div>
                );
              })
            )}
          </div>

          <div ref={messagesEndRef} />
        </div>

        {/* Reply preview */}
        {replyTo && (
          <div className="px-4 py-2 bg-slate-800 border-t border-slate-700">
            <div className="text-sm text-slate-300">
              Replying to{" "}
              <span className="font-semibold text-white">
                {messages.find((m) => m._id === replyTo)?.senderId?._id ===
                currentUser._id
                  ? "you"
                  : messages.find((m) => m._id === replyTo)?.senderId?.username}
              </span>
            </div>
            <div className="text-base">
              {messages.find((m) => m._id === replyTo)?.text}
            </div>
          </div>
        )}

        {/* Input toolbar */}
        <div className="px-4 py-3 border-t border-slate-700 bg-slate-900">
          <form onSubmit={sendMessage} className="flex items-center gap-3">
            <input type="file" accept="image/*" className="hidden" />
            <button
              type="button"
              className="p-2 rounded-full bg-slate-800 text-slate-200 border border-slate-700"
            >
              📎
            </button>
            <button
              type="button"
              className="p-2 rounded-full bg-slate-800 text-slate-200 border border-slate-700"
            >
              😊
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-4 py-2 rounded-full bg-slate-800 text-slate-200 placeholder-slate-400"
              placeholder="Message..."
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="bg-blue-600 text-white px-4 py-2 rounded-full disabled:opacity-60"
            >
              {sending ? "..." : "Send"}
            </button>
          </form>
        </div>

        {/* Undo toast */}
        {undoToast && (
          <div className="fixed bottom-4 right-4 z-50">
            <div className="bg-slate-800 text-white rounded-lg shadow-lg p-4 flex items-center gap-2">
              <div className="flex-1">
                <div className="font-semibold">{undoToast.message}</div>
                <div className="text-xs text-slate-400">Message deleted</div>
              </div>
              <button
                onClick={() => undoDelete(undoToast.id)}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-3 py-1 text-xs"
              >
                Undo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
