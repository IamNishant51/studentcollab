import React from "react";
import { Link } from "react-router-dom";

const Sidebar = () => (
  <aside className="hidden md:flex flex-col w-60 bg-[#181c24] text-white h-screen p-6 space-y-4 fixed left-0 top-0 border-r border-[#23272f] shadow-lg z-30">
    <Link
      to="/"
      className="font-extrabold text-xl text-blue-400 mb-8 tracking-tight hover:text-blue-300 transition"
    >
      <span className="inline-block align-middle mr-2">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M7 7h.01M7 17h.01M17 7h.01M17 17h.01" />
        </svg>
      </span>
      StudentCollab
    </Link>
    <Link to="/" className="hover:text-blue-400 font-medium transition">
      Feed
    </Link>
    <Link to="/chat" className="hover:text-blue-400 font-medium transition">
      Messages
    </Link>
    <Link to="/room/new" className="hover:text-blue-400 font-medium transition">
      Collab Rooms
    </Link>
    <Link to="/users" className="hover:text-blue-400 font-medium transition">
      Users
    </Link>
    <Link to="/profile" className="hover:text-blue-400 font-medium transition">
      Profile
    </Link>
  </aside>
);

export default Sidebar;
