import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Verses on riba (interest) — text & translation are fetched live from the
// Al Quran Cloud API so the Arabic and translation are always exact, rather
// than being retyped by hand.
const REFERENCES = [
  { ref: "2:275", label: "Al-Baqarah 2:275" },
  { ref: "2:276", label: "Al-Baqarah 2:276" },
  { ref: "3:130", label: "Aal-e-Imran 3:130" },
];

// Fallback in case the API is unreachable (verified accurate at build time)
const FALLBACK = {
  "2:275": {
    arabic: "وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا",
    translation: "Allah has permitted trade and forbidden riba (interest).",
    audio: null,
  },
};

export default function QuranVerses() {
  const [verses, setVerses] = useState({});
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function loadVerses() {
      const results = {};
      for (const { ref } of REFERENCES) {
        try {
          const res = await fetch(
            `https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-uthmani,en.sahih`
          );
          const json = await res.json();
          const [arabicEdition, translationEdition] = json.data;
          results[ref] = {
            arabic: arabicEdition.text,
            translation: translationEdition.text,
            audio: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${arabicEdition.number}.mp3`,
          };
        } catch {
          results[ref] = FALLBACK[ref] || null;
        }
      }
      if (!cancelled) setVerses(results);
    }

    loadVerses();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-rotate every 6 seconds — paused while a verse is being listened to
  useEffect(() => {
    if (playing) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % REFERENCES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [playing]);

  const current = REFERENCES[index];
  const data = verses[current.ref];

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7 }}
      className="relative bg-green-950 text-white rounded-sm px-6 sm:px-12 py-10 sm:py-14 mb-16 overflow-hidden"
    >
      <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_20%_20%,white,transparent_45%)]" />

      <div className="relative max-w-2xl mx-auto text-center min-h-[220px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.ref}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
          >
            {data ? (
              <>
                <p dir="rtl" className="font-arabic text-2xl sm:text-4xl leading-relaxed mb-5 text-brass-500">
                  {data.arabic}
                </p>
                <p className="text-white/90 text-base sm:text-lg italic mb-3">&ldquo;{data.translation}&rdquo;</p>
                <div className="flex items-center justify-center gap-3">
                  <p className="font-mono text-xs tracking-wide text-white/75 uppercase">{current.label}</p>
                  {data.audio && (
                    <>
                      <span className="text-white/30">&middot;</span>
                      <button
                        onClick={togglePlay}
                        className="flex items-center gap-1.5 text-xs font-semibold text-brass-500 hover:text-brass-100 transition-colors"
                      >
                        {playing ? "❚❚ Pause" : "▶ Listen"}
                      </button>
                      <audio
                        ref={audioRef}
                        src={data.audio}
                        onEnded={() => setPlaying(false)}
                        preload="none"
                      />
                    </>
                  )}
                </div>
              </>
            ) : (
              <p className="text-white/75 text-sm font-mono">Loading verse…</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative flex justify-center gap-1.5 mt-6">
        {REFERENCES.map((r, i) => (
          <button
            key={r.ref}
            onClick={() => {
              setIndex(i);
              setPlaying(false);
            }}
            className={`w-1.5 h-1.5 rounded-full transition-colors ${
              i === index ? "bg-brass-500" : "bg-white/20"
            }`}
            aria-label={`Show verse ${i + 1}`}
          />
        ))}
      </div>
    </motion.section>
  );
}