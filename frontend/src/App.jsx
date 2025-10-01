import Users from "./pages/Users";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import Login from "./pages/Auth/Login";
import Signup from "./pages/Auth/Signup";
import Feed from "./pages/Feed";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import Room from "./pages/Room";
import OAuthCallback from "./pages/OAuthCallback";
import { connectSocket, getSocket } from "./lib/socket";
import InviteToast from "./components/InviteToast";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext);
  if (loading) return null; // or a spinner
  return user ? children : <Navigate to="/login" />;
};

const queryClient = new QueryClient();

function AppLayout() {
  const { token } = React.useContext(AuthContext);
  const [invite, setInvite] = React.useState(null); // { roomId, from }
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!token) return;
    const socket = connectSocket(token);
    const onInvite = (payload) => setInvite(payload);
    socket.on("room_invite", onInvite);
    return () => {
      socket.off("room_invite", onInvite);
    };
  }, [token]);

  const acceptInvite = async () => {
    if (!invite) return;
    try {
      await axios.post(
        `/api/rooms/${invite.roomId}/join`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const socket = getSocket();
      if (invite.from?._id)
        socket.emit("room_invite_response", {
          roomId: invite.roomId,
          notifyUserId: invite.from._id,
          accepted: true,
        });
      setInvite(null);
      navigate(`/room/${invite.roomId}`);
    } catch {
      setInvite(null);
    }
  };

  const declineInvite = () => {
    if (!invite) return;
    const socket = getSocket();
    if (invite.from?._id)
      socket.emit("room_invite_response", {
        roomId: invite.roomId,
        notifyUserId: invite.from._id,
        accepted: false,
      });
    setInvite(null);
  };

  return (
    <>
      <InviteToast
        invite={invite}
        onAccept={acceptInvite}
        onDecline={declineInvite}
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/oauth-callback" element={<OAuthCallback />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Feed />
            </PrivateRoute>
          }
        />
        <Route
          path="/users"
          element={
            <PrivateRoute>
              <Users />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <PrivateRoute>
              <Chat />
            </PrivateRoute>
          }
        />
        <Route
          path="/room/:id"
          element={
            <PrivateRoute>
              <Room />
            </PrivateRoute>
          }
        />
        <Route
          path="*"
          element={
            <div className="text-center text-white mt-20">
              404 | Page Not Found
            </div>
          }
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <AppLayout />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
