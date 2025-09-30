import React, { useContext, useState, useRef, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UserPosts from "../components/UserPosts";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const { user, token, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [edit, setEdit] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [form, setForm] = useState({
    username: user?.username || "",
    bio: user?.bio || "",
    skills: user?.skills?.join(", ") || "",
    profilePic: user?.profilePic || "",
  });
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef();
  // Removed unused message state

  // Edit/delete post handlers
  const [editingPost, setEditingPost] = useState(null);
  // Removed unused deletingPostId state

  const handleEditPost = (post) => {
    setEditingPost(post);
  };

  const [editContent, setEditContent] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [editPreview, setEditPreview] = useState(null);
  useEffect(() => {
    if (editingPost) {
      setEditContent(editingPost.content || "");
      setEditCode(editingPost.codeSnippet || "");
      setEditImage(null);
      setEditPreview(editingPost.image || null);
    }
  }, [editingPost]);

  const handleEditImageChange = (e) => {
    const file = e.target.files[0];
    setEditImage(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setEditPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setEditPreview(editingPost?.image || null);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editContent && !editCode && !editPreview) {
      toast.error("Post cannot be empty");
      return;
    }
    const formData = new FormData();
    formData.append("content", editContent);
    if (editImage) formData.append("image", editImage);
    try {
      await axios.put(`/api/posts/${editingPost._id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Post updated!");
      setTimeout(() => window.location.reload(), 1200);
    } catch {
      toast.error("Failed to update post");
    }
    setEditingPost(null);
  };

  const handleDeletePost = async (post) => {
    try {
      await axios.delete(`/api/posts/${post._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Post deleted successfully!");
      setTimeout(() => window.location.reload(), 1200);
    } catch {
      toast.error("Failed to delete post");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("profilePic", file);
    try {
      const res = await axios.post(
        `/api/users/${user.userId}/upload-profile-pic`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setForm((prev) => ({ ...prev, profilePic: res.data.profilePic }));
      setUser((prev) => ({ ...prev, profilePic: res.data.profilePic }));
      toast.success("Profile picture updated!");
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(
        "/api/users/" + user.userId,
        {
          ...form,
          skills: form.skills.split(",").map((s) => s.trim()),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success("Profile updated!");
      setEdit(false);
      // Update AuthContext user so changes persist
      setUser((prev) => ({
        ...prev,
        ...res.data,
        userId: res.data._id,
        username: res.data.username || res.data.name || "",
      }));
    } catch {
      toast.error("Update failed");
    }
  };

  // Show skeleton while loading user
  if (!user) {
    return (
      <div className="min-h-screen bg-[#181c24] flex flex-col items-center pt-20">
        <div className="w-full max-w-2xl">
          <div className="animate-pulse bg-[#23272f] h-40 w-full rounded-2xl mb-8" />
          <div className="flex items-center gap-6 mb-8">
            <div className="animate-pulse bg-[#23272f] w-28 h-28 rounded-full" />
            <div className="flex-1 space-y-4">
              <div className="animate-pulse bg-[#23272f] h-8 w-1/2 rounded" />
              <div className="animate-pulse bg-[#23272f] h-5 w-1/3 rounded" />
              <div className="animate-pulse bg-[#23272f] h-5 w-1/4 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#181c24] text-white flex flex-col items-center pt-12">
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      {/* Banner/Cover */}
      <div className="w-full max-w-2xl relative mb-0">
        <div className="h-40 w-full bg-gradient-to-r from-blue-900 to-blue-700 rounded-2xl shadow-lg" />
        {/* Avatar overlays banner */}
        <div className="absolute left-1/2 -bottom-14 transform -translate-x-1/2">
          <img
            src={form.profilePic || "/default-avatar.svg"}
            alt="avatar"
            className="w-28 h-28 rounded-full object-cover border-4 border-[#23272f] shadow-xl bg-[#23272f]"
          />
        </div>
      </div>
      {/* Profile Card */}
      <div className="bg-[#23272f] rounded-2xl shadow-lg p-8 w-full max-w-2xl mt-20 flex flex-col items-center relative z-10">
        <button
          type="button"
          className="text-xs text-blue-400 hover:underline mb-2"
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Change Profile Picture"}
        </button>
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleFileChange}
          disabled={uploading}
        />
        <h2 className="text-3xl font-extrabold mb-1 text-blue-300 tracking-tight">
          {form.username}
        </h2>
        <div className="text-gray-400 mb-4">{user.email}</div>
        {/* Stats */}
        <div className="flex gap-8 mt-2 text-sm justify-center mb-6">
          <button
            className="text-blue-400 hover:underline focus:outline-none"
            onClick={() => setShowFollowers(true)}
          >
            <span className="font-bold text-lg">
              {user.followers?.length || 0}
            </span>{" "}
            Followers
          </button>
          <button
            className="text-blue-400 hover:underline focus:outline-none"
            onClick={() => setShowFollowing(true)}
          >
            <span className="font-bold text-lg">
              {user.following?.length || 0}
            </span>{" "}
            Following
          </button>
        </div>
        {/* Followers Modal */}
        {showFollowers && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
            <div className="bg-[#23272f] rounded-lg shadow-lg p-6 w-full max-w-xs relative">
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
              <h2 className="text-lg font-bold text-blue-400 mb-2">
                Followers
              </h2>
              <ul className="divide-y divide-gray-700 max-h-60 overflow-y-auto">
                {user.followers && user.followers.length > 0 ? (
                  user.followers.map((f) => (
                    <li
                      key={f._id || f}
                      className="py-2 flex items-center gap-3"
                    >
                      <img
                        src={f.profilePic || "/default-avatar.svg"}
                        alt="avatar"
                        className="w-8 h-8 rounded-full object-cover border border-blue-600"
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
                  <li className="py-2 text-gray-400">No followers yet.</li>
                )}
              </ul>
            </div>
          </div>
        )}
        {/* Following Modal */}
        {showFollowing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
            <div className="bg-[#23272f] rounded-lg shadow-lg p-6 w-full max-w-xs relative">
              <button
                className="absolute top-2 right-2 text-white bg-gray-700 hover:bg-gray-600 rounded-full p-1"
                onClick={() => setShowFollowing(false)}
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
              <h2 className="text-lg font-bold text-blue-400 mb-2">
                Following
              </h2>
              <ul className="divide-y divide-gray-700 max-h-60 overflow-y-auto">
                {user.following && user.following.length > 0 ? (
                  user.following.map((f) => (
                    <li
                      key={f._id || f}
                      className="py-2 flex items-center gap-3"
                    >
                      <img
                        src={f.profilePic || "/default-avatar.svg"}
                        alt="avatar"
                        className="w-8 h-8 rounded-full object-cover border border-blue-600"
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
                  <li className="py-2 text-gray-400">
                    Not following anyone yet.
                  </li>
                )}
              </ul>
            </div>
          </div>
        )}
        {/* Edit form or profile info */}
        {edit ? (
          <form
            onSubmit={handleSave}
            className="space-y-4 w-full max-w-md mx-auto"
          >
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-700 text-white"
              placeholder="Username"
            />
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-700 text-white"
              placeholder="Bio"
            />
            <input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-700 text-white"
              placeholder="Skills (comma separated)"
            />
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded"
            >
              Save
            </button>
          </form>
        ) : (
          <>
            <div className="mb-2 text-center text-lg text-gray-200">
              {form.bio}
            </div>
            <div className="flex flex-wrap gap-2 mb-4 justify-center">
              {form.skills.split(",").map((skill) => (
                <span
                  key={skill}
                  className="bg-blue-700 px-3 py-1 rounded-full text-xs cursor-pointer hover:bg-blue-500"
                  onClick={() =>
                    navigate(
                      `/` +
                        (skill.trim()
                          ? `?skill=${encodeURIComponent(skill.trim())}`
                          : "")
                    )
                  }
                >
                  {skill}
                </span>
              ))}
            </div>
            <button
              onClick={() => setEdit(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded mt-2"
            >
              Edit Profile
            </button>
          </>
        )}
      </div>
      {/* User's posts section */}
      <UserPosts
        userId={user?.userId || user?._id}
        token={token}
        onEdit={handleEditPost}
        onDelete={handleDeletePost}
      />

      {/* Edit Post Modal */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <form
            onSubmit={handleEditSubmit}
            className="bg-[#23272f] rounded-2xl shadow-lg p-6 w-full max-w-lg relative"
          >
            <button
              type="button"
              className="absolute top-2 right-2 text-white bg-gray-700 hover:bg-gray-600 rounded-full p-1"
              onClick={() => setEditingPost(null)}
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
            <h2 className="text-xl font-bold text-blue-400 mb-4">Edit Post</h2>
            <textarea
              className="w-full p-3 rounded-lg bg-gray-700 text-white mb-3"
              rows={3}
              placeholder="Edit your post..."
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
            />
            <textarea
              className="w-full p-3 rounded-lg bg-gray-700 text-green-300 font-mono mb-3"
              rows={2}
              placeholder="Edit code snippet (optional)"
              value={editCode}
              onChange={(e) => setEditCode(e.target.value)}
            />
            <div className="mb-3">
              {editPreview && (
                <div className="relative w-fit mx-auto mb-2">
                  <img
                    src={editPreview}
                    alt="preview"
                    className="max-h-56 rounded-lg border border-[#30363d] shadow"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setEditImage(null);
                      setEditPreview(null);
                    }}
                    className="absolute top-2 right-2 bg-black bg-opacity-60 hover:bg-opacity-90 text-white rounded-full p-1 shadow-lg"
                    title="Remove image"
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
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleEditImageChange}
                className="block w-full text-sm text-gray-400"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded"
            >
              Save Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Profile;
