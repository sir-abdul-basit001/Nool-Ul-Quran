import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { useUser } from "../App.jsx"
import clean from "../clean.js"
const Q = "https://api.quran.com/api/v4"

const Card = ({ n, t }) => (
  <div className="p-3 rounded-xl bg-cream dark:bg-white/5 text-center">
    <div className="text-2xl font-semibold">{n}</div>
    <div className="text-xs opacity-70">{t}</div>
  </div>
)
export default function Dashboard() {
  const { user, setUser } = useUser()
  const [st, setSt] = useState(null)
  const [last, setLast] = useState(null)
  const [chs, setChs] = useState([])
  const [daily, setDaily] = useState(null)
  const [goal, setGoal] = useState(user.goal?.dailyVerses || 10)
  const [plan, setPlan] = useState(30)
  useEffect(() => {
    axios.get("/stats").then((r) => setSt(r.data))
    axios.get("/history").then((r) => setLast(r.data.last))
    axios
      .get(Q + "/chapters", { withCredentials: false })
      .then(async (r) => {
        setChs(r.data.chapters)
        const day = Math.floor(Date.now() / 864e5)
        const c = r.data.chapters[day % 114]
        const v = await axios.get(`${Q}/verses/by_chapter/${c.id}`, {
          withCredentials: false,
          params: {
            per_page: 1,
            page: (day % c.verses_count) + 1,
            translations: user.settings.translationId,
            fields: "text_uthmani",
          },
        })
        setDaily({ c, v: v.data.verses[0] })
      })
      .catch(() => {})
  }, [])
  if (!st) return <p>Loading...</p>
  const saveGoal = (n) =>
    axios.put("/me", { goal: { dailyVerses: n } }).then((r) => {
      setUser(r.data)
      setGoal(n)
    })
  const done = st.perSurah.filter(
    (p) => chs.find((c) => c.id === p._id)?.verses_count === p.count,
  ).length
  const dates = new Set(st.daily.map((x) => x._id))
  let streak = 0
  for (let i = 0; i < 30; i++) {
    const k = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)
    if (dates.has(k)) streak++
    else if (i > 0) break
  }
  const since = (d) =>
    st.daily
      .filter(
        (x) =>
          x._id >= new Date(Date.now() - d * 864e5).toISOString().slice(0, 10),
      )
      .reduce((a, b) => a + b.count, 0)
  const max = Math.max(1, ...st.daily.map((x) => x.count))
  const pct = Math.min(100, Math.round((st.today / goal) * 100))
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        {user.avatar ? (
          <img
            src={user.avatar}
            className="w-14 h-14 rounded-full object-cover"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-emerald-800 text-white flex items-center justify-center text-xl">
            {user.name[0]}
          </div>
        )}
        <div>
          <div className="text-xl font-semibold">
            Assalamu alaikum, {user.name}
          </div>
          <div className="text-xs opacity-70">
            @{user.username}
            {user.country && " · " + user.country}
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
            Today: {st.today} of {goal} verses
          </span>
          <span>{pct}%</span>
        </div>
        <div className="h-3 rounded bg-emerald-800/20">
          <div
            style={{ width: pct + "%" }}
            className="h-3 rounded bg-emerald-700"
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
              onChange={(e) => setGoal(+e.target.value)}
              className="w-20 p-1 rounded border border-emerald-800/30 bg-white dark:bg-black/30"
            />
          </label>
          <button
            onClick={() => saveGoal(goal)}
            className="px-3 py-1 rounded bg-emerald-800 text-white"
          >
            Save
          </button>
          <label className="ml-auto">
            Finish Quran in{" "}
            <input
              type="number"
              min="1"
              max="3650"
              value={plan}
              onChange={(e) => setPlan(+e.target.value)}
              className="w-20 p-1 rounded border border-emerald-800/30 bg-white dark:bg-black/30"
            />{" "}
            days
          </label>
          <button
            onClick={() =>
              saveGoal(Math.min(500, Math.ceil(6236 / Math.max(1, plan))))
            }
            className="px-3 py-1 rounded border border-emerald-800"
          >
            Set plan ({Math.ceil(6236 / Math.max(1, plan))}/day)
          </button>
        </div>
      </div>
      <div className="p-3 rounded-xl bg-cream dark:bg-white/5">
        <div className="text-sm mb-2">
          Last 7 days: {since(7)} verses. Last 30 days: {since(30)} verses.
        </div>
        <div className="flex items-end gap-1 h-24">
          {[...st.daily].reverse().map((x) => (
            <div
              key={x._id}
              title={`${x._id}: ${x.count}`}
              style={{ height: (x.count / max) * 100 + "%" }}
              className="flex-1 bg-emerald-700 rounded-t"
            />
          ))}
        </div>
      </div>
      {daily && (
        <Link
          to={`/surah/${daily.c.id}?ayah=${daily.v.verse_number}`}
          className="block p-4 rounded-xl bg-emerald-900 text-ivory"
        >
          <div className="text-xs text-gold mb-1">
            Daily ayah · {daily.c.name_simple} {daily.v.verse_key}
          </div>
          <p className="arabic text-3xl">{daily.v.text_uthmani}</p>
          <p
            className="text-sm opacity-80"
            dangerouslySetInnerHTML={{
              __html: clean(daily.v.translations?.[0]?.text),
            }}
          />
        </Link>
      )}
      <div className="grid grid-cols-3 gap-2 text-sm text-center">
        <Card n={st.bookmarks} t="Bookmarks" />
        <Card n={st.recordings} t="Recordings" />
        <Card
          n={
            st.distinctVerses
              ? Math.round((st.distinctVerses / 6236) * 1000) / 10 + "%"
              : "0%"
          }
          t="Of the Quran"
        />
      </div>
    </div>
  )
}
