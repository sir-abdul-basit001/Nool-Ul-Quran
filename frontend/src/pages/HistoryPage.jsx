import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"

export default function HistoryPage() {
  const [d, setD] = useState(null)
  const load = () => axios.get("/history").then((r) => setD(r.data))
  useEffect(() => {
    load()
  }, [])
  if (!d) return <p>Loading...</p>
  const max = Math.max(1, ...d.daily.map((x) => x.count))
  const dates = new Set(d.daily.map((x) => x._id))
  let streak = 0
  for (let i = 0; i < 30; i++) {
    const k = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)
    if (dates.has(k)) streak++
    else if (i > 0) break
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3 text-center">
        <div className="flex-1 p-3 rounded-xl bg-cream dark:bg-white/5">
          <div className="text-2xl font-semibold">{d.recent.length}</div>Recent
          verses
        </div>
        <div className="flex-1 p-3 rounded-xl bg-cream dark:bg-white/5">
          <div className="text-2xl font-semibold">{streak}</div>Day streak
        </div>
      </div>
      <div className="p-3 rounded-xl bg-cream dark:bg-white/5">
        <div className="text-sm mb-2">Verses read per day</div>
        <div className="flex items-end gap-1 h-24">
          {[...d.daily].reverse().map((x) => (
            <div
              key={x._id}
              title={`${x._id}: ${x.count}`}
              style={{ height: (x.count / max) * 100 + "%" }}
              className="flex-1 bg-emerald-700 rounded-t"
            />
          ))}
        </div>
      </div>
      <button
        onClick={async () => {
          await axios.delete("/history")
          load()
        }}
        className="text-sm underline"
      >
        Clear history
      </button>
      {d.recent.slice(0, 50).map((h) => (
        <Link
          key={h._id}
          to={`/surah/${h.surah}?ayah=${h.ayah}`}
          className="block p-2 rounded-lg hover:bg-gold/20"
        >
          Surah {h.surah}, Ayah {h.ayah}{" "}
          <span className="text-xs opacity-60">
            {new Date(h.createdAt).toLocaleString()}
          </span>
        </Link>
      ))}
    </div>
  )
}
