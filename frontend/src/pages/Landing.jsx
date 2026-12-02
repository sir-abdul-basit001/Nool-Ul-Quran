import { Link } from "react-router-dom"
import { motion } from "framer-motion"

export default function Landing() {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="text-center py-20"
    >
      <h1 className="arabic text-6xl text-gold" style={{ lineHeight: 1.6 }}>
        نور القرآن
      </h1>
      <h2 className="text-3xl font-semibold mb-3">Noor ul Quran</h2>
      <p className="max-w-md mx-auto opacity-80 mb-6">
        Read the Quran, tap any word to hear it, practice your recitation and
        track your progress.
      </p>
      <div className="flex gap-3 justify-center">
        <Link
          to="/register"
          className="px-5 py-3 rounded-lg bg-emerald-800 text-white"
        >
          Get started
        </Link>
        <Link
          to="/login"
          className="px-5 py-3 rounded-lg border border-emerald-800"
        >
          Login
        </Link>
      </div>
    </motion.div>
  )
}
