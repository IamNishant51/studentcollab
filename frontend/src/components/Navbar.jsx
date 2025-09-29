import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-gray-800 text-white px-4 py-3 flex items-center justify-between shadow">
      <div className="flex items-center space-x-4">
        <Link to="/" className="font-bold text-xl text-blue-400">
          StudentCollab
        </Link>
        <Link to="/" className="hover:text-blue-300">
          Home
        </Link>
        <Link to="/chat" className="hover:text-blue-300">
          Messages
        </Link>
        <Link to="/room/new" className="hover:text-blue-300">
          Create Room
        </Link>
        <Link to="/profile" className="hover:text-blue-300">
          Profile
        </Link>
      </div>
      {user && (
        <button
          onClick={handleLogout}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-1 rounded text-white font-bold"
        >
          Logout
        </button>
      )}
    </nav>
  );
};

export default Navbar;
