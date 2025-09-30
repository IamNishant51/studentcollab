import React from "react";
import { Link } from "react-router-dom";

const Sidebar = () => (
  <aside className="hidden md:flex flex-col w-56 bg-gray-900 text-white h-screen p-4 space-y-4 fixed left-0 top-0">
    <Link to="/" className="font-bold text-lg text-blue-400 mb-4">
      StudentCollab
    </Link>
    <Link to="/" className="hover:text-blue-300">
      Feed
    </Link>
    <Link to="/chat" className="hover:text-blue-300">
      Messages
    </Link>
    <Link to="/room/new" className="hover:text-blue-300">
      Collab Rooms
    </Link>
    <Link to="/users" className="hover:text-blue-300">
      Users
    </Link>
    <Link to="/profile" className="hover:text-blue-300">
      Profile
    </Link>
  </aside>
);

export default Sidebar;
