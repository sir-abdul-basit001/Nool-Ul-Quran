import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import axios from "axios"
import { Mic, Square, Play, Trash2, Save, Repeat } from "lucide-react"
import { useUser } from "../App.jsx"
const Q = "https://api.quran.com/api/v4"
const fmt = (x) =>
  `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`

export default function Practice() {
  const { user } = useUser()
  const [sp] = useSearchParams()
  const [s, setS] = useState(sp.get("s") || "1")
  const [a, setA] = useState(sp.get("a") || "1")
  const [verse, setVerse] = useState(null)
  const [pos, setPos] = useState(0)
  const [rec, setRec] = useState(null)
  const [on, setOn] = useState(false)
  const [t, setT] = useState(0)
  const [msg, setMsg] = useState("")
  const [mine, setMine] = useState([])
  const [fb, setFb] = useState({})
  const [reps, setReps] = useState(1)
  const mr = useRef(null),
    chunks = useRef([]),
    cv = useRef(null),
    raf = useRef(0),
    tick = useRef(0),
    t0 = useRef(0),
    ref = useRef(new Audio()),
    me = useRef(new Audio())
  const load = () => {
    setMsg("")
    setPos(0)
    axios
      .get(`${Q}/verses/by_key/${s}:${a}`, {
        withCredentials: false,
        params: {
          words: true,
          word_fields: "text_uthmani,audio_url",
          translations: user.settings.translationId,
          audio: user.settings.reciterId,
        },
      })
      .then((r) => setVerse(r.data.verse))
      .catch(() => {
        setVerse(null)
        setMsg("Verse not found")
      })
  }
  const loadMine = async () => {
    try {
      const response = await axios.get("/recordings")

      setMine(
        Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data.recordings)
            ? response.data.recordings
            : [],
      )
    } catch (error) {
      console.error("Failed to load recordings:", error)
      setMine([])
    }
  }
  useEffect(() => {
    load()
    loadMine()
    return () => {
      ref.current.pause()
      me.current.pause()
    }
  }, [])
  const refUrl = () => {
    const w = verse?.words.find((x) => x.position === pos)
    return pos
      ? w?.audio_url
        ? "https://audio.qurancdn.com/" + w.audio_url
        : null
      : verse?.audio?.url
        ? "https://verses.quran.com/" + verse.audio.url
        : null
  }
  const playRef = (n = reps, after) => {
    const u = refUrl()
    if (!u)
      return setMsg(
        "No verified reference audio is available for this selection.",
      )
    setMsg("")
    ref.current.src = u
    ref.current.onended = () => (n > 1 ? playRef(n - 1, after) : after?.())
    ref.current.play()
  }
  const playMine = () => {
    me.current.src = rec.url
    me.current.play()
  }
  const start = async () => {
    setMsg("")
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
      return setMsg("This browser cannot record audio.")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
      ].find((m) => MediaRecorder.isTypeSupported(m))
      const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
      mr.current = r
      chunks.current = []
      const ac = new AudioContext()
      const an = ac.createAnalyser()
      an.fftSize = 512
      ac.createMediaStreamSource(stream).connect(an)
      const buf = new Uint8Array(an.fftSize)
      r.ondataavailable = (e) => chunks.current.push(e.data)
      r.onstop = () => {
        stream.getTracks().forEach((x) => x.stop())
        cancelAnimationFrame(raf.current)
        clearInterval(tick.current)
        ac.close()
        const blob = new Blob(chunks.current, { type: r.mimeType })
        setRec({
          blob,
          url: URL.createObjectURL(blob),
          dur: (Date.now() - t0.current) / 1000,
        })
        setOn(false)
      }
      const draw = () => {
        const c = cv.current
        if (!c) return
        const g = c.getContext("2d")
        an.getByteTimeDomainData(buf)
        g.clearRect(0, 0, c.width, c.height)
        g.strokeStyle = "#c9a227"
        g.lineWidth = 2
        g.beginPath()
        buf.forEach((v, i) => {
          const x = (i / buf.length) * c.width,
            y = (v / 255) * c.height
          i ? g.lineTo(x, y) : g.moveTo(x, y)
        })
        g.stroke()
        raf.current = requestAnimationFrame(draw)
      }
      r.start()
      t0.current = Date.now()
      setT(0)
      setOn(true)
      tick.current = setInterval(
        () => setT((Date.now() - t0.current) / 1000),
        200,
      )
      draw()
    } catch (e) {
      setMsg(
        e.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow it in your browser settings and try again."
          : "Could not start recording.",
      )
    }
  }
  const save = async () => {
    const fd = new FormData()
    fd.append("audio", rec.blob, "rec")
    fd.append("surah", s)
    fd.append("ayah", a)
    fd.append("word", pos)
    fd.append("duration", rec.dur)
    try {
      await axios.post("/recordings", fd)
      setMsg("Recording saved to your account")
      loadMine()
    } catch (e) {
      setMsg(e.response?.data?.message || "Save failed")
    }
  }
  const playSaved = async (r) => {
    const x = await axios.get(`/recordings/${r._id}/file`, {
      responseType: "blob",
    })
    me.current.src = URL.createObjectURL(x.data)
    me.current.play()
  }
  const delSaved = async (r) => {
    await axios.delete("/recordings/" + r._id)
    loadMine()
  }
  const assess = async (r) => {
    const x = await axios.post(`/recordings/${r._id}/assess`)
    setFb({ ...fb, [r._id]: x.data.message })
  }
  const btn = "flex items-center gap-1 px-3 py-2 rounded-lg text-sm "
  const inp =
    "w-20 p-2 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30"
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-end">
        <label className="text-sm">
          Surah
          <input
            className={inp + " block"}
            value={s}
            onChange={(e) => setS(e.target.value)}
          />
        </label>
        <label className="text-sm">
          Ayah
          <input
            className={inp + " block"}
            value={a}
            onChange={(e) => setA(e.target.value)}
          />
        </label>
        <button onClick={load} className={btn + "bg-emerald-800 text-white"}>
          Load
        </button>
      </div>
      {verse && (
        <div className="p-4 rounded-xl bg-cream dark:bg-white/5">
          <p className="arabic" style={{ fontSize: user.settings.arabicSize }}>
            {verse.words
              .filter((w) => w.char_type_name !== "end")
              .map((w) => (
                <span
                  key={w.id}
                  onClick={() => {
                    setPos(w.position)
                  }}
                  className={"word" + (pos === w.position ? " sel" : "")}
                >
                  {w.text_uthmani}
                </span>
              ))}
          </p>
          <p className="text-sm mt-2">
            {pos
              ? `Selected word: ${verse.words.find((x) => x.position === pos)?.translation?.text || ""}`
              : "Practicing the whole verse. Tap a word to practice one word."}
          </p>
          {pos > 0 && (
            <button onClick={() => setPos(0)} className="text-xs underline">
              Practice whole verse
            </button>
          )}
          <div className="flex flex-wrap gap-2 mt-3 items-center">
            <button
              onClick={() => playRef(1)}
              className={btn + "bg-emerald-800 text-white"}
            >
              <Play size={16} />
              Listen
            </button>
            <label className="text-sm flex items-center gap-1">
              <Repeat size={14} />
              <select
                value={reps}
                onChange={(e) => setReps(+e.target.value)}
                className="p-1 rounded border border-emerald-800/30 bg-white dark:bg-black/30"
              >
                {[1, 3, 5, 10].map((n) => (
                  <option key={n} value={n}>
                    {n}x
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
      <div className="p-4 rounded-xl bg-cream dark:bg-white/5 space-y-3">
        <canvas
          ref={cv}
          width="600"
          height="80"
          className="w-full h-20 rounded bg-emerald-900/90"
        />
        <div className="flex flex-wrap gap-2 items-center">
          {!on ? (
            <button onClick={start} className={btn + "bg-red-600 text-white"}>
              <Mic size={16} />
              Record
            </button>
          ) : (
            <button
              onClick={() => mr.current.stop()}
              className={btn + "bg-red-600 text-white animate-pulse"}
            >
              <Square size={16} />
              Stop {fmt(t)}
            </button>
          )}
          {rec && !on && (
            <>
              <button
                onClick={playMine}
                className={btn + "border border-emerald-800"}
              >
                <Play size={16} />
                My recording
              </button>
              <button
                onClick={() => playRef(1, playMine)}
                className={btn + "border border-emerald-800"}
              >
                Compare
              </button>
              <button
                onClick={save}
                className={btn + "border border-emerald-800"}
              >
                <Save size={16} />
                Save
              </button>
              <button
                onClick={() => {
                  URL.revokeObjectURL(rec.url)
                  setRec(null)
                }}
                className={btn + "border border-red-600 text-red-600"}
              >
                <Trash2 size={16} />
                Delete
              </button>
              <span className="text-xs">{fmt(rec.dur)}</span>
            </>
          )}
        </div>
        {msg && <p className="text-sm text-amber-700 dark:text-gold">{msg}</p>}
        <p className="text-xs opacity-70">
          Automatic checking of Makharij, Sifaat, Madd, Ghunnah and Qalqalah is
          not available. Compare your recording with the reference by ear and
          ask a qualified Quran teacher to review it.
        </p>
      </div>
      <div className="space-y-2">
        <h2 className="font-semibold">Saved recordings</h2>
        {!mine.length && <p className="text-sm opacity-70">None yet.</p>}
        {mine.map((r) => (
          <div
            key={r._id}
            className="p-2 rounded-lg bg-cream dark:bg-white/5 text-sm"
          >
            <div className="flex items-center gap-3">
              <span>
                {r.surah}:{r.ayah}
                {r.word ? ` word ${r.word}` : ""} · {fmt(r.duration)}
              </span>
              <button onClick={() => playSaved(r)} className="ml-auto">
                <Play size={16} />
              </button>
              <button onClick={() => assess(r)} className="underline text-xs">
                Feedback
              </button>
              <button onClick={() => delSaved(r)}>
                <Trash2 size={16} />
              </button>
            </div>
            {fb[r._id] && <p className="text-xs mt-1">{fb[r._id]}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
