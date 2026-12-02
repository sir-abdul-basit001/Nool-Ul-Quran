import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import axios from "axios"
import { useUser } from "../App.jsx"

export default function Admin() {
  const { user } = useUser()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [q, setQ] = useState("")
  const [anns, setAnns] = useState([])
  const [a, setA] = useState({ title: "", body: "" })
  const [err, setErr] = useState("")
  const load = () => {
    axios.get("/admin/stats").then((r) => setStats(r.data))
    axios.get("/admin/users", { params: { q } }).then((r) => setUsers(r.data))
    axios.get("/admin/announcements").then((r) => setAnns(r.data))
  }
  useEffect(() => {
    if (user.role === "admin") load()
  }, [])
  if (user.role !== "admin") return <Navigate to="/" />
  const act = (fn) => async () => {
    try {
      setErr("")
      await fn()
      load()
    } catch (e) {
      setErr(e.response?.data?.message || "Failed")
    }
  }
  const inp =
    "p-2 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30"
  return (
    <div className="space-y-6">
      {err && <p className="text-red-600">{err}</p>}
      {stats && (
        <section>
          <h2 className="font-semibold text-lg mb-2">Platform usage</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
            {[
              ["Users", stats.users],
              ["Active 7d", stats.activeThisWeek],
              ["Saved items", stats.items],
              ["Verses viewed", stats.history],
              ["Recordings", stats.recordings],
            ].map(([t, n]) => (
              <div key={t} className="p-3 rounded-xl bg-cream dark:bg-white/5">
                <div className="text-xl font-semibold">{n}</div>
                <div className="text-xs opacity-70">{t}</div>
              </div>
            ))}
          </div>
          <p className="text-xs mt-2 opacity-70">
            Recent signups:{" "}
            {stats.recent
              .map(
                (r) =>
                  `${r.username} (${new Date(r.createdAt).toLocaleDateString()})`,
              )
              .join(", ")}
          </p>
        </section>
      )}
      <section>
        <h2 className="font-semibold text-lg mb-2">Users</h2>
        <div className="flex gap-2 mb-2">
          <input
            className={inp + " flex-1"}
            placeholder="Search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button
            onClick={load}
            className="px-3 rounded-lg bg-emerald-800 text-white"
          >
            Search
          </button>
        </div>
        {users.map((u) => (
          <div
            key={u.id}
            className="flex flex-wrap items-center gap-2 p-2 rounded-lg bg-cream dark:bg-white/5 text-sm"
          >
            <span className="flex-1 min-w-40">
              {u.username} · {u.email} · {u.role}
              {u.disabled && " · disabled"}
            </span>
            <button
              className="underline"
              onClick={act(() =>
                axios.patch("/admin/users/" + u.id, {
                  role: u.role === "admin" ? "user" : "admin",
                }),
              )}
            >
              {u.role === "admin" ? "Make user" : "Make admin"}
            </button>
            <button
              className="underline"
              onClick={act(() =>
                axios.patch("/admin/users/" + u.id, { disabled: !u.disabled }),
              )}
            >
              {u.disabled ? "Enable" : "Disable"}
            </button>
            <button
              className="underline text-red-600"
              onClick={() =>
                confirm("Delete this user and all data?") &&
                act(() => axios.delete("/admin/users/" + u.id))()
              }
            >
              Delete
            </button>
          </div>
        ))}
      </section>
      <section>
        <h2 className="font-semibold text-lg mb-2">Announcements</h2>
        <div className="space-y-2 mb-3">
          <input
            className={inp + " w-full"}
            placeholder="Title"
            value={a.title}
            onChange={(e) => setA({ ...a, title: e.target.value })}
          />
          <textarea
            className={inp + " w-full"}
            placeholder="Message"
            value={a.body}
            onChange={(e) => setA({ ...a, body: e.target.value })}
          />
          <button
            className="px-3 py-2 rounded-lg bg-emerald-800 text-white"
            onClick={act(async () => {
              await axios.post("/admin/announcements", a)
              setA({ title: "", body: "" })
            })}
          >
            Publish
          </button>
        </div>
        {anns.map((n) => (
          <div
            key={n._id}
            className="flex items-center gap-2 p-2 rounded-lg bg-cream dark:bg-white/5 text-sm"
          >
            <span className="flex-1">
              <b>{n.title}</b> {n.body}
            </span>
            <button
              className="underline"
              onClick={act(() =>
                axios.patch("/admin/announcements/" + n._id, {
                  active: !n.active,
                }),
              )}
            >
              {n.active ? "Hide" : "Show"}
            </button>
            <button
              className="underline text-red-600"
              onClick={act(() => axios.delete("/admin/announcements/" + n._id))}
            >
              Delete
            </button>
          </div>
        ))}
      </section>
      <p className="text-xs opacity-70">
        Quran text, translations, Tajweed markup, reciters and word audio come
        live from the Quran.com API. They are not stored here, so they cannot be
        edited through this panel.
      </p>
    </div>
  )
}
