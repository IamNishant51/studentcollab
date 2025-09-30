import React, { useState } from "react";

const UserProfile = ({ user, onFollow, onMessage, isFollowing, isSelf }) => {
  const [showFollowers, setShowFollowers] = useState(false);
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
      {/* Followers/Following counts */}
      <div className="flex gap-6 mt-2 text-sm">
        <button
          className="text-[#58a6ff] hover:underline focus:outline-none"
          onClick={() => setShowFollowers(true)}
        >
          Followers: {user.followers?.length || 0}
        </button>
        <span className="text-[#8b949e]">
          Following: {user.following?.length || 0}
        </span>
      </div>
      {/* Followers Modal */}
      {showFollowers && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="bg-[#161b22] rounded-lg shadow-lg p-6 w-full max-w-xs relative">
            <button
              className="absolute top-2 right-2 text-white bg-gray-700 hover:bg-gray-600 rounded-full p-1"
              onClick={() => setShowFollowers(false)}
              title="Close"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <h2 className="text-lg font-bold text-[#58a6ff] mb-2">Followers</h2>
            <ul className="divide-y divide-[#21262d] max-h-60 overflow-y-auto">
              {user.followers && user.followers.length > 0 ? (
                user.followers.map((f) => (
                  <li key={f._id || f} className="py-2 flex items-center gap-3">
                    <img
                      src={f.profilePic || "/default-avatar.svg"}
                      alt="avatar"
                      className="w-8 h-8 rounded-full object-cover border border-[#58a6ff]"
                      style={{ minWidth: 32 }}
                    />
                    <span className="text-white font-mono">
                      {typeof f === "object" && f.username
                        ? f.username
                        : "Unknown User"}
                    </span>
                  </li>
                ))
              ) : (
                <li className="py-2 text-[#8b949e]">No followers yet.</li>
              )}
            </ul>
          </div>
        </div>
      )}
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
