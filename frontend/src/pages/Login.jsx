import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import API from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Login() {

  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {

    e.preventDefault();

    try {

      const res = await API.post("/auth/login", {
        email,
        password
      });

      login(res.data.user);

      navigate("/");

    } catch (err) {

      setError(err.response?.data?.message || "Login failed");

    }
  };

  return (

    <div className="relative flex items-center justify-center h-screen bg-(--app-bg) text-(--app-text)">

      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 px-3 py-1.5 rounded border border-(--app-border) bg-(--app-surface)"
      >
        {isDark ? "Light" : "Dark"}
      </button>

      <form
        onSubmit={submit}
        className="bg-(--app-surface) p-8 rounded-lg w-96 border border-(--app-border)"
      >

        <h2 className="text-xl mb-4">Login</h2>

        {error && (
          <p className="text-red-400 mb-3">
            {error}
          </p>
        )}

        <input
          className="w-full mb-3 p-2 bg-(--app-surface-soft) border border-(--app-border) rounded"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="w-full mb-4 p-2 bg-(--app-surface-soft) border border-(--app-border) rounded"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="w-full bg-indigo-600 py-2 text-white rounded"
        >
          Login
        </button>

        <p className="mt-4 text-sm text-slate-300">
          Don&apos;t have an account?
          <Link to="/register" className="text-indigo-400 ml-1">
            Register
          </Link>
        </p>

      </form>

    </div>
  );
}