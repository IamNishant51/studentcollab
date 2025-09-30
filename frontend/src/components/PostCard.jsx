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
    <div className="bg-gray-800 rounded-xl shadow p-6 mb-4">
      <div className="flex items-center mb-2">
        <img
          src={post.author?.profilePic || "/default-avatar.png"}
          alt="avatar"
          className="w-10 h-10 rounded-full mr-3"
        />
        <div className="flex-1">
          <div className="font-semibold">{post.author?.username || "User"}</div>
          <div className="text-xs text-gray-400">
            {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
          </div>
        </div>
        {showActions && (
          <div className="flex gap-2">
            <button
              className="hover:bg-gray-700 rounded-full p-1"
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
              className="hover:bg-gray-700 rounded-full p-1"
              title="Delete"
              onClick={() => onDelete && onDelete(post)}
            >
              {/* Trash/Delete icon */}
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
      <div className="mb-2 whitespace-pre-line">{post.content}</div>
      {post.image && (
        <img
          src={post.image}
          alt="post"
          className="rounded-lg mb-2 max-h-80 w-full object-cover"
        />
      )}
      {post.codeSnippet && (
        <div className="mb-2">
          <div className="flex items-center justify-between">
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
            className={`bg-gray-900 rounded p-3 text-sm overflow-x-auto mt-1 ${
              isLongCode && !codeExpanded
                ? "max-h-32 overflow-y-hidden relative"
                : ""
            }`}
            style={
              isLongCode && !codeExpanded
                ? {
                    maskImage: "linear-gradient(180deg, #000 60%, transparent)",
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
      <div className="flex space-x-4 mt-2">
        <button
          className="text-blue-400 hover:underline"
          onClick={() => onLike && onLike(post._id)}
        >
          Like ({post.likes?.length || 0})
        </button>
        <button
          className="text-green-400 hover:underline"
          onClick={() => onComment && onComment(post._id)}
        >
          Comment ({post.comments?.length || 0})
        </button>
        <button
          className="text-purple-400 hover:underline"
          onClick={() => onShare && onShare(post._id)}
        >
          Share ({post.shares?.length || 0})
        </button>
      </div>
    </div>
  );
};

export default PostCard;
