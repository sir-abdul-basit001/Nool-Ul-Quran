import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { Trash2 } from "lucide-react"

export default function Saved({ type }) {
  const [items, setItems] = useState(null)
  const [q, setQ] = useState("")
  useEffect(() => {
    setItems(null)
    axios.get("/items", { params: { type } }).then((r) => setItems(r.data))
  }, [type])
  const del = async (i) => {
    await axios.delete("/items/" + i._id)
    setItems(items.filter((x) => x._id !== i._id))
  }
  const note = async (i) => {
    const n = prompt("Note", i.note)
    if (n === null) return
    const r = await axios.post("/items", {
      type,
      surah: i.surah,
      ayah: i.ayah,
      note: n,
    })
    setItems(items.map((x) => (x._id === i._id ? r.data : x)))
  }
  if (!items) return <p>Loading...</p>
  const shown = items.filter((i) =>
    `${i.surah}:${i.ayah} ${i.note}`.includes(q),
  )
  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold capitalize">{type}s</h1>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search"
        className="w-full p-3 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30"
      />
      {!shown.length && <p className="opacity-70">Nothing saved yet.</p>}
      {shown.map((i) => (
        <div
          key={i._id}
          className="flex items-center justify-between p-3 rounded-xl bg-cream dark:bg-white/5"
        >
          <Link to={`/surah/${i.surah}?ayah=${i.ayah}`}>
            Surah {i.surah}, Ayah {i.ayah}
            <div className="text-xs opacity-70">{i.note}</div>
          </Link>
          <div className="flex gap-3">
            <button onClick={() => note(i)} className="text-xs underline">
              Note
            </button>
            <button onClick={() => del(i)}>
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
