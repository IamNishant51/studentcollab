import React, { useState } from "react";
import Skeleton from "../Skeleton";

const UserSearch = ({ onUserSelect, token }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    const res = await fetch(
      `/api/users/search?q=${encodeURIComponent(query)}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    const data = await res.json();
    setResults(data.users || []);
    setLoading(false);
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-[#23272f] border border-[#30363d] rounded-2xl shadow-xl p-8 mb-8">
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          className="flex-1 px-4 py-3 rounded-xl bg-[#181c24] text-white border border-[#23272f] focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg placeholder-gray-400 transition"
          placeholder="Search users by username..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="submit"
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold rounded-xl shadow-md transition-all disabled:opacity-60 flex items-center gap-2"
          disabled={loading || !query.trim()}
        >
          {loading ? (
            <svg
              className="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8z"
              ></path>
            </svg>
          ) : (
            "Search"
          )}
        </button>
      </form>
      <ul className="divide-y divide-[#30363d]">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <li key={i} className="py-4 flex items-center gap-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <Skeleton className="h-5 w-32 rounded" />
              </li>
            ))
          : results.length > 0
          ? results.map((user) => (
              <li
                key={user._id}
                className="py-4 flex items-center justify-between hover:bg-[#181c24] rounded-xl transition"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={user.profilePic || "/default-avatar.svg"}
                    alt="avatar"
                    className="w-10 h-10 rounded-full object-cover border border-blue-600 shadow"
                  />
                  <span className="text-white font-semibold text-lg">
                    {user.username}
                  </span>
                </div>
                <button
                  className="ml-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow border border-blue-700 transition"
                  onClick={() => onUserSelect(user)}
                >
                  View
                </button>
              </li>
            ))
          : searched && (
              <li className="py-6 text-center text-gray-400 text-lg">
                No users found.
              </li>
            )}
      </ul>
    </div>
  );
};

export default UserSearch;
