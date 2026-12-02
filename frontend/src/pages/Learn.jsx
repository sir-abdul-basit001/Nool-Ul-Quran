const RULES = [
  [
    "#9ca3af",
    "Silent letters",
    "Letters written but not pronounced, such as hamzat al wasl in connected speech and the lam of the definite article before sun letters.",
  ],
  [
    "#d97706",
    "Madd (prolongation)",
    "Natural madd is held for 2 counts. Connected madd (muttasil) is obligatory at 4 or 5 counts. Separated madd (munfasil) is permissible at 2, 4 or 5 counts. Necessary madd (lazim) is held for 6 counts.",
  ],

  [
    "#2563eb",
    "Qalqalah",
    "An echoing bounce on the letters qaf, ta (heavy), ba, jim and dal when they carry sukoon.",
  ],
  [
    "#dc2626",
    "Ikhfa",
    "Noon sakinah or tanween is hidden with a nasal sound when followed by one of 15 letters.",
  ],
  [
    "#7c3aed",
    "Iqlab",
    "Noon sakinah or tanween before ba changes to a meem sound with ghunnah.",
  ],
  [
    "#16a34a",
    "Idgham",
    "Noon sakinah or tanween merges into the next letter. With ghunnah before ya, noon, meem and waw. Without ghunnah before lam and ra. Also covers merging of similar and close letters.",
  ],
  [
    "#db2777",
    "Ghunnah",
    "A nasal sound held for about 2 counts on noon or meem with shaddah.",
  ],
]

export default function Learn() {
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Tajweed guide</h1>
      <p className="text-sm opacity-80">
        Colors in the reader follow the Quran.com Tajweed markup. Izhar (clear
        pronunciation) has no color in that scheme. Use this guide as a reminder
        and learn the rules with a qualified Quran teacher.
      </p>
      {RULES.map(([c, t, d]) => (
        <div
          key={t}
          className="p-3 rounded-xl bg-cream dark:bg-white/5 flex gap-3"
        >
          <i
            style={{ background: c }}
            className="w-4 h-4 rounded-full mt-1 shrink-0"
          />
          <div>
            <div className="font-semibold">{t}</div>
            <p className="text-sm opacity-80">{d}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
