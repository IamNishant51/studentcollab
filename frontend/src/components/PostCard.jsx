import React from "react";

const PostCard = ({ post, onLike, onComment, onShare }) => {
  return (
    <div className="bg-gray-800 rounded-xl shadow p-6 mb-4">
      <div className="flex items-center mb-2">
        <img
          src={post.author?.profilePic || "/default-avatar.png"}
          alt="avatar"
          className="w-10 h-10 rounded-full mr-3"
        />
        <div>
          <div className="font-semibold">{post.author?.username || "User"}</div>
          <div className="text-xs text-gray-400">
            {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
          </div>
        </div>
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
        <pre className="bg-gray-900 rounded p-3 text-sm overflow-x-auto mb-2">
          <code>{post.codeSnippet}</code>
        </pre>
      )}
      <div className="flex space-x-4 mt-2">
        <button
          className="text-blue-400 hover:underline"
          onClick={() => onLike(post._id)}
        >
          Like ({post.likes?.length || 0})
        </button>
        <button
          className="text-green-400 hover:underline"
          onClick={() => onComment(post._id)}
        >
          Comment ({post.comments?.length || 0})
        </button>
        <button
          className="text-purple-400 hover:underline"
          onClick={() => onShare(post._id)}
        >
          Share ({post.shares?.length || 0})
        </button>
      </div>
    </div>
  );
};

export default PostCard;
