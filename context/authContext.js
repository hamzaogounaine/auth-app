"use client";
import { refreshAccessToken, useApi } from "@/config/useApi";
import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(null);
  const [logged, setLogged] = useState(false);

  const login = (token) => {
    setAccessToken(token);
    setLogged(true);
  };

  const logout = () => {
    setLogged(false);
    setAccessToken(null);
  };
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await refreshAccessToken();
        if (res) {
          login(res); // this already sets logged=true
        } else {
          logout();
        }
      } catch (err) {
        logout();
      }
    };
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ accessToken, login, logged, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
