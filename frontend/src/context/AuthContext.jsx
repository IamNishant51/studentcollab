import React, { createContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import axios from "axios";

export const AuthContext = createContext({
  user: null,
  token: null,
  login: () => {},
  logout: () => {},
  loading: false,
  setUser: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async (userId) => {
      try {
        setLoading(true);
        console.log(
          "[AuthContext] Fetching user profile for userId:",
          userId,
          "with token:",
          token
        );
        const res = await axios.get(`/api/auth/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(
          "[AuthContext] User profile fetch response:",
          res.status,
          res.data
        );
        setUser({
          ...res.data,
          userId: res.data._id,
          username: res.data.username || res.data.name || "",
          token,
        });
      } catch (err) {
        if (err.response) {
          console.error(
            "[AuthContext] Failed to fetch user profile:",
            err.response.status,
            err.response.data
          );
        } else {
          console.error("[AuthContext] Failed to fetch user profile:", err);
        }
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      try {
        const decoded = jwtDecode(token);
        console.log("[AuthContext] Decoded token:", decoded);
        if (decoded.userId) {
          fetchProfile(decoded.userId);
        } else {
          setUser({ ...decoded, token });
          setLoading(false);
        }
      } catch (err) {
        console.error("[AuthContext] Failed to decode token:", err);
        setUser(null);
        setLoading(false);
      }
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const login = (token) => {
    localStorage.setItem("token", token);
    setToken(token);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, loading, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};
