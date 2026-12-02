import { useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import clean from "../clean.js"
import { useUser } from "../App.jsx"

export default function Search() {
  const { user } = useUser()
  const [q, setQ] = useState("")
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")
  const go = async (e) => {
    e.preventDefault()
    if (!q.trim()) return
    setBusy(true)
    setErr("")
    try {
      const r = await axios.get("https://api.quran.com/api/v4/search", {
        withCredentials: false,
        params: {
          q,
          size: 20,
          language: "en",
          translation_ids: user.settings.translationId,
        },
      })
      setRes(r.data.search.results)
    } catch {
      setErr("Search failed")
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="space-y-3">
      <form onSubmit={go} className="flex gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search Arabic text or translation"
          className="flex-1 p-3 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30"
        />
        <button className="px-4 rounded-lg bg-emerald-800 text-white">
          {busy ? "..." : "Search"}
        </button>
      </form>
      {err && <p className="text-red-600">{err}</p>}
      {res && !res.length && <p>No results.</p>}
      {res?.map((r) => {
        const [s, a] = r.verse_key.split(":")
        return (
          <Link
            key={r.verse_key}
            to={`/surah/${s}?ayah=${a}`}
            className="block p-3 rounded-xl bg-cream dark:bg-white/5"
          >
            <div className="text-xs text-gold mb-1">{r.verse_key}</div>
            <p
              className="arabic text-2xl"
              dangerouslySetInnerHTML={{ __html: clean(r.text) }}
            />
            {r.translations?.[0] && (
              <p
                className="text-sm opacity-80"
                dangerouslySetInnerHTML={{
                  __html: clean(r.translations[0].text),
                }}
              />
            )}
          </Link>
        )
      })}
    </div>
  )
}
