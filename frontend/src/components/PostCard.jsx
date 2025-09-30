import React, { useState } from "react";

const PostCard = ({
  post,
  onLike,
  onComment,
  onShare,
  onEdit,
  onDelete,
  showActions,
}) => {
  const [codeExpanded, setCodeExpanded] = useState(false);
  const isLongCode = post.codeSnippet && post.codeSnippet.length > 400;

  return (
    <div className="bg-[#23272f] rounded-2xl shadow-lg p-6 mb-6 border border-[#232b36] hover:shadow-2xl transition-all">
      <div className="flex items-center mb-4">
        <img
          src={post.author?.profilePic || "/default-avatar.png"}
          alt="avatar"
          className="w-12 h-12 rounded-full mr-4 border-2 border-blue-500 shadow"
        />
        <div className="flex-1">
          <div className="font-bold text-lg text-blue-300">
            {post.author?.username || "User"}
          </div>
          <div className="text-xs text-gray-400 font-mono">
            {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
          </div>
        </div>
        {showActions && (
          <div className="flex gap-2">
            <button
              className="hover:bg-[#181c24] rounded-full p-2 transition"
              title="Edit"
              onClick={() => onEdit && onEdit(post)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="#eab308"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.862 4.487a2.25 2.25 0 113.182 3.182L7.125 20.587a4.5 4.5 0 01-1.897 1.13l-3.01.86a.75.75 0 01-.927-.927l.86-3.01a4.5 4.5 0 011.13-1.897L16.862 4.487z"
                />
              </svg>
            </button>
            <button
              className="hover:bg-[#181c24] rounded-full p-2 transition"
              title="Delete"
              onClick={() => onDelete && onDelete(post)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="#ef4444"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 7h12M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m2 0v12a2 2 0 01-2 2H8a2 2 0 01-2-2V7h12z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 11v6m4-6v6"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
      <div className="mb-3 whitespace-pre-line text-lg text-gray-100 leading-relaxed">
        {post.content}
      </div>
      {post.image && (
        <img
          src={post.image}
          alt="post"
          className="rounded-xl mb-3 max-h-96 w-full object-cover border border-[#232b36] shadow"
        />
      )}
      {post.codeSnippet && (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-green-400 font-mono text-xs">
              Code Snippet
            </span>
            {isLongCode && (
              <button
                className="text-blue-400 hover:underline text-xs ml-2"
                onClick={() => setCodeExpanded((v) => !v)}
              >
                {codeExpanded ? "Collapse" : "Expand"}
              </button>
            )}
          </div>
          <pre
            className={`bg-[#181c24] rounded-lg p-4 text-sm overflow-x-auto mt-1 font-mono border border-[#232b36] ${
              isLongCode && !codeExpanded
                ? "max-h-40 overflow-y-hidden relative"
                : ""
            }`}
            style={
              isLongCode && !codeExpanded
                ? {
                    maskImage:
                      "linear-gradient(180deg, #181c24 60%, transparent)",
                  }
                : {}
            }
          >
            <code>
              {isLongCode && !codeExpanded
                ? post.codeSnippet.slice(0, 400) + "..."
                : post.codeSnippet}
            </code>
          </pre>
        </div>
      )}
      <div className="flex space-x-6 mt-4 border-t border-[#232b36] pt-3">
        <button
          className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold transition"
          onClick={() => onLike && onLike(post._id)}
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
              d="M14 9V5a3 3 0 00-6 0v4M5 12h14M7 12v7a2 2 0 002 2h6a2 2 0 002-2v-7"
            />
          </svg>
          Like <span className="ml-1">({post.likes?.length || 0})</span>
        </button>
        <button
          className="flex items-center gap-1 text-green-400 hover:text-green-300 font-semibold transition"
          onClick={() => onComment && onComment(post._id)}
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
              d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4-7 8-9 8s-9-4-9-8a9 9 0 1118 0z"
            />
          </svg>
          Comment <span className="ml-1">({post.comments?.length || 0})</span>
        </button>
        <button
          className="flex items-center gap-1 text-purple-400 hover:text-purple-300 font-semibold transition"
          onClick={() => onShare && onShare(post._id)}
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
              d="M15 8a3 3 0 00-6 0m6 0a3 3 0 01-6 0m6 0v8a3 3 0 01-6 0V8"
            />
          </svg>
          Share <span className="ml-1">({post.shares?.length || 0})</span>
        </button>
      </div>
    </div>
  );
};

export default PostCard;
