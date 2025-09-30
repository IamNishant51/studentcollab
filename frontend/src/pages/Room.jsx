import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import io from "socket.io-client";
import axios from "axios";
import Editor from "@monaco-editor/react";
import FileNode from "../components/FileNode";
import Terminal from "../components/Terminal";
import VSCodeSidebar from "../components/VSCodeSidebar";
import VSCodeStatusbar from "../components/VSCodeStatusbar";

const socket = io("/", { autoConnect: false });

const Room = () => {
  const { id } = useParams();
  const { user, token } = useContext(AuthContext);
  const [room, setRoom] = useState(null);
  const [code, setCode] = useState("");
  const [canEdit, setCanEdit] = useState(false);
  // const [participants, setParticipants] = useState([]); // unused
  const [message, setMessage] = useState("");
  // Remove language state, use file extension instead
  const [output, setOutput] = useState("");
  // File tree state
  const [files, setFiles] = useState([
    {
      id: "root",
      name: "project",
      type: "folder",
      children: [{ id: "main.js", name: "main.js", type: "file" }],
    },
  ]);
  const [activeFile, setActiveFile] = useState({
    name: "main.js",
    type: "file",
  });
  // File/folder delete
  const handleDeleteFile = (file) => {
    if (!window.confirm(`Delete ${file.name}?`)) return;
    setFiles((prev) => {
      const remove = (nodes) =>
        nodes
          .filter((n) => n.id !== file.id)
          .map((n) =>
            n.type === "folder" && n.children
              ? { ...n, children: remove(n.children) }
              : n
          );
      return remove(prev);
    });
    // If deleted file is active, switch to first file
    if (activeFile.id === file.id) {
      const findFirstFile = (nodes) => {
        for (const n of nodes) {
          if (n.type === "file") return n;
          if (n.type === "folder" && n.children) {
            const f = findFirstFile(n.children);
            if (f) return f;
          }
        }
        return null;
      };
      const first = findFirstFile(files);
      if (first) setActiveFile(first);
    }
    setMessage(`Deleted ${file.name}`);
    setTimeout(() => setMessage(""), 2500);
  };

  // File/folder rename
  const handleRenameFile = (file) => {
    const name = prompt("Rename to?", file.name);
    if (!name || name === file.name) return;
    setFiles((prev) => {
      const rename = (nodes) =>
        nodes.map((n) =>
          n.id === file.id
            ? { ...n, name }
            : n.type === "folder" && n.children
            ? { ...n, children: rename(n.children) }
            : n
        );
      return rename(prev);
    });
    if (activeFile.id === file.id) setActiveFile({ ...activeFile, name });
    setMessage(`Renamed to ${name}`);
    setTimeout(() => setMessage(""), 2500);
  };

  useEffect(() => {
    socket.auth = { token };
    socket.connect();
    socket.emit("join_room", { roomId: id });
    return () => socket.disconnect();
  }, [id, token]);

  useEffect(() => {
    // Only fetch room info if not creating a new room
    if (id !== "new") {
      axios
        .get(`/api/rooms/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setRoom(res.data);
          setCode(res.data.currentCode || "");
          // setParticipants(res.data.participants || []);
          const access = res.data.access?.find((a) => a.userId === user.userId);
          setCanEdit(access?.canEdit || false);
        });
    } else {
      setRoom({
        roomId: "new",
        adminId: user.userId,
        participants: [user.userId],
        access: [{ userId: user.userId, canEdit: true }],
      });
      setCode("");
      // setParticipants([user.userId]);
      setCanEdit(true);
    }
  }, [id, token, user.userId]);

  useEffect(() => {
    socket.on("code_update", ({ code }) => setCode(code));
    socket.on("access_updated", ({ userId, canEdit }) => {
      if (userId === user.userId) setCanEdit(canEdit);
    });
    return () => {
      socket.off("code_update");
      socket.off("access_updated");
    };
  }, [user.userId]);

  const handleCodeChange = (value) => {
    setCode(value);
    if (canEdit) {
      socket.emit("code_update", { roomId: id, code: value });
    }
    // Update file content in state (for multi-file support)
    setFiles((prev) => {
      const update = (nodes) =>
        nodes.map((n) =>
          n.id === activeFile.id && n.type === "file"
            ? { ...n, content: value }
            : n.type === "folder" && n.children
            ? { ...n, children: update(n.children) }
            : n
        );
      return update(prev);
    });
  };

  // File/folder creation
  const handleAddFile = (parent) => {
    const name = prompt("File name?");
    if (!name) return;
    setFiles((prev) => {
      const add = (nodes) =>
        nodes.map((n) =>
          n.id === parent.id && n.type === "folder"
            ? {
                ...n,
                children: [
                  ...(n.children || []),
                  { id: name + Date.now(), name, type: "file" },
                ],
              }
            : n.type === "folder" && n.children
            ? { ...n, children: add(n.children) }
            : n
        );
      return add(prev);
    });
    setMessage(`Created file ${name}`);
    setTimeout(() => setMessage(""), 2500);
  };
  const handleAddFolder = (parent) => {
    const name = prompt("Folder name?");
    if (!name) return;
    setFiles((prev) => {
      const add = (nodes) =>
        nodes.map((n) =>
          n.id === parent.id && n.type === "folder"
            ? {
                ...n,
                children: [
                  ...(n.children || []),
                  { id: name + Date.now(), name, type: "folder", children: [] },
                ],
              }
            : n.type === "folder" && n.children
            ? { ...n, children: add(n.children) }
            : n
        );
      return add(prev);
    });
    setMessage(`Created folder ${name}`);
    setTimeout(() => setMessage(""), 2500);
  };

  // File selection
  const handleSelectFile = (file) => {
    setActiveFile(file);
    // Set code to file content if present
    setCode(file.content || "");
    // Optionally: emit file open event for collaboration
  };

  // Get Monaco language from file extension
  const getMonacoLanguage = (filename) => {
    if (!filename) return "plaintext";
    const ext = filename.split(".").pop().toLowerCase();
    switch (ext) {
      case "js":
        return "javascript";
      case "jsx":
        return "javascript";
      case "ts":
        return "typescript";
      case "tsx":
        return "typescript";
      case "py":
        return "python";
      case "java":
        return "java";
      case "c":
        return "c";
      case "cpp":
        return "cpp";
      case "cs":
        return "csharp";
      case "go":
        return "go";
      case "rb":
        return "ruby";
      case "php":
        return "php";
      case "rs":
        return "rust";
      case "kt":
        return "kotlin";
      case "swift":
        return "swift";
      case "r":
        return "r";
      case "scala":
        return "scala";
      case "pl":
        return "perl";
      case "dart":
        return "dart";
      case "sh":
        return "shell";
      case "html":
        return "html";
      case "css":
        return "css";
      case "json":
        return "json";
      case "md":
        return "markdown";
      case "xml":
        return "xml";
      case "yml":
      case "yaml":
        return "yaml";
      default:
        return "plaintext";
    }
  };

  // Run code (real backend integration)
  const handleRun = async () => {
    setOutput("Running...\n");
    setMessage("");
    try {
      const res = await axios.post(
        "/api/execute",
        {
          code,
          language: getMonacoLanguage(activeFile.name),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setOutput(res.data.output || res.data.result || "");
      setMessage("Code executed successfully");
    } catch (err) {
      setOutput("Error: " + (err.response?.data?.error || err.message));
      setMessage("Error running code");
    }
    setTimeout(() => setMessage(""), 2500);
  };

  // const handleGrantAccess = (participantId, grant) => {
  //   socket.emit("grant_access", {
  //     roomId: id,
  //     userId: participantId,
  //     canEdit: grant,
  //   });
  //   setMessage("Access updated!");
  // };

  if (!room) return <div className="text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] flex flex-col">
      {/* VS Code style top bar (optional) */}
      <div className="bg-[#161b22] h-8 flex items-center px-4 border-b border-[#21262d] text-xs font-mono text-[#58a6ff]">
        <span className="font-bold text-[#58a6ff]">●</span>
        <span className="ml-2">
          StudentCollab - {activeFile.name} - {room.roomId}
        </span>
      </div>
      <div className="flex flex-1 min-h-0">
        <VSCodeSidebar />
        {/* File explorer */}
        <div className="w-64 bg-[#161b22] border-r border-[#21262d] h-full flex flex-col">
          {/* VS Code style explorer header with actions */}
          <div className="flex items-center justify-between px-2 py-1 border-b border-[#21262d] h-8">
            <span className="text-xs font-semibold text-[#8b949e] tracking-widest select-none">
              EXPLORER
            </span>
            <div className="flex items-center gap-1">
              <button
                className="p-0.5 rounded hover:bg-[#21262d] flex items-center"
                title="New File"
                style={{ lineHeight: 0, width: 22, height: 22 }}
                onClick={() => handleAddFile(files[0])}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="3"
                    y="3"
                    width="10"
                    height="10"
                    rx="2"
                    fill="#4FC3F7"
                  />
                  <rect x="5" y="7" width="6" height="2" rx="1" fill="#fff" />
                </svg>
              </button>
              <button
                className="p-0.5 rounded hover:bg-[#21262d] flex items-center"
                title="New Folder"
                style={{ lineHeight: 0, width: 22, height: 22 }}
                onClick={() => handleAddFolder(files[0])}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="2"
                    y="5"
                    width="12"
                    height="7"
                    rx="1.5"
                    fill="#FFD700"
                  />
                  <rect
                    x="2"
                    y="4"
                    width="5"
                    height="2"
                    rx="1"
                    fill="#FFE066"
                  />
                </svg>
              </button>
            </div>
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
        {/* Main editor area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tab bar */}
          <div className="flex items-center h-8 bg-[#161b22] border-b border-[#21262d] px-2 text-xs">
            <span className="px-2 py-1 bg-[#0d1117] rounded-t text-[#e3b341] font-mono border border-[#21262d] border-b-0">
              {activeFile.name}
            </span>
            <div className="flex-1" />
            {/* Language is now inferred from file extension, no dropdown */}
            <button
              className="ml-2 bg-[#238636] hover:bg-[#2ea043] px-3 py-1 rounded text-xs font-bold text-white border border-[#21262d]"
              onClick={handleRun}
            >
              Run ▶
            </button>
          </div>
          {/* Editor */}
          <div className="flex-1 min-h-0 border-b border-[#21262d] bg-[#0d1117]">
            <Editor
              height="100%"
              language={getMonacoLanguage(activeFile.name)}
              value={code}
              onChange={(val) => {
                // HTML boilerplate expansion: if editing .html and user types ! + Enter, insert boilerplate
                if (
                  getMonacoLanguage(activeFile.name) === "html" &&
                  val.endsWith("!\n")
                ) {
                  const boilerplate = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Document</title>\n</head>\n<body>\n  \n</body>\n</html>`;
                  setCode(boilerplate);
                  // Also update file content in state
                  setFiles((prev) => {
                    const update = (nodes) =>
                      nodes.map((n) =>
                        n.id === activeFile.id && n.type === "file"
                          ? { ...n, content: boilerplate }
                          : n.type === "folder" && n.children
                          ? { ...n, children: update(n.children) }
                          : n
                      );
                    return update(prev);
                  });
                  return;
                }
                handleCodeChange(val);
              }}
              theme="vs-dark"
              options={{
                readOnly: !canEdit,
                fontSize: 16,
                minimap: { enabled: false },
                theme: "vs-dark",
                scrollbar: { vertical: "auto" },
                lineNumbers: "on",
                fontFamily:
                  'Fira Mono, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                padding: { top: 8 },
                wordWrap: "on",
                renderLineHighlight: "all",
                cursorBlinking: "smooth",
                cursorStyle: "line",
                renderWhitespace: "all",
              }}
            />
          </div>
          {/* Terminal */}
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
