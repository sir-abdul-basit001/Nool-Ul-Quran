import { useEffect, useState } from "react"
import axios from "axios"
import { useUser } from "../App.jsx"

const Q = "https://api.quran.com/api/v4"
export default function Settings() {
  const { user, setUser } = useUser()
  const [p, setP] = useState({
    name: user.name,
    bio: user.bio,
    country: user.country,
  })
  const [st, setSt] = useState(user.settings)
  const [pw, setPw] = useState({ current: "", next: "" })
  const [em, setEm] = useState({ email: "", password: "" })
  const [msg, setMsg] = useState("")
  const [tr, setTr] = useState([])
  const [vr, setVr] = useState([])
  const [cr, setCr] = useState([])
  useEffect(() => {
    const g = (u) => axios.get(Q + u, { withCredentials: false })
    g("/resources/translations")
      .then((r) => setTr(r.data.translations))
      .catch(() => {})
    g("/resources/recitations")
      .then((r) => setVr(r.data.recitations))
      .catch(() => {})
    g("/resources/chapter_reciters")
      .then((r) => setCr(r.data.reciters))
      .catch(() => {})
  }, [])
  const say = (m) => {
    setMsg(m)
    setTimeout(() => setMsg(""), 3500)
    window.scrollTo(0, 0)
  }
  const run = (fn, ok) => async () => {
    try {
      await fn()
      say(ok)
    } catch (e) {
      say(e.response?.data?.message || "Failed")
    }
  }
  const save = run(async () => {
    const r = await axios.put("/me", { ...p, settings: st })
    setUser(r.data)
  }, "Saved")
  const changePw = run(async () => {
    await axios.put("/auth/password", pw)
    setPw({ current: "", next: "" })
  }, "Password changed")
  const changeEm = run(async () => {
    const r = await axios.put("/auth/email", em)
    setUser(r.data)
    setEm({ email: "", password: "" })
  }, "Email changed. Check your inbox to verify it.")
  const upAvatar = async (e) => {
    const f = e.target.files[0]
    if (!f) return
    const fd = new FormData()
    fd.append("avatar", f)
    run(async () => {
      const r = await axios.post("/me/avatar", fd)
      setUser(r.data)
    }, "Photo updated")()
  }
  const del = async () => {
    if (confirm("Delete your account and all data?")) {
      await axios.delete("/me")
      setUser(null)
    }
  }
  const set = (k, v) => setSt({ ...st, [k]: v })
  const inp =
    "w-full p-2 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30"
  const h = "font-semibold text-lg"
  return (
    <div className="space-y-6 max-w-md">
      {msg && (
        <div className="p-2 rounded bg-gold text-charcoal text-sm sticky top-0">
          {msg}
        </div>
      )}
      <section className="space-y-2">
        <h2 className={h}>Profile</h2>
        <div className="flex items-center gap-3">
          {user.avatar ? (
            <img
              src={user.avatar}
              className="w-16 h-16 rounded-full object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-emerald-800" />
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={upAvatar}
            className="text-sm"
          />
        </div>
        <input
          className={inp}
          value={p.name}
          onChange={(e) => setP({ ...p, name: e.target.value })}
          placeholder="Name"
        />
        <input
          className={inp}
          value={p.country}
          onChange={(e) => setP({ ...p, country: e.target.value })}
          placeholder="Country"
        />
        <textarea
          className={inp}
          value={p.bio}
          onChange={(e) => setP({ ...p, bio: e.target.value })}
          placeholder="Short bio"
          maxLength={300}
        />
        <p className="text-xs opacity-70">
          @{user.username} · {user.email}{" "}
          {user.emailVerified ? "(verified)" : "(not verified)"} · Joined{" "}
          {new Date(user.createdAt).toLocaleDateString()}
        </p>
      </section>
      <section className="space-y-2">
        <h2 className={h}>Appearance</h2>
        <label className="block">
          Theme{" "}
          <select
            className={inp}
            value={st.theme}
            onChange={(e) => set("theme", e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label className="flex gap-2">
          <input
            type="checkbox"
            checked={st.reduceMotion}
            onChange={(e) => set("reduceMotion", e.target.checked)}
          />
          Reduce animations
        </label>
      </section>
      <section className="space-y-2">
        <h2 className={h}>Reading</h2>
        <label className="block">
          Arabic size {st.arabicSize}
          <input
            type="range"
            min="20"
            max="72"
            className="w-full"
            value={st.arabicSize}
            onChange={(e) => set("arabicSize", +e.target.value)}
          />
        </label>
        <label className="block">
          Translation size {st.transSize}
          <input
            type="range"
            min="12"
            max="32"
            className="w-full"
            value={st.transSize}
            onChange={(e) => set("transSize", +e.target.value)}
          />
        </label>
        <label className="block">
          Default translation
          <select
            className={inp}
            value={st.translationId}
            onChange={(e) => set("translationId", +e.target.value)}
          >
            {!tr.some((x) => x.id === st.translationId) && (
              <option value={st.translationId}>
                Current ({st.translationId})
              </option>
            )}
            {tr.map((x) => (
              <option key={x.id} value={x.id}>
                {x.language_name}: {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex gap-2">
          <input
            type="checkbox"
            checked={st.tajweed}
            onChange={(e) => set("tajweed", e.target.checked)}
          />
          Tajweed colors by default
        </label>
      </section>
      <section className="space-y-2">
        <h2 className={h}>Audio</h2>
        <label className="block">
          Verse reciter
          <select
            className={inp}
            value={st.reciterId}
            onChange={(e) => set("reciterId", +e.target.value)}
          >
            {!vr.some((x) => x.id === st.reciterId) && (
              <option value={st.reciterId}>Current ({st.reciterId})</option>
            )}
            {vr.map((x) => (
              <option key={x.id} value={x.id}>
                {x.reciter_name}
                {x.style ? ` (${x.style})` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          Surah reciter
          <select
            className={inp}
            value={st.chapterReciterId}
            onChange={(e) => set("chapterReciterId", +e.target.value)}
          >
            {!cr.some((x) => x.id === st.chapterReciterId) && (
              <option value={st.chapterReciterId}>
                Current ({st.chapterReciterId})
              </option>
            )}
            {cr.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          Repeat each ayah{" "}
          <select
            className={inp}
            value={st.repeatAyah}
            onChange={(e) => set("repeatAyah", +e.target.value)}
          >
            {[1, 2, 3, 5, 10].map((n) => (
              <option key={n} value={n}>
                {n}x
              </option>
            ))}
          </select>
        </label>
        <label className="flex gap-2">
          <input
            type="checkbox"
            checked={st.autoplayNext}
            onChange={(e) => set("autoplayNext", e.target.checked)}
          />
          Auto-play next ayah
        </label>
      </section>
      <section className="space-y-2">
        <h2 className={h}>Reminders</h2>
        <label className="flex gap-2">
          <input
            type="checkbox"
            checked={st.reminderEnabled}
            onChange={(e) => {
              set("reminderEnabled", e.target.checked)
              if (
                e.target.checked &&
                "Notification" in window &&
                Notification.permission !== "granted"
              )
                Notification.requestPermission()
            }}
          />
          Daily reading reminder
        </label>
        <input
          type="time"
          className={inp}
          value={st.reminderTime}
          onChange={(e) => set("reminderTime", e.target.value)}
        />
        <p className="text-xs opacity-70">
          Reminders show while Noor ul Quran is open in your browser.
        </p>
      </section>
      <button
        onClick={save}
        className="px-4 py-2 rounded-lg bg-emerald-800 text-white"
      >
        Save changes
      </button>
      <section className="space-y-2">
        <h2 className={h}>Change email</h2>
        <input
          className={inp}
          type="email"
          placeholder="New email"
          value={em.email}
          onChange={(e) => setEm({ ...em, email: e.target.value })}
        />
        <input
          className={inp}
          type="password"
          placeholder="Current password"
          value={em.password}
          onChange={(e) => setEm({ ...em, password: e.target.value })}
        />
        <button
          onClick={changeEm}
          className="px-4 py-2 rounded-lg border border-emerald-800"
        >
          Update email
        </button>
      </section>
      <section className="space-y-2">
        <h2 className={h}>Change password</h2>
        <input
          className={inp}
          type="password"
          placeholder="Current"
          value={pw.current}
          onChange={(e) => setPw({ ...pw, current: e.target.value })}
        />
        <input
          className={inp}
          type="password"
          placeholder="New (8+ characters)"
          value={pw.next}
          onChange={(e) => setPw({ ...pw, next: e.target.value })}
        />
        <button
          onClick={changePw}
          className="px-4 py-2 rounded-lg border border-emerald-800"
        >
          Update password
        </button>
      </section>
      <section className="space-y-2">
        <h2 className={h}>Privacy and data</h2>
        <button
          onClick={() =>
            confirm("Clear all reading history?") &&
            run(() => axios.delete("/history"), "History cleared")()
          }
          className="block underline text-sm"
        >
          Clear reading history
        </button>
        <button
          onClick={() =>
            confirm("Delete all saved recordings?") &&
            run(() => axios.delete("/recordings"), "Recordings deleted")()
          }
          className="block underline text-sm"
        >
          Delete all saved recordings
        </button>
        <button onClick={del} className="block text-red-600 underline text-sm">
          Delete account and all data
        </button>
      </section>
    </div>
  )
}
