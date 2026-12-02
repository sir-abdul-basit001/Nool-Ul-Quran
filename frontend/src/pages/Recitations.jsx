import { useEffect, useRef, useState } from "react"
import axios from "axios"
import { useUser } from "../App.jsx"

const Q = "https://api.quran.com/api/v4"

const DEFAULT_RECITER_ID = 7

export default function Recitations() {
  const { user, setUser } = useUser()

  const [reciters, setReciters] = useState([])
  const [chapters, setChapters] = useState([])

  const [reciterId, setReciterId] = useState(
    user?.settings?.chapterReciterId || DEFAULT_RECITER_ID,
  )

  const [chapterId, setChapterId] = useState(1)
  const [audioUrl, setAudioUrl] = useState("")

  const [rate, setRate] = useState(1)
  const [loop, setLoop] = useState(false)

  const [loadingLibrary, setLoadingLibrary] = useState(true)
  const [loadingAudio, setLoadingAudio] = useState(false)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const audioRef = useRef(null)

  // Load reciters and Quran chapters.
  useEffect(() => {
    const controller = new AbortController()

    async function loadLibrary() {
      setLoadingLibrary(true)
      setError("")

      try {
        const [reciterResponse, chapterResponse] = await Promise.all([
          axios.get(`${Q}/resources/chapter_reciters`, {
            signal: controller.signal,
            withCredentials: false,
          }),

          axios.get(`${Q}/chapters`, {
            signal: controller.signal,
            withCredentials: false,
          }),
        ])

        const reciterList = reciterResponse.data?.reciters || []

        const chapterList = chapterResponse.data?.chapters || []

        setReciters(reciterList)
        setChapters(chapterList)

        // Use the saved reciter if it exists.
        const savedId = Number(user?.settings?.chapterReciterId)

        const validSavedReciter = reciterList.find(
          (item) => item.id === savedId,
        )

        setReciterId(
          validSavedReciter?.id || reciterList[0]?.id || DEFAULT_RECITER_ID,
        )
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error("Library loading error:", err)
          setError("Could not load reciters and Quran chapters.")
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingLibrary(false)
        }
      }
    }

    loadLibrary()

    return () => controller.abort()
  }, [user?._id])

  // Load selected reciter and chapter audio.
  useEffect(() => {
    if (!reciterId || !chapterId) {
      setAudioUrl("")
      return
    }

    const controller = new AbortController()

    async function loadAudio() {
      setLoadingAudio(true)
      setAudioUrl("")
      setError("")
      setMessage("")

      try {
        const response = await axios.get(
          `${Q}/chapter_recitations/${reciterId}/${chapterId}`,
          {
            signal: controller.signal,
            withCredentials: false,
          },
        )

        const rawUrl = response.data?.audio_file?.audio_url

        if (!rawUrl) {
          throw new Error("Audio file unavailable")
        }

        const finalUrl = rawUrl.startsWith("http")
          ? rawUrl
          : `https://download.quranicaudio.com/${rawUrl.replace(/^\/+/, "")}`

        setAudioUrl(finalUrl)
      } catch (err) {
        if (err.name !== "CanceledError") {
          console.error("Audio loading error:", err)
          setError("Audio is not available for this reciter and surah.")
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingAudio(false)
        }
      }
    }

    loadAudio()

    return () => controller.abort()
  }, [reciterId, chapterId])

  // Update playback speed.
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate
    }
  }, [rate, audioUrl])

  const selectedReciter = reciters.find((item) => item.id === Number(reciterId))

  const selectedChapter = chapters.find((item) => item.id === Number(chapterId))

  // Support both string and object API values.
  const getText = (value) => {
    if (typeof value === "string") return value

    if (typeof value === "number") return String(value)

    if (value && typeof value === "object") {
      return value.name || value.language_name || ""
    }

    return ""
  }

  // Save the selected reciter as the default.
  const saveDefault = async () => {
    if (!reciterId || saving) return

    setSaving(true)
    setError("")
    setMessage("")

    try {
      const response = await axios.put("/me", {
        settings: {
          chapterReciterId: Number(reciterId),
        },
      })

      const updatedUser = response.data?.user || response.data

      setUser(updatedUser)

      setMessage("Your default reciter has been saved.")
    } catch (err) {
      console.error("Saving reciter failed:", err)

      setError(
        err.response?.data?.message || "Could not save your default reciter.",
      )
    } finally {
      setSaving(false)
    }
  }

  const selectClass =
    "w-full p-3 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30 text-emerald-900 dark:text-cream"

  if (loadingLibrary) {
    return (
      <div className="max-w-lg mx-auto py-12 text-center">
        <div className="loading-spinner mx-auto mb-4" />
        <p>Loading recitation library...</p>
      </div>
    )
  }

  if (!reciters.length || !chapters.length) {
    return (
      <div className="max-w-lg mx-auto space-y-3">
        <h1 className="text-xl font-semibold">Recitation Library</h1>

        <p className="text-red-600">
          {error || "The recitation library is currently unavailable."}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="bg-emerald-800 text-white px-4 py-2 rounded-lg"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      <div>
        <h1 className="text-2xl font-semibold">Recitation Library</h1>

        <p className="text-sm opacity-70 mt-1">
          Listen to Quran recitations from different reciters.
        </p>
      </div>

      {/* Reciter selection */}
      <label className="block text-sm font-medium space-y-2">
        Select Reciter
        <select
          className={selectClass}
          value={reciterId}
          onChange={(e) => setReciterId(Number(e.target.value))}
        >
          {reciters.map((reciter) => (
            <option key={reciter.id} value={reciter.id}>
              {reciter.name}
            </option>
          ))}
        </select>
      </label>

      {/* Surah selection */}
      <label className="block text-sm font-medium space-y-2">
        Select Surah
        <select
          className={selectClass}
          value={chapterId}
          onChange={(e) => setChapterId(Number(e.target.value))}
        >
          {chapters.map((chapter) => (
            <option key={chapter.id} value={chapter.id}>
              {chapter.id}. {chapter.name_simple}
            </option>
          ))}
        </select>
      </label>

      {/* Reciter information */}
      {selectedReciter && (
        <div className="p-4 rounded-xl bg-cream dark:bg-white/5 border border-emerald-800/10 space-y-2">
          <h2 className="font-semibold text-lg">{selectedReciter.name}</h2>

          {selectedReciter.arabic_name && (
            <p className="arabic text-2xl">{selectedReciter.arabic_name}</p>
          )}

          {selectedReciter.style && (
            <p className="text-sm opacity-70">
              Style: {getText(selectedReciter.style)}
            </p>
          )}

          {selectedReciter.translated_name && (
            <p className="text-sm opacity-70">
              {getText(selectedReciter.translated_name)}
            </p>
          )}

          <button
            type="button"
            onClick={saveDefault}
            disabled={saving}
            className="text-sm underline text-emerald-800 dark:text-gold disabled:opacity-50"
          >
            {saving ? "Saving..." : "Make default reciter"}
          </button>
        </div>
      )}

      {/* Selected surah */}
      {selectedChapter && (
        <div className="text-center p-3 rounded-xl bg-emerald-900 text-white">
          <p className="text-sm opacity-75">Now selected</p>

          <h2 className="font-semibold text-lg">
            {selectedChapter.name_simple}
          </h2>

          <p className="arabic text-2xl">{selectedChapter.name_arabic}</p>
        </div>
      )}

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-red-100 text-red-700 text-sm"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="p-3 rounded-lg bg-green-100 text-green-800 text-sm"
        >
          {message}
        </div>
      )}

      {/* Audio player */}
      <div className="p-4 rounded-xl border border-emerald-800/20 bg-white dark:bg-white/5 space-y-3">
        <h3 className="font-semibold">Quran Audio Player</h3>

        {loadingAudio ? (
          <div className="py-5 text-center">
            <div className="loading-spinner mx-auto mb-3" />
            <p className="text-sm opacity-70">Loading audio...</p>
          </div>
        ) : audioUrl ? (
          <audio
            ref={audioRef}
            src={audioUrl}
            controls
            loop={loop}
            preload="metadata"
            className="w-full"
            onLoadedMetadata={() => {
              if (audioRef.current) {
                audioRef.current.playbackRate = rate
              }
            }}
            onError={() => {
              setError(
                "The audio file could not be played. Please select another reciter or surah.",
              )
            }}
          />
        ) : (
          !error && (
            <p className="text-sm opacity-70">
              Audio is currently unavailable.
            </p>
          )
        )}

        <div className="flex flex-wrap gap-4 items-center text-sm">
          <label className="flex items-center gap-2">
            Playback speed
            <select
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="p-2 rounded-lg border border-emerald-800/30 bg-white dark:bg-black/30"
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((speed) => (
                <option key={speed} value={speed}>
                  {speed}x
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={loop}
              onChange={(e) => setLoop(e.target.checked)}
            />
            Repeat surah
          </label>
        </div>
      </div>
    </div>
  )
}
