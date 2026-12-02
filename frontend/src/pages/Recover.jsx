import { useState } from "react"
import { Link, useParams, useNavigate } from "react-router-dom"
import axios from "axios"
const inp =
  "w-full p-3 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30"

export default function Forgot() {
  const [email, setEmail] = useState("")
  const [done, setDone] = useState(false)
  const [err, setErr] = useState("")
  const go = async (e) => {
    e.preventDefault()
    try {
      await axios.post("/auth/forgot", { email })
      setDone(true)
    } catch (x) {
      setErr(x.response?.data?.message || "Failed")
    }
  }
  return (
    <form
      onSubmit={go}
      className="max-w-sm mx-auto mt-16 space-y-3 bg-cream dark:bg-white/5 p-6 rounded-2xl"
    >
      <h1 className="text-xl font-semibold">Reset password</h1>
      {done ? (
        <p>If that email exists, a reset link was sent.</p>
      ) : (
        <>
          <input
            className={inp}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {err && <p className="text-red-600 text-sm">{err}</p>}
          <button className="w-full p-3 rounded-lg bg-emerald-800 text-white">
            Send link
          </button>
        </>
      )}
      <Link to="/login" className="block text-sm text-center">
        Back to login
      </Link>
    </form>
  )
}
export function Reset() {
  const { token } = useParams()
  const nav = useNavigate()
  const [password, setPassword] = useState("")
  const [err, setErr] = useState("")
  const go = async (e) => {
    e.preventDefault()
    try {
      await axios.post("/auth/reset", { token, password })
      nav("/login")
    } catch (x) {
      setErr(x.response?.data?.message || "Failed")
    }
  }
  return (
    <form
      onSubmit={go}
      className="max-w-sm mx-auto mt-16 space-y-3 bg-cream dark:bg-white/5 p-6 rounded-2xl"
    >
      <h1 className="text-xl font-semibold">Choose a new password</h1>
      <input
        className={inp}
        type="password"
        minLength={8}
        placeholder="New password (8+ characters)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {err && <p className="text-red-600 text-sm">{err}</p>}
      <button className="w-full p-3 rounded-lg bg-emerald-800 text-white">
        Save password
      </button>
    </form>
  )
}
