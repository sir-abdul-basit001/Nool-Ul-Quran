import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"

export default function Surahs() {
  const [list, setList] = useState(null)
  const [q, setQ] = useState("")
  const [last, setLast] = useState(null)
  const [err, setErr] = useState("")
  useEffect(() => {
    axios
      .get("https://api.quran.com/api/v4/chapters", { withCredentials: false })
      .then((r) => setList(r.data.chapters))
      .catch(() => setErr("Could not load surahs"))
    axios
      .get("/history")
      .then((r) => setLast(r.data.last))
      .catch(() => {})
  }, [])
  if (err) return <p className="text-red-600">{err}</p>
  if (!list)
    return (
      <div className="space-y-2">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-14 rounded-xl bg-emerald-800/10 animate-pulse"
          />
        ))}
      </div>
    )
  const s = q.toLowerCase()
  const shown = list.filter(
    (c) =>
      c.name_simple.toLowerCase().includes(s) ||
      c.name_arabic.includes(q) ||
      String(c.id) === q,
  )
  return (
    <div>
      {last && (
        <Link
          to={`/surah/${last.surah}?ayah=${last.ayah}`}
          className="block mb-4 p-3 rounded-xl bg-gold text-charcoal"
        >
          Continue reading: Surah {last.surah}, Ayah {last.ayah}
        </Link>
      )}
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search surah by name or number"
        className="w-full p-3 mb-4 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30"
      />
      <div className="grid sm:grid-cols-2 gap-2">
        {shown.map((c) => (
          <Link
            key={c.id}
            to={`/surah/${c.id}`}
            className="flex items-center justify-between p-4 rounded-xl bg-cream dark:bg-white/5 hover:ring-2 ring-gold"
          >
            <div>
              <div className="font-semibold">
                {c.id}. {c.name_simple}
              </div>
              <div className="text-xs opacity-70">
                {c.translated_name.name} · {c.verses_count} ayahs ·{" "}
                {c.revelation_place}
              </div>
            </div>
            <span className="arabic text-2xl">{c.name_arabic}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
