import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Volume2, VolumeX, Sparkles } from "lucide-react";

interface MascotProps {
  mood?: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert";
  dialogue?: string;
  onFinishedSpeaking?: () => void;
}

export default function Mascot({ mood = "happy", dialogue, onFinishedSpeaking }: MascotProps) {
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [isWaving, setIsWaving] = useState(false);
  const [bubbleText, setBubbleText] = useState("");

  // Speech bubble text animation (typewriter-like or instant with animation)
  useEffect(() => {
    if (dialogue) {
      setBubbleText(dialogue);
      if (speechEnabled) {
        speakText(dialogue);
      }
    }
  }, [dialogue, speechEnabled]);

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Clean text from emojis for speech synthesis
    const cleanText = text.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, "");
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Let's find a cute voice or set higher pitch and rate
    utterance.pitch = 1.4; // Squeaky, cute dragon fruit
    utterance.rate = 1.05; // Slightly fast, animated

    // Try to find a child or high-pitched female voice
    const voices = window.speechSynthesis.getVoices();
    const sweetVoice = voices.find(v => 
      v.name.includes("Google US English") || 
      v.name.includes("Zira") || 
      v.name.includes("Samantha") ||
      v.lang.startsWith("en-")
    );
    if (sweetVoice) {
      utterance.voice = sweetVoice;
    }

    utterance.onend = () => {
      if (onFinishedSpeaking) onFinishedSpeaking();
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleTapMascot = () => {
    setIsWaving(true);
    // Trigger voice greeting
    const greetings = [
      "Hi there! I am Drago! Let's keep our food 100% secure!",
      "Yum! Are you ready to scan some groceries today?",
      "Dragon fruit power! Keep that food safety streak alive!",
      "Tickles! Haha, that tickles!",
      "Always check the expiry date! Safety first!"
    ];
    const randomGreet = greetings[Math.floor(Math.random() * greetings.length)];
    setBubbleText(randomGreet);
    speakText(randomGreet);
    setTimeout(() => setIsWaving(false), 1200);
  };

  return (
    <div className="flex flex-col items-center justify-center py-6 px-4 relative select-none">
      {/* Sound Controller */}
      <button
        id="btn-sound-toggle"
        onClick={() => setSpeechEnabled(!speechEnabled)}
        className="absolute top-0 right-2 p-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-pink-600 transition-colors z-20 flex items-center gap-1.5 text-xs font-semibold shadow-sm"
        title={speechEnabled ? "Mute Voice" : "Enable Voice"}
      >
        {speechEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
        <span>{speechEnabled ? "Voice On" : "Muted"}</span>
      </button>

      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        {bubbleText && (
          <motion.div
            id="mascot-speech-bubble"
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="mb-4 bg-white border-2 border-pink-500/40 rounded-3xl p-4 max-w-[280px] shadow-md relative text-sm leading-relaxed text-slate-800"
          >
            {/* Triangular arrow */}
            <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[10px] border-t-pink-500/40"></div>
            <div className="absolute bottom-[-8px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white"></div>

            <div className="flex items-start gap-1.5">
              <Sparkles className="text-amber-500 w-4 h-4 shrink-0 mt-0.5 animate-pulse" />
              <p className="font-bold text-slate-700">{bubbleText}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Mascot Drago */}
      <div 
        id="mascot-drago-graphic"
        onClick={handleTapMascot}
        className="cursor-pointer relative flex items-center justify-center"
      >
        {/* Shadow */}
        <motion.div
          animate={{
            scale: mood === "scanning" ? [1, 1.15, 1] : [1, 1.08, 1],
            opacity: mood === "sad" ? 0.3 : 0.6,
          }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute bottom-[-4px] w-28 h-3 bg-pink-200/50 rounded-full blur-sm"
        />

        {/* Dynamic Vector Mascot */}
        <motion.div
          animate={
            isWaving
              ? { y: [0, -18, 0], rotate: [0, 8, -8, 0] }
              : mood === "cheering"
              ? { y: [0, -25, 0], scale: [1, 1.08, 1], rotate: [0, 15, -15, 0] }
              : mood === "scanning"
              ? { y: [0, -4, 0], scale: [1, 1.02, 1] }
              : mood === "thinking"
              ? { rotate: [0, 4, -4, 0] }
              : mood === "sad"
              ? { y: [0, 3, 0], rotate: [0, -3, 3, 0] }
              : { y: [0, -10, 0] }
          }
          transition={{
            repeat: mood === "cheering" || isWaving ? 1 : Infinity,
            duration: mood === "sad" ? 3.5 : mood === "scanning" ? 1.5 : 2.5,
            ease: "easeInOut",
          }}
          className="w-36 h-36 relative flex items-center justify-center"
        >
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full drop-shadow-[0_8px_16px_rgba(244,63,94,0.35)]"
          >
            <defs>
              {/* Body Gradient */}
              <radialGradient id="bodyGrad" cx="45%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="70%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#9f1239" />
              </radialGradient>
              {/* Scale Gradient */}
              <linearGradient id="scaleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#a3e635" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
            </defs>

            {/* Dragon Fruit Shell / Spikes (Green scale-like flaps) */}
            {/* Top Spikes */}
            <path d="M 100,15 C 90,30 80,45 100,55 C 120,45 110,30 100,15 Z" fill="url(#scaleGrad)" />
            <path d="M 85,25 C 75,40 70,50 88,58 C 100,50 95,35 85,25 Z" fill="url(#scaleGrad)" />
            <path d="M 115,25 C 125,40 130,50 112,58 C 100,50 105,35 115,25 Z" fill="url(#scaleGrad)" />

            {/* Side Spikes (Waving with mood) */}
            <path d="M 50,80 C 40,85 35,95 55,105 C 65,95 60,85 50,80 Z" fill="url(#scaleGrad)" />
            <path d="M 150,80 C 160,85 165,95 145,105 C 135,95 140,85 150,80 Z" fill="url(#scaleGrad)" />
            
            <path d="M 45,115 C 32,120 30,135 52,140 C 60,130 55,120 45,115 Z" fill="url(#scaleGrad)" />
            <path d="M 155,115 C 168,120 170,135 148,140 C 140,130 145,120 155,115 Z" fill="url(#scaleGrad)" />

            {/* Main Rounded Dragon Fruit Body */}
            <path
              d="M 100,45 C 150,45 165,110 155,145 C 145,175 100,185 100,185 C 100,185 55,175 45,145 C 35,110 50,45 100,45 Z"
              fill="url(#bodyGrad)"
            />

            {/* Tiny green body leaf patterns on skin */}
            <path d="M 75,90 C 70,100 80,110 85,95 Z" fill="#4ade80" opacity="0.8" />
            <path d="M 125,90 C 130,100 120,110 115,95 Z" fill="#4ade80" opacity="0.8" />
            <path d="M 100,110 C 92,122 108,122 100,110 Z" fill="#4ade80" opacity="0.8" />
            <path d="M 68,135 C 64,145 74,150 78,138 Z" fill="#4ade80" opacity="0.8" />
            <path d="M 132,135 C 136,145 126,150 122,138 Z" fill="#4ade80" opacity="0.8" />

            {/* Legs & Feet (Wiggle based on mood) */}
            {/* Left Foot */}
            <motion.ellipse
              cx="80"
              cy="186"
              rx="12"
              ry="7"
              fill="#1e293b"
              animate={mood === "cheering" ? { y: [0, -6, 0] } : {}}
              transition={{ repeat: Infinity, duration: 0.6 }}
            />
            {/* Right Foot */}
            <motion.ellipse
              cx="120"
              cy="186"
              rx="12"
              ry="7"
              fill="#1e293b"
              animate={mood === "cheering" ? { y: [0, -6, 0] } : {}}
              transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }}
            />

            {/* Hands / Arms */}
            {/* Left Hand: Waving or raising up */}
            <motion.path
              d={
                mood === "cheering" || isWaving
                  ? "M 52,120 Q 20,80 30,70" // Cheerful high wave
                  : mood === "sad"
                  ? "M 52,120 Q 30,140 35,150" // Sad down
                  : "M 52,120 Q 25,110 30,100" // Normal pose
              }
              fill="none"
              stroke="#e11d48"
              strokeWidth="10"
              strokeLinecap="round"
              animate={isWaving ? { rotate: [0, -15, 15, -15, 0] } : {}}
            />

            {/* Right Hand: Cheering or holding scanning lens */}
            <motion.path
              d={
                mood === "cheering"
                  ? "M 148,120 Q 180,80 170,70" // High five right
                  : mood === "scanning"
                  ? "M 148,120 Q 180,120 170,100" // Holding scanner
                  : "M 148,120 Q 175,110 170,100" // Normal pose
              }
              fill="none"
              stroke="#e11d48"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {/* Custom overlay magnifier/scanner lens in Drago's right hand if scanning */}
            {mood === "scanning" && (
              <g>
                {/* Scanner ray ring */}
                <circle cx="165" cy="95" r="16" fill="rgba(34,211,238,0.2)" stroke="#22d3ee" strokeWidth="2" />
                <line x1="165" y1="95" x2="148" y2="120" stroke="#1e293b" strokeWidth="4" />
                <line x1="165" y1="95" x2="148" y2="120" stroke="#22d3ee" strokeWidth="2" />
              </g>
            )}

            {/* Eyes */}
            {mood === "sad" ? (
              // Sad worried eyes
              <g>
                <path d="M 68,104 Q 78,94 88,104" fill="none" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
                <path d="M 112,104 Q 122,94 132,104" fill="none" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
                {/* Tiny teardrop */}
                <path d="M 66,110 Q 64,125 70,120 Z" fill="#38bdf8" />
              </g>
            ) : mood === "scanning" ? (
              // Focused laser scanning eyes!
              <g>
                <circle cx="78" cy="102" r="9" fill="#0f172a" />
                <circle cx="122" cy="102" r="9" fill="#0f172a" />
                <circle cx="78" cy="102" r="4" fill="#22d3ee" />
                <circle cx="122" cy="102" r="4" fill="#22d3ee" />
                {/* Subtle cyber scan glowing beam emanating from eyes */}
                <path d="M 78,102 L 50,160 L 150,160 L 122,102 Z" fill="rgba(34,211,238,0.15)" stroke="#22d3ee" strokeWidth="0.5" />
              </g>
            ) : (
              // Happy cute eyes
              <g>
                <circle cx="78" cy="102" r="11" fill="#0f172a" />
                <circle cx="122" cy="102" r="11" fill="#0f172a" />
                {/* Pupil sparkles */}
                <circle cx="74" cy="98" r="4" fill="#ffffff" />
                <circle cx="118" cy="98" r="4" fill="#ffffff" />
                <circle cx="82" cy="105" r="2.2" fill="#ffffff" />
                <circle cx="126" cy="105" r="2.2" fill="#ffffff" />
              </g>
            )}

            {/* Blush cheeks */}
            <circle cx="64" cy="116" r="8" fill="#f43f5e" opacity="0.5" />
            <circle cx="136" cy="116" r="8" fill="#f43f5e" opacity="0.5" />

            {/* Mouth */}
            {mood === "sad" ? (
              // Sad curved mouth
              <path d="M 90,126 Q 100,118 110,126" fill="none" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
            ) : mood === "cheering" || mood === "happy" ? (
              // Cute laughing open mouth
              <path d="M 92,118 Q 100,138 108,118 Z" fill="#0f172a" />
            ) : (
              // Happy little line smile
              <path d="M 92,120 Q 100,128 108,120" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            )}
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
