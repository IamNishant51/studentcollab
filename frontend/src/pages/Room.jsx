import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import io from "socket.io-client";
import axios from "axios";
import Editor from "@monaco-editor/react";
import FileNode from "../components/FileNode";
import Terminal from "../components/Terminal";
import VSCodeSidebar from "../components/VSCodeSidebar";
import VSCodeStatusbar from "../components/VSCodeStatusbar";

// Configure Socket.IO client to connect directly to the backend on :5000
// This avoids relying on the Vite dev server origin (:5173) for websocket proxying
const SOCKET_URL =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? `${window.location.protocol}//${window.location.hostname}:5000`
    : import.meta.env.VITE_API || "/";

const socket = io(SOCKET_URL, {
  autoConnect: false,
  path: "/socket.io",
  transports: ["websocket", "polling"],
});

const Room = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useContext(AuthContext);

  const [room, setRoom] = useState(null);
  // Prefer explicit VITE_API; when unset and running on localhost, default to backend at :5000
  const envApi = import.meta.env.VITE_API;
  const API_BASE =
    envApi ||
    (typeof window !== "undefined" && window.location.hostname === "localhost"
      ? `${window.location.protocol}//${window.location.hostname}:5000`
      : "");
  const [generatedRoomId, setGeneratedRoomId] = useState("");
  const [joinInput, setJoinInput] = useState("");
  const [code, setCode] = useState("");
  const [canEdit, setCanEdit] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [message, setMessage] = useState("");
  const [output, setOutput] = useState("");
  const isAdmin = String(room?.adminId) === String(user._id || user.userId);

  const [files, setFiles] = useState([
    {
      id: "root",
      name: "project",
      type: "folder",
      children: [{ id: "main.js", name: "main.js", type: "file", content: "" }],
    },
  ]);
  const [activeFile, setActiveFile] = useState({
    id: "main.js",
    name: "main.js",
    type: "file",
    content: "",
  });

  useEffect(() => {
    const gen = () => Math.random().toString(36).substr(2, 6).toUpperCase();
    setGeneratedRoomId(gen());
  }, []);

  useEffect(() => {
    socket.auth = { token };
    const onConnectError = (err) => {
      console.error("socket connect_error:", err?.message || err);
    };
    const onConnect = () => {
      if (id && id !== "new") socket.emit("join_room", { roomId: id });
    };
    socket.on("connect_error", onConnectError);
    socket.on("connect", onConnect);
    socket.connect();
    return () => {
      socket.off("connect_error", onConnectError);
      socket.off("connect", onConnect);
      socket.disconnect();
    };
  }, [id, token]);

  useEffect(() => {
    if (id && id !== "new") {
      axios
        .get(`${API_BASE}/api/rooms/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setRoom(res.data);
          setCode(res.data.currentCode || "");
          setParticipants(res.data.participants || []);
          const access = res.data.access?.find(
            (a) => String(a.userId) === String(user._id || user.userId)
          );
          setCanEdit(access?.canEdit || false);
        })
        .catch(console.error);
    } else if (id === "new") {
      setRoom({
        roomId: "new",
        adminId: user.userId || user._id,
        participants: [user.userId || user._id],
        access: [{ userId: user.userId || user._id, canEdit: true }],
      });
      setCode("");
      setParticipants([user.userId || user._id]);
      setCanEdit(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, token, user]);

  useEffect(() => {
    const onCode = ({ code: newCode }) => {
      console.log("[socket] code_update received", newCode?.slice(0, 80));
      setCode(newCode);
    };
    const onAccess = ({ userId, canEdit: newCanEdit }) => {
      if (String(userId) === String(user._id || user.userId))
        setCanEdit(newCanEdit);
      if (id && id !== "new") refreshRoom();
    };
    const onUserJoined = ({ userId }) => {
      setOnlineUsers((prev) => new Set(prev).add(String(userId)));
      if (id && id !== "new") refreshRoom();
    };
    const onUserOnline = ({ userId }) =>
      setOnlineUsers((prev) => new Set(prev).add(String(userId)));
    const onUserOffline = ({ userId }) =>
      setOnlineUsers((prev) => {
        const c = new Set(prev);
        c.delete(String(userId));
        return c;
      });
    const onParticipantRemoved = ({ userId: removedId }) => {
      if (String(removedId) === String(user._id || user.userId)) {
        setMessage("You were removed from the room");
        setTimeout(() => setMessage(""), 2000);
        navigate("/");
      } else if (id && id !== "new") {
        refreshRoom();
      }
    };

    socket.on("code_update", onCode);
    socket.on("access_updated", onAccess);
    socket.on("user_joined", onUserJoined);
    socket.on("user_online", onUserOnline);
    socket.on("user_offline", onUserOffline);
    socket.on("participant_removed", onParticipantRemoved);

    return () => {
      socket.off("code_update", onCode);
      socket.off("access_updated", onAccess);
      socket.off("user_joined", onUserJoined);
      socket.off("user_online", onUserOnline);
      socket.off("user_offline", onUserOffline);
      socket.off("participant_removed", onParticipantRemoved);
    };
  }, [id, user]);

  function refreshRoom() {
    if (!id || id === "new") return;
    axios
      .get(`/api/rooms/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setRoom(res.data);
        setParticipants(res.data.participants || []);
      })
      .catch(console.error);
  }

  function handleCodeChange(value) {
    setCode(value);
    if (canEdit && id && id !== "new") {
      console.log("[socket] emitting code_update", id);
      socket.emit("code_update", { roomId: id, code: value });
    }
    setFiles((prev) => {
      const update = (nodes) =>
        nodes.map((n) => {
          if (n.id === activeFile.id && n.type === "file")
            return { ...n, content: value };
          if (n.type === "folder" && n.children)
            return { ...n, children: update(n.children) };
          return n;
        });
      return update(prev);
    });
  }

  async function createRoom() {
    try {
      const res = await axios.post(
        `${API_BASE}/api/rooms/create`,
        { roomId: generatedRoomId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate(`/room/${res.data.roomId}`);
    } catch (err) {
      console.error("createRoom error:", err.response || err.message || err);
      const serverMsg =
        err?.response?.data?.message || err?.response?.statusText;
      let userMsg = serverMsg || "Failed to create room. Try again.";

      if (err?.response?.status === 401) {
        userMsg = "You must be logged in to create a room.";
      }

      setMessage(userMsg);
      setTimeout(() => setMessage(""), 4000);
    }
  }

  async function joinRoomById(roomIdToJoin) {
    if (!roomIdToJoin) return setMessage("Please enter a room code.");
    if (!token) {
      setMessage("You must be logged in to join a room.");
      return;
    }
    try {
      await axios.post(
        `${API_BASE}/api/rooms/${roomIdToJoin}/join`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate(`/room/${roomIdToJoin}`);
    } catch (err) {
      console.error("joinRoomById error:", err.response || err.message || err);
      const serverMsg =
        err?.response?.data?.message || err?.response?.statusText;
      let userMsg =
        serverMsg || "Failed to join room. Check the code or your auth.";

      // Provide more specific feedback for common cases
      if (err?.response?.status === 404) {
        userMsg =
          serverMsg === "Room not found"
            ? `Room "${roomIdToJoin}" doesn't exist. Check the room code.`
            : "Room not found. Check the room code.";
      } else if (err?.response?.status === 401) {
        userMsg = "You must be logged in to join a room.";
      }

      setMessage(userMsg);
      // keep message visible a bit longer when server returns reason
      setTimeout(() => setMessage(""), 5000);
    }
  }

  function handleGrantAccess(participantId, grant) {
    if (!id || id === "new") return;
    socket.emit("grant_access", {
      roomId: id,
      userId: participantId,
      canEdit: grant,
    });
    setMessage("Updating access...");
    setTimeout(() => setMessage(""), 1200);
  }

  async function handleRemoveParticipant(participantId) {
    if (!id || id === "new") return;
    try {
      await axios.post(
        `/api/rooms/${id}/removeParticipant`,
        { userId: participantId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      refreshRoom();
    } catch (err) {
      console.error("removeParticipant error:", err.response || err);
      setMessage(
        err?.response?.data?.message || "Failed to remove participant"
      );
      setTimeout(() => setMessage(""), 1500);
    }
  }

  async function handleLeaveRoom() {
    if (!id || id === "new") return;
    try {
      await axios.post(
        `/api/rooms/${id}/leave`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate("/");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Failed to leave room");
      setTimeout(() => setMessage(""), 1500);
    }
  }

  function handleSelectFile(node) {
    if (!node) return;
    setActiveFile(node);
    setCode(node.content || "");
  }

  function handleAddFile(parentId, name = `file_${Date.now()}.js`) {
    setFiles((prev) => {
      const add = (nodes) =>
        nodes.map((n) => {
          if (n.id === parentId && n.type === "folder") {
            const file = {
              id: `${Date.now()}`,
              name,
              type: "file",
              content: "",
            };
            return { ...n, children: [...(n.children || []), file] };
          }
          if (n.type === "folder" && n.children)
            return { ...n, children: add(n.children) };
          return n;
        });
      return add(prev);
    });
  }

  function handleAddFolder(parentId, name = `folder_${Date.now()}`) {
    setFiles((prev) => {
      const add = (nodes) =>
        nodes.map((n) => {
          if (n.id === parentId && n.type === "folder") {
            const folder = {
              id: `${Date.now()}`,
              name,
              type: "folder",
              children: [],
            };
            return { ...n, children: [...(n.children || []), folder] };
          }
          if (n.type === "folder" && n.children)
            return { ...n, children: add(n.children) };
          return n;
        });
      return add(prev);
    });
  }

  function handleDeleteFile(idToDelete) {
    setFiles((prev) => {
      const del = (nodes) =>
        nodes.filter((n) => {
          if (n.id === idToDelete) return false;
          if (n.type === "folder" && n.children) {
            n.children = del(n.children);
          }
          return true;
        });
      return del(prev);
    });
    if (activeFile.id === idToDelete)
      setActiveFile({ id: "", name: "", type: "file", content: "" });
  }

  function handleRenameFile(idToRename, newName) {
    setFiles((prev) => {
      const ren = (nodes) =>
        nodes.map((n) => {
          if (n.id === idToRename) return { ...n, name: newName };
          if (n.type === "folder" && n.children)
            return { ...n, children: ren(n.children) };
          return n;
        });
      return ren(prev);
    });
  }

  async function handleRun() {
    try {
      const language = getMonacoLanguage(activeFile.name);
      setOutput("Running...");
      const res = await axios.post(
        `/api/execute`,
        { code, language },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const out = res.data?.output ?? "";
      setOutput(out.length ? out : "(no output)\nExecution finished.");
    } catch (err) {
      const msg =
        err?.response?.data?.error || err?.message || "Execution error";
      setOutput(String(msg));
    }
  }

  function getMonacoLanguage(filename = "") {
    const ext = filename.split(".").pop();
    switch (ext) {
      case "js":
      case "jsx":
        return "javascript";
      case "ts":
      case "tsx":
        return "typescript";
      case "py":
        return "python";
      case "html":
        return "html";
      case "css":
        return "css";
      case "json":
        return "json";
      default:
        return "javascript";
    }
  }

  if (!room) return <div className="text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] flex flex-col">
      <div className="bg-[#161b22] h-8 flex items-center px-4 border-b border-[#21262d] text-xs font-mono text-[#58a6ff]">
        <span className="font-bold text-[#58a6ff]">●</span>
        <span className="ml-2">
          StudentCollab - {activeFile.name} - {room.roomId}
        </span>
        {id && id !== "new" && (
          <span className="ml-2 px-2 py-1 bg-[#0d1117] rounded text-[#8b949e] font-mono border border-[#21262d]">
            Room: {id}
          </span>
        )}
        <div className="flex-1" />
        {id && id !== "new" && (
          <button
            className="ml-2 bg-[#d73a49] hover:bg-[#b92533] px-3 py-1 rounded text-xs font-bold text-white border border-[#21262d]"
            onClick={handleLeaveRoom}
          >
            Leave
          </button>
        )}
      </div>

      <div className="flex flex-1 min-h-0">
        <VSCodeSidebar />

        <div className="w-64 bg-[#161b22] border-r border-[#21262d] h-full flex flex-col">
          <div className="px-3 py-3 border-b border-[#21262d]">
            {id === "new" ? (
              <div className="flex flex-col gap-2">
                <div className="text-xs text-[#8b949e]">Room code</div>
                <div className="font-mono text-sm bg-[#0b1220] px-2 py-1 rounded select-all">
                  {generatedRoomId}
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={createRoom}
                    className="px-2 py-1 bg-[#238636] rounded text-xs"
                  >
                    Create Room
                  </button>
                  <button
                    onClick={() =>
                      setGeneratedRoomId(
                        Math.random().toString(36).substr(2, 6).toUpperCase()
                      )
                    }
                    className="px-2 py-1 bg-[#21262d] rounded text-xs"
                  >
                    Regenerate
                  </button>
                </div>
                <div className="mt-3 border-t pt-2">
                  <div className="text-xs text-[#8b949e]">Or Join a room</div>
                  <div className="flex gap-2 mt-2">
                    <input
                      value={joinInput}
                      onChange={(e) => setJoinInput(e.target.value)}
                      className="flex-1 bg-[#0b1220] px-2 py-1 rounded text-sm"
                      placeholder="Enter room code"
                    />
                    <button
                      onClick={() => joinRoomById(joinInput.trim())}
                      className="px-2 py-1 bg-[#0366d6] rounded text-xs"
                    >
                      Join
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="text-xs text-[#8b949e]">Room ID</div>
                <div className="font-mono text-sm bg-[#0b1220] px-2 py-1 rounded select-all">
                  {room.roomId}
                </div>
                <div className="text-xs text-[#8b949e] mt-2">Participants</div>
                <div className="mt-2 space-y-2">
                  {participants.map((p) => {
                    const pid = p._id || p;
                    const canEditEntry = room.access?.find(
                      (a) => String(a.userId) === String(pid)
                    );
                    const canEditVal = !!canEditEntry?.canEdit;
                    return (
                      <div
                        key={pid}
                        className="flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={p.profilePic || "/default-avatar.svg"}
                            alt="u"
                            className="w-6 h-6 rounded-full"
                          />
                          <div className="text-sm">{p.username || p}</div>
                          {onlineUsers.has(String(pid)) && (
                            <span className="ml-2 text-xs text-green-400">
                              ●
                            </span>
                          )}
                          {String(pid) === String(user._id || user.userId) && (
                            <span className="ml-2 text-xs text-[#8b949e]">
                              (You)
                            </span>
                          )}
                        </div>
                        {String(room.adminId) ===
                        String(user._id || user.userId) ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                handleGrantAccess(pid, !canEditVal)
                              }
                              className="text-xs px-2 py-1 rounded bg-[#21262d]"
                              title={
                                canEditVal
                                  ? "Revoke edit access"
                                  : "Grant edit access"
                              }
                            >
                              {canEditVal ? "Revoke" : "Grant"}
                            </button>
                            {String(pid) !==
                              String(user._id || user.userId) && (
                              <button
                                onClick={() => handleRemoveParticipant(pid)}
                                className="text-xs px-2 py-1 rounded bg-[#d73a49]"
                                title="Remove from room"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
                {id && id !== "new" && (
                  <div className="mt-3">
                    <button
                      onClick={handleLeaveRoom}
                      className="w-full text-xs px-2 py-1 rounded bg-[#d73a49] hover:bg-[#b92533]"
                    >
                      Leave Room
                    </button>
                  </div>
                )}
                <div className="text-xs text-[#8b949e] mt-2">Participants</div>
                <div className="mt-2 space-y-2">
                  {participants.map((p) => {
                    const pid = p._id || p;
                    const canEditEntry = room.access?.find(
                      (a) => String(a.userId) === String(pid)
                    );
                    const canEditVal = !!canEditEntry?.canEdit;
                    return (
                      <div
                        key={pid}
                        className="flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={p.profilePic || "/default-avatar.svg"}
                            alt="u"
                            className="w-6 h-6 rounded-full"
                          />
                          <div className="text-sm">{p.username || p}</div>
                          {onlineUsers.has(String(pid)) && (
                            <span className="ml-2 text-xs text-green-400">
                              ●
                            </span>
                          )}
                          {String(pid) === String(user._id || user.userId) && (
                            <span className="ml-2 text-xs text-[#8b949e]">
                              (You)
                            </span>
                          )}
                        </div>
                        {String(room.adminId) ===
                        String(user._id || user.userId) ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                handleGrantAccess(pid, !canEditVal)
                              }
                              className="text-xs px-2 py-1 rounded bg-[#21262d]"
                              title={
                                canEditVal
                                  ? "Revoke edit access"
                                  : "Grant edit access"
                              }
                            >
                              {canEditVal ? "Revoke" : "Grant"}
                            </button>
                            {String(pid) !==
                              String(user._id || user.userId) && (
                              <button
                                onClick={() => handleRemoveParticipant(pid)}
                                className="text-xs px-2 py-1 rounded bg-[#d73a49]"
                                title="Remove from room"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-2">
            <FileNode
              node={files[0]}
              onSelect={handleSelectFile}
              onAddFile={handleAddFile}
              onAddFolder={handleAddFolder}
              onDeleteFile={handleDeleteFile}
              onRenameFile={handleRenameFile}
              activeId={activeFile.id}
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center h-8 bg-[#161b22] border-b border-[#21262d] px-2 text-xs">
            <span className="px-2 py-1 bg-[#0d1117] rounded-t text-[#e3b341] font-mono border border-[#21262d] border-b-0">
              {activeFile.name}
            </span>
            <div className="flex-1" />
            <button
              className="ml-2 bg-[#238636] hover:bg-[#2ea043] px-3 py-1 rounded text-xs font-bold text-white border border-[#21262d]"
              onClick={handleRun}
            >
              Run ▶
            </button>
          </div>

          <div className="flex-1 min-h-0 border-b border-[#21262d] bg-[#0d1117]">
            <Editor
              height="100%"
              language={getMonacoLanguage(activeFile.name)}
              value={code}
              onChange={(val) => handleCodeChange(val || "")}
              theme="vs-dark"
              options={{
                readOnly: !canEdit,
                fontSize: 16,
                minimap: { enabled: false },
                scrollbar: { vertical: "auto" },
                lineNumbers: "on",
                padding: { top: 8 },
                wordWrap: "on",
                renderLineHighlight: "all",
                cursorBlinking: "smooth",
                cursorStyle: "line",
                renderWhitespace: "all",
              }}
            />
          </div>

          <div className="bg-[#161b22] border-t border-[#21262d]">
            <div className="h-7 flex items-center px-3 text-xs text-[#8b949e] border-b border-[#21262d] font-mono tracking-widest">
              TERMINAL
            </div>
            <Terminal output={output} />
          </div>

          {message && (
            <div className="mt-2 text-green-400 transition-all duration-300 font-mono px-4 py-2 bg-[#21262d] rounded shadow-lg max-w-xs">
              {message}
            </div>
          )}
        </div>
      </div>

      <VSCodeStatusbar />
    </div>
  );
};

export default Room;
