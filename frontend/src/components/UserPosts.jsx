import React, { useEffect, useState } from "react";
import axios from "axios";
import PostCard from "../components/PostCard";

const UserPosts = ({ userId, token, onEdit, onDelete }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId || !token) return;
    setLoading(true);
    axios
      .get(`/api/posts?author=${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setPosts(res.data);
        setError("");
      })
      .catch((err) => {
        setError("Failed to load posts");
      })
      .finally(() => setLoading(false));
  }, [userId, token]);

  if (loading) return <div className="text-gray-400">Loading posts...</div>;
  if (error) return <div className="text-red-400">{error}</div>;
  if (!posts.length) return <div className="text-gray-400">No posts yet.</div>;

  return (
    <div className="w-full max-w-2xl mx-auto mt-8 space-y-6">
      <h2 className="text-xl font-bold mb-2 text-blue-400">Your Posts</h2>
      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          onEdit={onEdit}
          onDelete={onDelete}
          showActions
        />
      ))}
    </div>
  );
};

export default UserPosts;
