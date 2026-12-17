import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { useUser } from "../App.jsx"
import clean from "../clean.js"

const Q = "https://api.quran.com/api/v4"

const Card = ({ n, t }) => (
  <div className="p-3 rounded-xl bg-cream dark:bg-white/5 text-center">
    <div className="text-2xl font-semibold">{n ?? 0}</div>
    <div className="text-xs opacity-70">{t}</div>
  </div>
)

export default function Dashboard() {
  const { user, setUser } = useUser()

  const [st, setSt] = useState(null)
  const [last, setLast] = useState(null)
  const [chs, setChs] = useState([])
  const [daily, setDaily] = useState(null)
  const [goal, setGoal] = useState(user?.goal?.dailyVerses || 10)
  const [plan, setPlan] = useState(30)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    const loadDashboard = async () => {
      try {
        const [statsResponse, historyResponse] = await Promise.all([
          axios.get("/stats"),
          axios.get("/history"),
        ])

        if (!active) return

        setSt(statsResponse.data)
        setLast(
          historyResponse.data.last ||
            historyResponse.data.history?.[0] ||
            null,
        )

        const chaptersResponse = await axios.get(`${Q}/chapters`, {
          withCredentials: false,
        })

        if (!active) return

        const chapters = chaptersResponse.data.chapters || []
        setChs(chapters)

        if (!chapters.length) return

        const day = Math.floor(Date.now() / 86400000)
        const chapter = chapters[day % chapters.length]

        const verseResponse = await axios.get(
          `${Q}/verses/by_chapter/${chapter.id}`,
          {
            withCredentials: false,
            params: {
              per_page: 1,
              page: (day % chapter.verses_count) + 1,
              translations: user?.settings?.translationId,
              fields: "text_uthmani",
            },
          },
        )

        if (!active) return

        setDaily({
          c: chapter,
          v: verseResponse.data.verses?.[0] || null,
        })
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load your dashboard. Please refresh the page.",
          )
        }
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [])

  const saveGoal = async (value) => {
    const validGoal = Math.min(500, Math.max(1, Number(value) || 1))

    try {
      setSaving(true)
      setError("")

      const response = await axios.put("/me", {
        goal: {
          dailyVerses: validGoal,
        },
      })

      setUser(response.data.user)
      setGoal(validGoal)
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your daily goal.")
    } finally {
      setSaving(false)
    }
  }

  if (!st) {
    return (
      <div className="p-6 text-center">
        {error ? (
          <div>
            <p className="text-red-500 mb-3">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-emerald-800 text-white"
            >
              Retry
            </button>
          </div>
        ) : (
          <p>Loading your dashboard...</p>
        )}
      </div>
    )
  }

  const perSurah = st.perSurah || []
  const activity = st.daily || []

  const done = perSurah.filter((p) => {
    const chapter = chs.find((c) => c.id === Number(p._id))
    return chapter && chapter.verses_count === p.count
  }).length

  const dates = new Set(activity.map((x) => x._id))

  let streak = 0

  for (let i = 0; i < 30; i++) {
    const date = new Date()
    date.setUTCHours(0, 0, 0, 0)
    date.setUTCDate(date.getUTCDate() - i)

    const key = date.toISOString().slice(0, 10)

    if (dates.has(key)) {
      streak++
    } else if (i > 0) {
      break
    }
  }

  const since = (days) => {
    const date = new Date()
    date.setUTCHours(0, 0, 0, 0)
    date.setUTCDate(date.getUTCDate() - days + 1)

    const start = date.toISOString().slice(0, 10)

    return activity
      .filter((item) => item._id >= start)
      .reduce((total, item) => total + item.count, 0)
  }

  const max = Math.max(1, ...activity.map((x) => x.count))
  const currentGoal = Math.max(1, Number(goal) || 1)
  const todayCount = st.today || 0
  const pct = Math.min(100, Math.round((todayCount / currentGoal) * 100))

  const planGoal = Math.ceil(6236 / Math.max(1, Number(plan) || 1))

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3">
        {user?.avatar ? (
          <img
            src={user.avatar}
            alt="Profile"
            className="w-14 h-14 rounded-full object-cover"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-emerald-800 text-white flex items-center justify-center text-xl">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
        )}

        <div>
          <div className="text-xl font-semibold">
            Assalamu alaikum, {user?.name || "User"}
          </div>

          <div className="text-xs opacity-70">
            @{user?.username || "user"}
            {user?.country && ` · ${user.country}`}
          </div>
        </div>
      </div>

      {last && (
        <Link
          to={`/surah/${last.surah}?ayah=${last.ayah}`}
          className="block p-3 rounded-xl bg-gold text-charcoal"
        >
          Continue reading: Surah {last.surah}, Ayah {last.ayah}
        </Link>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Card n={st.distinctVerses} t="Verses read" />
        <Card n={streak} t="Day streak" />
        <Card n={done} t="Surahs completed" />
        <Card n={st.favourites} t="Favourite verses" />
      </div>

      <div className="p-3 rounded-xl bg-cream dark:bg-white/5">
        <div className="flex justify-between text-sm mb-1">
          <span>
            Today: {todayCount} of {currentGoal} verses
          </span>
          <span>{pct}%</span>
        </div>

        <div className="h-3 rounded bg-emerald-800/20 overflow-hidden">
          <div
            style={{ width: `${pct}%` }}
            className="h-3 rounded bg-emerald-700 transition-all"
          />
        </div>

        <div className="flex flex-wrap gap-2 mt-3 text-sm items-center">
          <label>
            Daily goal{" "}
            <input
              type="number"
              min="1"
              max="500"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-20 p-1 rounded border border-emerald-800/30 bg-white dark:bg-black/30"
            />
          </label>

          <button
            onClick={() => saveGoal(goal)}
            disabled={saving}
            className="px-3 py-1 rounded bg-emerald-800 text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>

          <label className="ml-auto">
            Finish Quran in{" "}
            <input
              type="number"
              min="1"
              max="3650"
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="w-20 p-1 rounded border border-emerald-800/30 bg-white dark:bg-black/30"
            />{" "}
            days
          </label>

          <button
            onClick={() => saveGoal(planGoal)}
            disabled={saving}
            className="px-3 py-1 rounded border border-emerald-800 disabled:opacity-50"
          >
            Set plan ({planGoal}/day)
          </button>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-cream dark:bg-white/5">
        <div className="text-sm mb-2">
          Last 7 days: {since(7)} verses. Last 30 days: {since(30)} verses.
        </div>

        <div className="flex items-end gap-1 h-24">
          {activity.map((item) => (
            <div
              key={item._id}
              title={`${item._id}: ${item.count}`}
              style={{
                height: `${Math.max(3, (item.count / max) * 100)}%`,
              }}
              className="flex-1 bg-emerald-700 rounded-t"
            />
          ))}
        </div>
      </div>

      {daily?.v && (
        <Link
          to={`/surah/${daily.c.id}?ayah=${daily.v.verse_number}`}
          className="block p-4 rounded-xl bg-emerald-900 text-ivory"
        >
          <div className="text-xs text-gold mb-1">
            Daily ayah · {daily.c.name_simple} {daily.v.verse_key}
          </div>

          <p className="arabic text-3xl">{daily.v.text_uthmani}</p>

          {daily.v.translations?.[0]?.text && (
            <p
              className="text-sm opacity-80"
              dangerouslySetInnerHTML={{
                __html: clean(daily.v.translations[0].text),
              }}
            />
          )}
        </Link>
      )}

      <div className="grid grid-cols-3 gap-2 text-sm text-center">
        <Card n={st.bookmarks} t="Bookmarks" />
        <Card n={st.recordings} t="Recordings" />
        <Card
          n={
            st.distinctVerses
              ? `${Math.round((st.distinctVerses / 6236) * 1000) / 10}%`
              : "0%"
          }
          t="Of the Quran"
        />
      </div>
    </div>
  )
}
