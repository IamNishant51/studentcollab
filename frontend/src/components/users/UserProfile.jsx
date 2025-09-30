import React from "react";

const UserProfile = ({ user, onFollow, onMessage, isFollowing, isSelf }) => {
  if (!user) return null;
  return (
    <div className="bg-[#161b22] p-4 rounded shadow-lg w-full max-w-md mx-auto mt-4">
      <div className="flex items-center mb-2">
        <div className="w-12 h-12 rounded-full bg-[#30363d] flex items-center justify-center text-2xl text-[#58a6ff] font-bold mr-3">
          {user.username[0].toUpperCase()}
        </div>
        <div>
          <div className="text-lg text-white font-mono">{user.username}</div>
          <div className="text-xs text-[#8b949e]">{user.email}</div>
        </div>
      </div>
      {!isSelf && (
        <div className="flex gap-2 mt-2">
          <button
            className={`px-4 py-1 rounded font-bold border border-[#21262d] ${
              isFollowing
                ? "bg-[#30363d] text-[#e3b341]"
                : "bg-[#238636] text-white hover:bg-[#2ea043]"
            }`}
            onClick={onFollow}
          >
            {isFollowing ? "Unfollow" : "Follow"}
          </button>
          <button
            className="px-4 py-1 rounded bg-[#21262d] text-[#58a6ff] border border-[#30363d] font-bold"
            onClick={onMessage}
          >
            Message
          </button>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
