import React, { useContext, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import io from "socket.io-client";
import axios from "axios";
import Editor from "@monaco-editor/react";

const socket = io("/", { autoConnect: false });

const Room = () => {
  const { id } = useParams();
  const { user, token } = useContext(AuthContext);
  const [room, setRoom] = useState(null);
  const [code, setCode] = useState("");
  const [canEdit, setCanEdit] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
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
          setParticipants(res.data.participants || []);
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
      setParticipants([user.userId]);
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
  };

  const handleGrantAccess = (participantId, grant) => {
    socket.emit("grant_access", {
      roomId: id,
      userId: participantId,
      canEdit: grant,
    });
    setMessage("Access updated!");
  };

  if (!room) return <div className="text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center pt-8">
      <div className="w-full max-w-4xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Room: {room.roomId}</h2>
          <div className="flex gap-2">
            {room.adminId === user.userId &&
              participants.map((p) => (
                <button
                  key={p}
                  className="bg-blue-700 px-3 py-1 rounded text-xs"
                  onClick={() => handleGrantAccess(p, true)}
                >
                  Grant Edit: {p}
                </button>
              ))}
          </div>
        </div>
        <div className="rounded-xl shadow bg-gray-800 overflow-hidden">
          <Editor
            height="60vh"
            defaultLanguage="javascript"
            value={code}
            onChange={handleCodeChange}
            options={{
              readOnly: !canEdit,
              fontSize: 16,
              minimap: { enabled: false },
            }}
          />
        </div>
        {message && <div className="mt-4 text-green-400">{message}</div>}
      </div>
    </div>
  );
};

export default Room;
