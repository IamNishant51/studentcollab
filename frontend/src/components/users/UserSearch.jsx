import React, { useState } from "react";

const UserSearch = ({ onUserSelect, token }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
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
    <div className="bg-[#161b22] p-4 rounded shadow-lg w-full max-w-md mx-auto">
      <form onSubmit={handleSearch} className="flex mb-2">
        <input
          className="flex-1 px-3 py-2 rounded-l bg-[#0d1117] text-white border border-[#21262d] focus:outline-none"
          placeholder="Search users..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          type="submit"
          className="px-4 py-2 bg-[#238636] hover:bg-[#2ea043] text-white rounded-r font-bold border border-[#21262d]"
          disabled={loading}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>
      <ul className="divide-y divide-[#21262d]">
        {results.map((user) => (
          <li key={user._id} className="py-2 flex items-center justify-between">
            <span className="text-white font-mono">{user.username}</span>
            <button
              className="ml-2 px-3 py-1 bg-[#21262d] hover:bg-[#30363d] text-[#58a6ff] rounded text-xs font-bold border border-[#30363d]"
              onClick={() => onUserSelect(user)}
            >
              View
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserSearch;
