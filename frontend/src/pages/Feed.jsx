import React, { useContext, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PostCard from "../components/PostCard";
import StoryCard from "../components/StoryCard";
import Skeleton from "../components/Skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import CreatePost from "../components/CreatePost";
import { useLocation } from "react-router-dom";

const Feed = () => {
  const { token } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const skillFilter = params.get("skill");

  // Fetch posts
  const { data: postsData, refetch: refetchPosts } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const res = await axios.get("/api/posts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
    refetchOnWindowFocus: true,
  });
  let posts = Array.isArray(postsData) ? postsData : [];
  if (skillFilter) {
    posts = posts.filter((post) =>
      Array.isArray(post.author?.skills)
        ? post.author.skills.includes(skillFilter)
        : (post.skills || []).includes(skillFilter)
    );
  }

  // Fetch stories
  const { data: storiesData } = useQuery({
    queryKey: ["stories"],
    queryFn: async () => {
      const res = await axios.get("/api/stories", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data;
    },
  });
  const stories = Array.isArray(storiesData) ? storiesData : [];

  // Post creation
  const [posting, setPosting] = useState(false);
  const handleCreatePost = async (formData, onSuccess) => {
    setPosting(true);
    try {
      await axios.post("/api/posts/create", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await refetchPosts();
      if (onSuccess) onSuccess();
    } catch (err) {
      // Optionally show error
    } finally {
      setPosting(false);
    }
  };

  // Handlers
  const handleLike = async (postId) => {
    await axios.post(
      `/api/posts/${postId}/like`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    refetchPosts();
  };
  const handleComment = (postId) => {
    // Open comment modal or section (to implement)
  };
  const handleShare = async (postId) => {
    await axios.post(
      `/api/posts/${postId}/share`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    refetchPosts();
  };

  return (
    <div className="min-h-screen bg-[#181c24] text-white flex flex-col">
      <Navbar />
      <div className="flex flex-row min-h-screen">
        <Sidebar />
        <main className="flex-1 flex flex-col items-center pt-12 md:ml-60">
          <h1 className="text-4xl font-extrabold mb-8 tracking-tight text-blue-400">
            StudentCollab
          </h1>
          <CreatePost onPost={handleCreatePost} loading={posting} />
          {/* Stories section */}
          <div className="w-full max-w-2xl mb-8">
            <div className="flex space-x-4 overflow-x-auto pb-2">
              {storiesData === undefined ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="w-20 h-20 rounded-full" />
                ))
              ) : stories.length === 0 ? (
                <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center text-2xl font-bold">
                  S
                </div>
              ) : (
                stories.map((story) => (
                  <StoryCard key={story._id} story={story} />
                ))
              )}
            </div>
          </div>
          {/* Posts section */}
          <div className="w-full max-w-2xl space-y-6">
            {postsData === undefined ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))
            ) : posts.length === 0 ? (
              <div className="text-gray-400 text-center">No posts yet.</div>
            ) : (
              posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onLike={handleLike}
                  onComment={handleComment}
                  onShare={handleShare}
                />
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Feed;
