import React, { useState, useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";
import UserSearch from "../components/users/UserSearch";
import UserProfile from "../components/users/UserProfile";
import UserMessages from "../components/users/UserMessages";
import { AuthContext } from "../context/AuthContext";

const Users = () => {
  const { user: currentUser, token } = useContext(AuthContext);
  const location = useLocation();
  const [selectedUser, setSelectedUser] = useState(null);
  const [showMessages, setShowMessages] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [profile, setProfile] = useState(null);

  // Auto-select user if passed from Navbar search
  useEffect(() => {
    if (location.state && location.state.selectedUser) {
      handleUserSelect(location.state.selectedUser);
    }
    // eslint-disable-next-line
  }, [location.state]);

  const handleUserSelect = async (user) => {
    setSelectedUser(user);
    setShowMessages(false);
    // Fetch user profile and follow status
    if (!user?._id || !token) return;
    const res = await fetch(`/api/users/${user._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setProfile(data);
    // Fetch follow status
    const followRes = await fetch(`/api/users/${user._id}/follow-status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const followData = await followRes.json();
    setIsFollowing(!!followData.isFollowing);
  };

  const handleFollow = async () => {
    if (!selectedUser?._id || !token) return;
    const url = `/api/users/${selectedUser._id}/${
      isFollowing ? "unfollow" : "follow"
    }`;
    await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    setIsFollowing((prev) => !prev);
  };

  const handleMessage = () => {
    setShowMessages(true);
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-white flex flex-col items-center pt-8">
      <h1 className="text-3xl font-bold mb-6 text-[#58a6ff]">
        Find & Connect with Users
      </h1>
      <UserSearch onUserSelect={handleUserSelect} token={token} />
      <UserProfile
        user={profile || selectedUser}
        onFollow={handleFollow}
        onMessage={handleMessage}
        isFollowing={isFollowing}
        isSelf={
          selectedUser && currentUser && selectedUser._id === currentUser._id
        }
      />
      {showMessages && selectedUser && (
        <UserMessages
          user={selectedUser}
          currentUser={currentUser}
          onClose={() => setShowMessages(false)}
        />
      )}
    </div>
  );
};

export default Users;
