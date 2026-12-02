import { useEffect, useRef, useState } from "react"
import { useParams, useSearchParams, Link } from "react-router-dom"
import axios from "axios"
import {
  Heart,
  Bookmark,
  Volume2,
  Turtle,
  Play,
  BookText,
  Mic,
} from "lucide-react"
import { useUser } from "../App.jsx"
import clean from "../clean.js"

const Q = "https://api.quran.com/api/v4",
  WORD = "https://audio.qurancdn.com/",
  VERSE = "https://verses.quran.com/"
const LEGEND = [
  ["#9ca3af", "Silent letter"],
  ["#d97706", "Madd (prolongation)"],
  ["#2563eb", "Qalqalah"],
  ["#dc2626", "Ikhfa"],
  ["#7c3aed", "Iqlab"],
  ["#16a34a", "Idgham"],
  ["#db2777", "Ghunnah"],
]
export default function Reader() {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const { user } = useUser()
  const s = user.settings
  const [verses, setVerses] = useState(null)
  const [err, setErr] = useState("")
  const [sel, setSel] = useState(null)
  const [playing, setPlaying] = useState(null)
  const [active, setActive] = useState(null)
  const [saved, setSaved] = useState([])
  const [slow, setSlow] = useState(false)
  const [tajweed, setTajweed] = useState(s.tajweed)
  const [memo, setMemo] = useState(false)
  const [shown, setShown] = useState({})
  const [tafsir, setTafsir] = useState({})
  const audio = useRef(new Audio()),
    vAudio = useRef(new Audio()),
    seen = useRef(new Set())
  useEffect(
    () => () => {
      audio.current.pause()
      vAudio.current.pause()
    },
    [],
  )
  useEffect(() => {
    setVerses(null)
    setErr("")
    setSel(null)
    setShown({})
    setTafsir({})
    vAudio.current.pause()
    seen.current = new Set()
    axios
      .get(`${Q}/verses/by_chapter/${id}`, {
        withCredentials: false,
        params: {
          words: true,
          word_fields: "text_uthmani,audio_url",
          translations: s.translationId,
          fields: "text_uthmani_tajweed",
          audio: s.reciterId,
          per_page: 300,
        },
      })
      .then((r) => setVerses(r.data.verses))
      .catch(() => setErr("Could not load this surah"))
    axios
      .get("/items")
      .then((r) => setSaved(r.data.filter((i) => i.surah === Number(id))))
      .catch(() => {})
  }, [id])
  useEffect(() => {
    if (!verses) return
    const n = Number(sp.get("ayah"))
    if (n)
      setTimeout(
        () =>
          document.getElementById("a" + n)?.scrollIntoView({ block: "center" }),
        200,
      )
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const a = Number(e.target.dataset.a)
          if (e.isIntersecting && !seen.current.has(a)) {
            seen.current.add(a)
            axios
              .post("/history", { surah: Number(id), ayah: a })
              .catch(() => {})
          }
        }),
      { threshold: 0.6 },
    )
    document.querySelectorAll("[data-a]").forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [verses])
  const playWord = (v, w) => {
    setSel(`${v.verse_number}:${w.position}`)
    if (!w.audio_url) return alert("No verified audio exists for this word.")
    const a = audio.current
    a.src = WORD + w.audio_url
    a.playbackRate = slow ? 0.6 : 1
    setPlaying(`${v.verse_number}:${w.position}`)
    a.onended = () => setPlaying(null)
    a.play()
  }
  const playVerse = (v, n = s.repeatAyah) => {
    const u = v.audio?.url
    if (!u) return alert("No verified audio for this verse and reciter.")
    const a = vAudio.current
    audio.current.pause()
    a.src = VERSE + u
    a.playbackRate = slow ? 0.75 : 1
    setActive(v.verse_number)
    a.onended = () => {
      if (n > 1) return playVerse(v, n - 1)
      const nx = verses.find((x) => x.verse_number === v.verse_number + 1)
      if (s.autoplayNext && nx) {
        document
          .getElementById("a" + nx.verse_number)
          ?.scrollIntoView({ block: "center" })
        playVerse(nx)
      } else setActive(null)
    }
    a.play()
  }
  const showTafsir = async (n) => {
    if (tafsir[n]) return setTafsir({ ...tafsir, [n]: null })
    setTafsir({ ...tafsir, [n]: "Loading..." })
    try {
      const r = await axios.get(`${Q}/tafsirs/169/by_ayah/${id}:${n}`, {
        withCredentials: false,
      })
      setTafsir((t) => ({ ...t, [n]: r.data.tafsir.text }))
    } catch {
      setTafsir((t) => ({ ...t, [n]: "Tafsir could not be loaded." }))
    }
  }
  const find = (type, ayah) =>
    saved.find((i) => i.type === type && i.ayah === ayah)
  const toggle = async (type, ayah) => {
    const ex = find(type, ayah)
    if (ex) {
      await axios.delete("/items/" + ex._id)
      setSaved(saved.filter((i) => i._id !== ex._id))
    } else {
      const r = await axios.post("/items", { type, surah: Number(id), ayah })
      setSaved([...saved, r.data])
    }
  }
  if (err) return <p className="text-red-600">{err}</p>
  if (!verses)
    return <div className="h-64 rounded-xl bg-emerald-800/10 animate-pulse" />
  const selWord =
    sel &&
    (() => {
      const [a, p] = sel.split(":").map(Number)
      return verses
        .find((v) => v.verse_number === a)
        ?.words.find((w) => w.position === p)
    })()
  const ib = "p-1 rounded"
  return (
    <div>
      <div className="sticky top-0 z-10 bg-ivory/95 dark:bg-charcoal/95 backdrop-blur p-3 mb-3 rounded-xl border border-gold/40 flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={tajweed}
            onChange={(e) => setTajweed(e.target.checked)}
          />
          Tajweed colors
        </label>
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={memo}
            onChange={(e) => {
              setMemo(e.target.checked)
              setShown({})
            }}
          />
          Memorization
        </label>
        <button
          onClick={() => setSlow(!slow)}
          className={
            "flex items-center gap-1 px-2 py-1 rounded " +
            (slow ? "bg-gold text-charcoal" : "border border-gold")
          }
        >
          <Turtle size={14} />
          Slow
        </button>
        {selWord && (
          <span className="ml-auto text-right">
            <b className="arabic text-xl">{selWord.text_uthmani}</b>{" "}
            {selWord.translation?.text}
            <button
              onClick={() =>
                playWord(
                  verses.find(
                    (v) => v.verse_number === Number(sel.split(":")[0]),
                  ),
                  selWord,
                )
              }
              className="ml-2 p-1 rounded bg-emerald-800 text-white"
            >
              <Volume2 size={14} />
            </button>
          </span>
        )}
      </div>
      {tajweed && (
        <div className="flex flex-wrap gap-3 text-xs mb-3">
          {LEGEND.map(([c, t]) => (
            <span key={t} className="flex items-center gap-1">
              <i
                style={{ background: c }}
                className="w-3 h-3 rounded-full inline-block"
              />
              {t}
            </span>
          ))}
        </div>
      )}
      {verses.map((v) => {
        const hide = memo && !shown[v.verse_number]
        return (
          <section
            id={"a" + v.verse_number}
            data-a={v.verse_number}
            key={v.id}
            className={
              "py-4 border-b border-emerald-800/10 " +
              (active === v.verse_number ? "bg-emerald-700/10" : "")
            }
          >
            <div className="flex gap-3 mb-2 text-xs items-center">
              <span className="px-2 py-1 rounded-full bg-emerald-800 text-white">
                {id}:{v.verse_number}
              </span>
              <button
                title="Play verse"
                className={ib}
                onClick={() => playVerse(v)}
              >
                <Play size={18} />
              </button>
              <button
                title="Favourite"
                className={ib}
                onClick={() => toggle("favourite", v.verse_number)}
              >
                <Heart
                  size={18}
                  fill={find("favourite", v.verse_number) ? "#c9a227" : "none"}
                />
              </button>
              <button
                title="Bookmark"
                className={ib}
                onClick={() => toggle("bookmark", v.verse_number)}
              >
                <Bookmark
                  size={18}
                  fill={find("bookmark", v.verse_number) ? "#c9a227" : "none"}
                />
              </button>
              <button
                title="Tafsir"
                className={ib}
                onClick={() => showTafsir(v.verse_number)}
              >
                <BookText size={18} />
              </button>
              <Link
                title="Practice pronunciation"
                className={ib}
                to={`/practice?s=${id}&a=${v.verse_number}`}
              >
                <Mic size={18} />
              </Link>
              {memo && (
                <button
                  className="underline"
                  onClick={() =>
                    setShown({
                      ...shown,
                      [v.verse_number]: !shown[v.verse_number],
                    })
                  }
                >
                  {hide ? "Reveal" : "Hide"}
                </button>
              )}
            </div>
            <div
              style={
                hide ? { filter: "blur(10px)", userSelect: "none" } : undefined
              }
            >
              {tajweed ? (
                <p
                  className="arabic"
                  style={{ fontSize: s.arabicSize }}
                  dangerouslySetInnerHTML={{
                    __html: clean(v.text_uthmani_tajweed),
                  }}
                />
              ) : (
                <p className="arabic" style={{ fontSize: s.arabicSize }}>
                  {v.words.map((w) =>
                    w.char_type_name === "end" ? (
                      <span key={w.id} className="text-gold">
                        {w.text_uthmani}
                      </span>
                    ) : (
                      <span
                        key={w.id}
                        onClick={() => !hide && playWord(v, w)}
                        className={
                          "word" +
                          (sel === `${v.verse_number}:${w.position}`
                            ? " sel"
                            : "") +
                          (playing === `${v.verse_number}:${w.position}`
                            ? " play"
                            : "")
                        }
                      >
                        {w.text_uthmani}
                      </span>
                    ),
                  )}
                </p>
              )}
              <p
                style={{ fontSize: s.transSize }}
                className="mt-2 opacity-80"
                dangerouslySetInnerHTML={{
                  __html: clean(v.translations?.[0]?.text),
                }}
              />
            </div>
            {tafsir[v.verse_number] && (
              <div
                className="mt-3 p-3 rounded-lg bg-cream dark:bg-white/5 text-sm max-h-72 overflow-auto"
                dangerouslySetInnerHTML={{
                  __html: clean(tafsir[v.verse_number]),
                }}
              />
            )}
          </section>
        )
      })}
    </div>
  )
}
