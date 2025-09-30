import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import UserSearch from "./users/UserSearch";

const Navbar = () => {
  const { user, logout, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);

  // Handler to view user from modal search
  const handleUserSearchSelect = (user) => {
    setShowSearch(false);
    if (user && user._id) {
      navigate("/users", { state: { selectedUser: user } });
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <nav className="bg-gray-800 text-white px-4 py-3 flex items-center justify-between shadow">
        <div className="flex items-center space-x-4">
          <Link to="/" className="font-bold text-xl text-blue-400">
            StudentCollab
          </Link>
          <Link to="/" className="hover:text-blue-300">
            Home
          </Link>
          <Link to="/feed" className="hover:text-blue-300">
            Feed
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
          {/* Search Icon */}
          <button
            className="ml-2 p-2 hover:bg-gray-700 rounded-full"
            title="Search Users"
            onClick={() => setShowSearch(true)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
              />
            </svg>
          </button>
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
      {/* Modal for User Search */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="relative w-full max-w-lg mx-auto">
            <button
              className="absolute top-2 right-2 text-white bg-gray-700 hover:bg-gray-600 rounded-full p-2 z-10"
              onClick={() => setShowSearch(false)}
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
            <div className="bg-[#161b22] rounded-lg shadow-lg p-6">
              <UserSearch onUserSelect={handleUserSearchSelect} token={token} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
