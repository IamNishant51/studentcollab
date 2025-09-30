import React, { useEffect, useState } from "react";
import axios from "axios";
import PostCard from "../components/PostCard";
import Skeleton from "../components/Skeleton";
import { toast } from "react-toastify";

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
        toast.error("Failed to load your posts");
      })
      .finally(() => setLoading(false));
  }, [userId, token]);

  return (
    <section className="w-full max-w-2xl mx-auto mt-10">
      <h2 className="text-2xl font-extrabold mb-6 text-blue-400 tracking-tight">
        Your Posts
      </h2>
      {loading ? (
        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="text-red-400 text-center py-8">{error}</div>
      ) : posts.length === 0 ? (
        <div className="text-gray-500 text-center py-8">
          You haven't posted anything yet.
        </div>
      ) : (
        <div className="space-y-6">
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
      )}
    </section>
  );
};

export default UserPosts;
