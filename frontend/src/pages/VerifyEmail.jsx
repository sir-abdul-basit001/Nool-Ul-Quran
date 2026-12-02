import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import axios from "axios"

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")

  const [status, setStatus] = useState("loading")
  const [message, setMessage] = useState("Verifying your email address...")

  useEffect(() => {
    let active = true

    const verify = async () => {
      if (!token) {
        if (active) {
          setStatus("error")
          setMessage("Verification token is missing.")
        }
        return
      }

      try {
        const response = await axios.post("/auth/verify-email", {
          token,
        })

        if (active) {
          setStatus("success")
          setMessage(
            response.data?.message ||
              "Email verified successfully. You can now log in.",
          )
        }
      } catch (error) {
        if (active) {
          setStatus("error")
          setMessage(
            error.response?.data?.message ||
              "This verification link is invalid or has expired.",
          )
        }
      }
    }

    verify()

    return () => {
      active = false
    }
  }, [token])

  return (
    <div className="max-w-md mx-auto mt-20 p-8 rounded-2xl bg-white dark:bg-white/5 shadow text-center">
      <h1 className="text-2xl font-semibold mb-4">Email Verification</h1>

      {status === "loading" && <div className="loading-spinner mx-auto mb-4" />}

      {status === "success" && (
        <p className="text-emerald-700 dark:text-emerald-400 mb-5">{message}</p>
      )}

      {status === "error" && <p className="text-red-600 mb-5">{message}</p>}

      {status === "loading" && <p className="text-sm opacity-70">{message}</p>}

      {status !== "loading" && (
        <Link
          to="/login"
          className="inline-block px-5 py-3 rounded-lg bg-emerald-800 text-white"
        >
          Go to Login
        </Link>
      )}
    </div>
  )
}
