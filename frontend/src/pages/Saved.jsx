import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import { Trash2 } from "lucide-react"

export default function Saved({ type }) {
  const [items, setItems] = useState([])
  const [q, setQ] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    const loadItems = async () => {
      setLoading(true)
      setError("")

      try {
        const response = await axios.get("/items", {
          params: { type },
        })

        const data = response.data

        const result = Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data?.data?.items)
              ? data.data.items
              : []

        if (active) setItems(result)
      } catch (error) {
        if (active) {
          setItems([])
          setError(
            error.response?.data?.message || "Unable to load saved items.",
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadItems()

    return () => {
      active = false
    }
  }, [type])

  const del = async (item) => {
    try {
      await axios.delete(`/items/${item._id}`)

      setItems((current) =>
        Array.isArray(current) ? current.filter((x) => x._id !== item._id) : [],
      )
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete item.")
    }
  }

  const note = async (item) => {
    const value = prompt("Note", item.note || "")

    if (value === null) return

    try {
      const response = await axios.put(`/items/${item._id}`, {
        note: value,
      })

      const updated = response.data?.item

      if (updated) {
        setItems((current) =>
          Array.isArray(current)
            ? current.map((x) => (x._id === item._id ? updated : x))
            : [],
        )
      }
    } catch (error) {
      setError(error.response?.data?.message || "Unable to update note.")
    }
  }

  const safeItems = Array.isArray(items) ? items : []

  const query = q.trim().toLowerCase()

  const shown = safeItems.filter((item) =>
    `${item.surah}:${item.ayah} ${item.note || ""}`
      .toLowerCase()
      .includes(query),
  )

  if (loading) {
    return <p className="opacity-70">Loading...</p>
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold capitalize">{type}s</h1>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search saved verses..."
        className="w-full p-3 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30 outline-none"
      />

      {error && <p className="text-sm text-red-500">{error}</p>}

      {!shown.length && (
        <p className="opacity-70">
          {safeItems.length
            ? "No matching verses found."
            : "Nothing saved yet."}
        </p>
      )}

      {shown.map((item) => (
        <div
          key={item._id}
          className="flex items-center justify-between gap-4 p-3 rounded-xl bg-cream dark:bg-white/5"
        >
          <Link
            to={`/surah/${item.surah}?ayah=${item.ayah}`}
            className="min-w-0 flex-1"
          >
            <span className="font-medium">
              Surah {item.surah}, Ayah {item.ayah}
            </span>

            <div className="text-xs opacity-70 break-words">
              {item.note || "No note added"}
            </div>
          </Link>

          <div className="flex items-center gap-3 shrink-0">
            <button onClick={() => note(item)} className="text-xs underline">
              Note
            </button>

            <button
              onClick={() => del(item)}
              className="text-red-500"
              aria-label="Delete saved item"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
