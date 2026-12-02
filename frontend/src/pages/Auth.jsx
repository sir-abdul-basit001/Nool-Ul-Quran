import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import axios from "axios"
import { useUser } from "../App.jsx"

const EyeIcon = ({ off }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-5 w-5"
    aria-hidden="true"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
    {off && <line x1="3" y1="3" x2="21" y2="21" />}
  </svg>
)

export default function Auth({ mode }) {
  const { setUser } = useUser()
  const navigate = useNavigate()

  const reg = mode === "register"

  const verified = new URLSearchParams(window.location.search).get("verified")

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  })

  const [error, setError] = useState("")
  const [success, setSuccess] = useState(
    verified === "1"
      ? "Your email has been verified successfully. You can now log in."
      : "",
  )

  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showResend, setShowResend] = useState(false)

  const updateField = (key) => (event) => {
    setForm((current) => ({
      ...current,
      [key]: event.target.value,
    }))
  }

  const submit = async (event) => {
    event.preventDefault()

    setBusy(true)
    setError("")
    setSuccess("")
    setShowResend(false)

    const email = form.email.trim().toLowerCase()

    try {
      const response = await axios.post(
        reg ? "/auth/register" : "/auth/login",
        reg
          ? {
              name: form.name.trim(),
              username: form.username.trim(),
              email,
              password: form.password,
            }
          : {
              email,
              password: form.password,
            },
      )

      const data = response.data

      if (reg) {
        setSuccess(
          data?.message ||
            "Account created successfully. Please verify your email before logging in.",
        )

        setForm((current) => ({
          ...current,
          password: "",
        }))

        setShowResend(true)
        return
      }

      if (!data?.user) {
        throw new Error("Login response did not contain a user.")
      }

      setUser(data.user)
      navigate("/", { replace: true })
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Request failed. Please try again."

      setError(message)

      if (
        err.response?.status === 403 &&
        err.response?.data?.details?.emailVerified === false
      ) {
        setShowResend(true)
      }
    } finally {
      setBusy(false)
    }
  }

  const resendVerification = async () => {
    const email = form.email.trim().toLowerCase()

    if (!email) {
      setError("Please enter your email address first.")
      return
    }

    setResending(true)
    setError("")
    setSuccess("")

    try {
      const response = await axios.post("/auth/resend-verification", { email })

      setSuccess(
        response.data?.message ||
          "If an unverified account exists with that email, a new verification link has been sent.",
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to resend the verification link. Please try again.",
      )
    } finally {
      setResending(false)
    }
  }

  const inputClass =
    "w-full p-3 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-700/40 transition"

  return (
    <form
      onSubmit={submit}
      className="max-w-sm mx-auto mt-16 space-y-4 bg-cream dark:bg-white/5 p-6 rounded-2xl shadow"
    >
      <h1 className="text-2xl font-semibold text-center">
        {reg ? "Create account" : "Welcome back"}
      </h1>

      {reg && (
        <>
          <input
            className={inputClass}
            type="text"
            placeholder="Full name"
            value={form.name}
            onChange={updateField("name")}
            autoComplete="name"
            maxLength={80}
            required
          />

          <input
            className={inputClass}
            type="text"
            placeholder="Username"
            value={form.username}
            onChange={updateField("username")}
            autoComplete="username"
            maxLength={30}
            required
          />
        </>
      )}

      <input
        className={inputClass}
        type="email"
        placeholder="Email address"
        value={form.email}
        onChange={(event) => {
          updateField("email")(event)
          setShowResend(false)
        }}
        autoComplete="email"
        required
      />

      <div className="relative">
        <input
          className={inputClass}
          style={{ paddingRight: "2.75rem" }}
          type={showPassword ? "text" : "password"}
          placeholder="Password (8+ characters)"
          value={form.password}
          onChange={updateField("password")}
          autoComplete={reg ? "new-password" : "current-password"}
          minLength={8}
          required
        />

        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
        >
          <EyeIcon off={showPassword} />
        </button>
      </div>

      {success && (
        <div
          role="status"
          className="rounded-lg bg-emerald-50 dark:bg-emerald-900/20 p-3 text-sm text-emerald-800 dark:text-emerald-300"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {showResend && (
        <button
          type="button"
          onClick={resendVerification}
          disabled={resending || !form.email.trim()}
          className="w-full text-sm underline text-emerald-800 dark:text-emerald-300 disabled:opacity-50"
        >
          {resending
            ? "Sending verification email..."
            : "Resend verification email"}
        </button>
      )}

      <button
        type="submit"
        disabled={busy || resending}
        className="w-full p-3 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-medium disabled:opacity-50 transition"
      >
        {busy ? "Please wait..." : reg ? "Create account" : "Login"}
      </button>

      {!reg && (
        <p className="text-sm text-center">
          <Link
            to="/forgot"
            className="text-emerald-800 dark:text-emerald-300 hover:underline"
          >
            Forgot password?
          </Link>
        </p>
      )}

      <p className="text-sm text-center">
        {reg ? (
          <Link
            to="/login"
            className="text-emerald-800 dark:text-emerald-300 hover:underline"
          >
            Already have an account? Login
          </Link>
        ) : (
          <Link
            to="/register"
            className="text-emerald-800 dark:text-emerald-300 hover:underline"
          >
            New here? Create an account
          </Link>
        )}
      </p>
    </form>
  )
}
