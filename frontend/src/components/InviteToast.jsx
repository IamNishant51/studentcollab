import React from "react";

export default function InviteToast({ invite, onAccept, onDecline }) {
  if (!invite) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className="bg-[#161b22] border border-[#30363d] text-white rounded-lg shadow-xl p-3 w-80">
        <div className="flex items-start gap-3">
          <img
            src={invite.from?.profilePic || "/default-avatar.svg"}
            alt="inviter"
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1">
            <div className="text-sm">
              <span className="font-semibold">
                {invite.from?.username || "Someone"}
              </span>{" "}
              invited you to join room
              <span className="ml-1 font-mono text-[#8b949e]">
                {invite.roomId}
              </span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={onAccept}
                className="px-3 py-1 rounded text-xs bg-[#238636] hover:bg-[#2ea043] border border-[#30363d]"
              >
                Join
              </button>
              <button
                onClick={onDecline}
                className="px-3 py-1 rounded text-xs bg-[#21262d] hover:bg-[#30363d] border border-[#30363d]"
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
