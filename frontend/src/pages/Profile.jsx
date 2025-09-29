import React, { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

const Profile = () => {
  const { user, token } = useContext(AuthContext);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({
    username: user?.username || "",
    bio: user?.bio || "",
    skills: user?.skills?.join(", ") || "",
    profilePic: user?.profilePic || "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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
            className="w-24 h-24 rounded-full mb-2 object-cover"
          />
          <h2 className="text-2xl font-bold mb-1">{form.username}</h2>
          <div className="text-gray-400 mb-2">{user.email}</div>
        </div>
        {edit ? (
          <form onSubmit={handleSave} className="space-y-4">
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-700 text-white"
              placeholder="Username"
            />
            <input
              name="profilePic"
              value={form.profilePic}
              onChange={handleChange}
              className="w-full p-2 rounded bg-gray-700 text-white"
              placeholder="Profile Pic URL"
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
            <div className="mb-2">{form.bio}</div>
            <div className="flex flex-wrap gap-2 mb-4">
              {form.skills.split(",").map((skill) => (
                <span
                  key={skill}
                  className="bg-blue-700 px-3 py-1 rounded-full text-xs cursor-pointer hover:bg-blue-500"
                  onClick={() => alert("Search for " + skill)}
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
