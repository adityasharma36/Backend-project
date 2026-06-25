import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import API from "../api/api"
import { useAuth } from "../context/AuthContext"
import { useTheme } from "../context/ThemeContext"

export default function Register() {

  const navigate = useNavigate()
  const { login } = useAuth()
  const { isDark, toggleTheme } = useTheme()

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  })

  const [error, setError] = useState("")

  const submit = async (e) => {

    e.preventDefault()

    try {

      const res = await API.post("/auth/register", {
        email: form.email,
        password: form.password,
        fullName: {
          firstName: form.firstName,
          lastName: form.lastName
        }
      })

      login(res.data.user)

      navigate("/")

    } catch (err) {

      setError(err.response?.data?.message || "Registration failed")

    }

  }

  return (

    <div className="relative flex items-center justify-center min-h-screen px-4 bg-(--app-bg) text-(--app-text)">

      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 px-3 py-1.5 rounded border border-(--app-border) bg-(--app-surface)"
      >
        {isDark ? "Light" : "Dark"}
      </button>

      <form
        onSubmit={submit}
        className="bg-(--app-surface) p-8 rounded-lg w-full max-w-md border border-(--app-border)"
      >

        <h2 className="text-xl font-semibold mb-6">Register</h2>

        {error && (
          <p className="text-red-400 mb-3">{error}</p>
        )}

        <input
          autoComplete="given-name"
          className="w-full mb-3 p-3 bg-(--app-surface-soft) rounded-lg border border-(--app-border) focus:ring-2 focus:ring-indigo-400/60 focus:border-indigo-400 outline-none"
          placeholder="First Name"
          onChange={(e) => setForm({ ...form, firstName: e.target.value })}
        />

        <input
          autoComplete="family-name"
          className="w-full mb-3 p-3 bg-(--app-surface-soft) rounded-lg border border-(--app-border) focus:ring-2 focus:ring-indigo-400/60 focus:border-indigo-400 outline-none"
          placeholder="Last Name"
          onChange={(e) => setForm({ ...form, lastName: e.target.value })}
        />

        <input
          type="email"
          autoComplete="email"
          className="w-full mb-3 p-3 bg-(--app-surface-soft) rounded-lg border border-(--app-border) focus:ring-2 focus:ring-indigo-400/60 focus:border-indigo-400 outline-none"
          placeholder="Email"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          type="password"
          autoComplete="new-password"
          className="w-full mb-4 p-3 bg-(--app-surface-soft) rounded-lg border border-(--app-border) focus:ring-2 focus:ring-indigo-400/60 focus:border-indigo-400 outline-none"
          placeholder="Password"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <button className="w-full bg-indigo-600 hover:bg-indigo-500 transition py-3 rounded-lg font-medium text-white">
          Register
        </button>

        <p className="mt-4 text-sm">
          Already account?
          <Link to="/login" className="text-indigo-400 ml-1">
            Login
          </Link>
        </p>

      </form>

    </div>

  )
}