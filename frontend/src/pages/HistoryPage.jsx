import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"

export default function HistoryPage() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = async () => {
    try {
      const response = await axios.get("/history")
      const data = response.data

      const result = Array.isArray(data)
        ? data
        : Array.isArray(data?.history)
          ? data.history
          : []

      setHistory(result)
      setError("")
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to load reading history.",
      )
      setHistory([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const safeHistory = Array.isArray(history) ? history : []

  const dailyMap = {}

  safeHistory.forEach((item) => {
    const date = new Date(item.updatedAt || item.createdAt)
      .toISOString()
      .slice(0, 10)

    dailyMap[date] = (dailyMap[date] || 0) + 1
  })

  const daily = Object.entries(dailyMap)
    .map(([date, count]) => ({
      date,
      count,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30)

  const max = Math.max(1, ...daily.map((x) => x.count))

  const dates = new Set(daily.map((x) => x.date))

  let streak = 0

  for (let i = 0; i < 30; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)

    const key = date.toISOString().slice(0, 10)

    if (dates.has(key)) {
      streak++
    } else if (i > 0) {
      break
    }
  }

  const clearHistory = async () => {
    if (!window.confirm("Clear your entire reading history?")) {
      return
    }

    try {
      await axios.delete("/history")
      setHistory([])
      setError("")
    } catch (error) {
      setError(error.response?.data?.message || "Unable to clear history.")
    }
  }

  if (loading) {
    return <p className="opacity-70">Loading history...</p>
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Reading History</h1>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 text-center">
        <div className="flex-1 p-3 rounded-xl bg-cream dark:bg-white/5">
          <div className="text-2xl font-semibold">{safeHistory.length}</div>
          <span className="text-sm">Recent verses</span>
        </div>

        <div className="flex-1 p-3 rounded-xl bg-cream dark:bg-white/5">
          <div className="text-2xl font-semibold">{streak}</div>
          <span className="text-sm">Day streak</span>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-cream dark:bg-white/5">
        <div className="text-sm mb-3">Verses read per day</div>

        {daily.length ? (
          <div className="flex items-end gap-1 h-24">
            {daily.map((item) => (
              <div
                key={item.date}
                title={`${item.date}: ${item.count} verses`}
                style={{
                  height: `${(item.count / max) * 100}%`,
                }}
                className="flex-1 min-w-1 bg-emerald-700 rounded-t"
              />
            ))}
          </div>
        ) : (
          <p className="text-sm opacity-60">No reading activity yet.</p>
        )}
      </div>

      <div className="flex justify-between items-center">
        <h2 className="font-semibold">Recently Read</h2>

        <button
          onClick={clearHistory}
          disabled={!safeHistory.length}
          className="text-sm underline disabled:opacity-40"
        >
          Clear history
        </button>
      </div>

      {!safeHistory.length && (
        <p className="opacity-70">Your reading history is empty.</p>
      )}

      {safeHistory.slice(0, 50).map((item) => (
        <Link
          key={item._id}
          to={`/surah/${item.surah}?ayah=${item.ayah}`}
          className="block p-3 rounded-lg bg-cream dark:bg-white/5 hover:bg-gold/20"
        >
          <div>
            Surah {item.surah}, Ayah {item.ayah}
          </div>

          <span className="text-xs opacity-60">
            {new Date(item.updatedAt || item.createdAt).toLocaleString()}
          </span>
        </Link>
      ))}
    </div>
  )
}
