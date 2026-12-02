import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"

const Q = "https://api.quran.com/api/v4"

export default function Juz() {
  const [juzs, setJuzs] = useState(null)
  const [chs, setChs] = useState([])
  const [err, setErr] = useState("")
  useEffect(() => {
    Promise.all([
      axios.get(Q + "/juzs", { withCredentials: false }),
      axios.get(Q + "/chapters", { withCredentials: false }),
    ])
      .then(([a, b]) => {
        setJuzs(a.data.juzs)
        setChs(b.data.chapters)
      })
      .catch(() => setErr("Could not load Juz list"))
  }, [])
  if (err) return <p className="text-red-600">{err}</p>
  if (!juzs) return <p>Loading...</p>
  return (
    <div className="grid sm:grid-cols-3 gap-2">
      {juzs.map((j) => {
        const sId = Object.keys(j.verse_mapping)[0]
        const a = j.verse_mapping[sId].split("-")[0]
        const c = chs.find((x) => String(x.id) === sId)
        return (
          <Link
            key={j.id}
            to={`/surah/${sId}?ayah=${a}`}
            className="p-4 rounded-xl bg-cream dark:bg-white/5 hover:ring-2 ring-gold"
          >
            <div className="font-semibold">Juz {j.juz_number}</div>
            <div className="text-xs opacity-70">
              Starts at {c?.name_simple || "Surah " + sId} {sId}:{a}
            </div>
          </Link>
        )
      })}
    </div>
  )
}
