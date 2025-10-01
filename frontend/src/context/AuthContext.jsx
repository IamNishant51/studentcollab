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
        const res = await axios.get(`/api/auth/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser({
          ...res.data,
          userId: res.data._id,
          username: res.data.username || res.data.name || "",
          token,
        });
      } catch {
        // silently ignore errors, set user null
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.userId) {
          fetchProfile(decoded.userId);
        } else {
          setUser({ ...decoded, token });
          setLoading(false);
        }
      } catch {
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
