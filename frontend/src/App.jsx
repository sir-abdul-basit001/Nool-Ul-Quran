import { createContext, useContext, useEffect, useRef, useState } from "react"

import { Routes, Route, Navigate, NavLink } from "react-router-dom"

import axios from "axios"
import { motion, MotionConfig } from "framer-motion"
import { LogOut } from "lucide-react"
import VerifyEmail from "./pages/VerifyEmail.jsx"
import Auth from "./pages/Auth.jsx"
import Forgot, { Reset } from "./pages/Recover.jsx"
import Landing from "./pages/Landing.jsx"
import Dashboard from "./pages/Dashboard.jsx"
import Surahs from "./pages/Surahs.jsx"
import Juz from "./pages/Juz.jsx"
import Reader from "./pages/Reader.jsx"
import Search from "./pages/Search.jsx"
import Recitations from "./pages/Recitations.jsx"
import Practice from "./pages/Practice.jsx"
import Learn from "./pages/Learn.jsx"
import Saved from "./pages/Saved.jsx"
import HistoryPage from "./pages/HistoryPage.jsx"
import Settings from "./pages/Settings.jsx"
import Admin from "./pages/Admin.jsx"

export const UserCtx = createContext(null)

export const useUser = () => useContext(UserCtx)

function ProtectedRoute({ children }) {
  const { user } = useUser()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

function AdminRoute({ children }) {
  const { user } = useUser()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />
  }

  return children
}

export default function App() {
  const [user, setUser] = useState(undefined)
  const [news, setNews] = useState([])
  const [loggingOut, setLoggingOut] = useState(false)

  const fired = useRef("")

  // Initialize authentication session.
  useEffect(() => {
    let active = true

    const initializeAuth = async () => {
      try {
        const response = await axios.get("/auth/me")

        if (!active) return

        const authenticatedUser = response.data?.user ?? response.data ?? null

        setUser(authenticatedUser)
      } catch {
        if (active) {
          setUser(null)
        }
      }
    }

    initializeAuth()

    return () => {
      active = false
    }
  }, [])

  // Apply saved theme.
  useEffect(() => {
    const isDark = user?.settings?.theme === "dark"

    document.documentElement.classList.toggle("dark", isDark)
  }, [user?.settings?.theme])

  // Load announcements.
  useEffect(() => {
    let active = true

    if (!user) {
      setNews([])
      return
    }

    const loadAnnouncements = async () => {
      try {
        const response = await axios.get("/announcements")

        if (!active) return

        const announcements = Array.isArray(response.data)
          ? response.data
          : (response.data?.announcements ?? [])

        setNews(announcements)
      } catch {
        if (active) {
          setNews([])
        }
      }
    }

    loadAnnouncements()

    return () => {
      active = false
    }
  }, [user?._id])

  // Daily reading reminder.
  useEffect(() => {
    const settings = user?.settings

    if (!user || !settings?.reminderEnabled || !settings?.reminderTime) {
      return
    }

    const checkReminder = () => {
      if (!("Notification" in window)) return

      if (Notification.permission !== "granted") return

      const now = new Date()

      const currentTime = now.toTimeString().slice(0, 5)

      const reminderKey = now.toDateString() + currentTime

      if (
        currentTime === settings.reminderTime &&
        fired.current !== reminderKey
      ) {
        fired.current = reminderKey

        new Notification("Noor ul Quran", {
          body: "Time for your daily Quran reading.",
          icon: "/favicon.ico",
        })
      }
    }

    checkReminder()

    const interval = window.setInterval(checkReminder, 20000)

    return () => {
      window.clearInterval(interval)
    }
  }, [user?._id, user?.settings?.reminderEnabled, user?.settings?.reminderTime])

  const logout = async () => {
    if (loggingOut) return

    setLoggingOut(true)

    try {
      await axios.post("/auth/logout")
    } catch (error) {
      console.error("Logout request failed:", error)
    } finally {
      setUser(null)
      setNews([])
      setLoggingOut(false)
    }
  }
  const resendVerification = async (email) => {
    try {
      await axios.post("/auth/resend-verification", { email })

      window.alert(
        "If an unverified account exists, a verification link has been sent.",
      )
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "Unable to send verification email. Please try again.",
      )
    }
  }

  const nav = [
    ["/", "Home"],
    ["/surahs", "Surahs"],
    ["/juz", "Juz"],
    ["/search", "Search"],
    ["/recitations", "Recitations"],
    ["/practice", "Practice"],
    ["/learn", "Tajweed"],
    ["/favourites", "Favourites"],
    ["/bookmarks", "Bookmarks"],
    ["/history", "History"],
    ["/settings", "Settings"],
  ]

  if (user?.role === "admin") {
    nav.push(["/admin", "Admin"])
  }

  const navClass = ({ isActive }) =>
    [
      "px-3 py-2 rounded-lg text-sm transition-colors",
      isActive ? "bg-gold text-charcoal font-semibold" : "hover:bg-white/10",
    ].join(" ")

  // Wait until the session check finishes.
  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory dark:bg-charcoal">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4" />
          <p className="text-emerald-900 dark:text-cream">
            Loading Noor ul Quran...
          </p>
        </div>
      </div>
    )
  }

  return (
    <UserCtx.Provider value={{ user, setUser }}>
      <MotionConfig
        reducedMotion={user?.settings?.reduceMotion ? "always" : "user"}
      >
        <div className="min-h-screen bg-ivory dark:bg-charcoal text-emerald-900 dark:text-cream">
          {user && (
            <nav className="bg-emerald-900 text-ivory px-4 py-3 flex flex-wrap items-center gap-1">
              <NavLink to="/" className="font-semibold text-gold mr-3">
                Noor ul Quran
              </NavLink>

              {nav.map(([to, label]) => (
                <NavLink key={to} to={to} end={to === "/"} className={navClass}>
                  {label}
                </NavLink>
              ))}

              {user.avatar && (
                <img
                  src={user.avatar}
                  alt="Your profile"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover ml-auto"
                />
              )}

              <button
                type="button"
                onClick={logout}
                disabled={loggingOut}
                className={[
                  "px-3 py-2 rounded-lg text-sm hover:bg-white/10",
                  "flex items-center gap-2 disabled:opacity-50",
                  user.avatar ? "" : "ml-auto",
                ].join(" ")}
              >
                <LogOut size={16} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </nav>
          )}

          {user && !user.emailVerified && (
            <div className="bg-gold/30 text-sm p-3 text-center">
              Please verify your email address.
              <button
                type="button"
                className="underline ml-2 font-semibold"
                onClick={resendVerification}
              >
                Resend verification email
              </button>
            </div>
          )}

          {news.map((announcement) => (
            <div
              key={announcement._id}
              className="bg-emerald-800 text-ivory text-sm p-3 text-center"
            >
              <strong>{announcement.title}</strong> {announcement.body}
            </div>
          ))}

          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="max-w-4xl mx-auto p-4"
          >
            <Routes>
              <Route
                path="/login"
                element={
                  user ? <Navigate to="/" replace /> : <Auth mode="login" />
                }
              />
              <Route path="/verify-email" element={<VerifyEmail />} />

              <Route
                path="/register"
                element={
                  user ? <Navigate to="/" replace /> : <Auth mode="register" />
                }
              />

              <Route path="/forgot" element={<Forgot />} />

              <Route path="/reset/:token" element={<Reset />} />

              <Route path="/" element={user ? <Dashboard /> : <Landing />} />

              <Route
                path="/surahs"
                element={
                  <ProtectedRoute>
                    <Surahs />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/surah/:id"
                element={
                  <ProtectedRoute>
                    <Reader />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/juz"
                element={
                  <ProtectedRoute>
                    <Juz />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/search"
                element={
                  <ProtectedRoute>
                    <Search />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/recitations"
                element={
                  <ProtectedRoute>
                    <Recitations />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/practice"
                element={
                  <ProtectedRoute>
                    <Practice />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/learn"
                element={
                  <ProtectedRoute>
                    <Learn />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/favourites"
                element={
                  <ProtectedRoute>
                    <Saved type="favourite" />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/bookmarks"
                element={
                  <ProtectedRoute>
                    <Saved type="bookmark" />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <HistoryPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <Admin />
                  </AdminRoute>
                }
              />

              <Route
                path="*"
                element={
                  <div className="p-10 text-center">
                    <h1 className="text-2xl font-bold mb-2">404</h1>
                    <p>Page not found.</p>
                  </div>
                }
              />
            </Routes>
          </motion.main>
        </div>
      </MotionConfig>
    </UserCtx.Provider>
  )
}
