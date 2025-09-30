import React, { useContext, useState, useRef } from "react";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const { user, token, loading, setUser } = useContext(AuthContext);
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
  const [message, setMessage] = useState("");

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
      setMessage("Profile picture updated!");
    } catch (err) {
      setMessage("Image upload failed");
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
      setMessage("Profile updated!");
      setEdit(false);
      // Update AuthContext user so changes persist
      setUser((prev) => ({
        ...prev,
        ...res.data,
        userId: res.data._id,
        username: res.data.username || res.data.name || "",
      }));
    } catch (err) {
      setMessage("Update failed");
    }
  };

  if (!user) return <div className="text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center pt-12">
      <div className="bg-gray-800 rounded-xl shadow p-8 w-full max-w-lg">
        <div className="flex flex-col items-center mb-6">
          <img
            src={form.profilePic || "/default-avatar.png"}
            alt="avatar"
            className="w-24 h-24 rounded-full mb-2 object-cover border-2 border-blue-600"
          />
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
          <h2 className="text-2xl font-bold mb-1">{form.username}</h2>
          <div className="text-gray-400 mb-2">{user.email}</div>
        </div>
        {/* Followers/Following counts */}
        <div className="flex gap-6 mt-2 text-sm justify-center">
          <button
            className="text-blue-400 hover:underline focus:outline-none"
            onClick={() => setShowFollowers(true)}
          >
            Followers: {user.followers?.length || 0}
          </button>
          <button
            className="text-blue-400 hover:underline focus:outline-none"
            onClick={() => setShowFollowing(true)}
          >
            Following: {user.following?.length || 0}
          </button>
        </div>
        {/* Followers Modal */}
        {showFollowers && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
            <div className="bg-gray-800 rounded-lg shadow-lg p-6 w-full max-w-xs relative">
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
                  user.followers.map((f, i) => (
                    <li key={f._id || f} className="py-2 text-white font-mono">
                      {f.username || f}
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
            <div className="bg-gray-800 rounded-lg shadow-lg p-6 w-full max-w-xs relative">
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
                  user.following.map((f, i) => (
                    <li key={f._id || f} className="py-2 text-white font-mono">
                      {f.username || f}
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
        {edit ? (
          <form onSubmit={handleSave} className="space-y-4">
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-700 text-white"
              placeholder="Username"
            />
            {/* Profile pic URL input removed, now handled by upload */}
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
            <div className="mb-2">{form.bio}</div>
            <div className="flex flex-wrap gap-2 mb-4">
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
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded"
            >
              Edit Profile
            </button>
          </>
        )}
        {message && <div className="mt-4 text-green-400">{message}</div>}
      </div>
    </div>
  );
};

export default Profile;
