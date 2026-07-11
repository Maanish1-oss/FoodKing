import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Newspaper, Lightbulb, Star, MessageSquare, Send, ShieldCheck, Heart, AlertTriangle, Loader, CheckCircle2 } from "lucide-react";
import { FoodNews, FoodFact, UserProfile } from "../types";

interface FoodDashboardProps {
  userProfile: UserProfile;
  streak: number;
  onMascotMessage: (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => void;
}

export default function FoodDashboard({ userProfile, streak, onMascotMessage }: FoodDashboardProps) {
  const [news, setNews] = useState<FoodNews[]>([]);
  const [facts, setFacts] = useState<FoodFact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeFactIdx, setActiveFactIdx] = useState(0);

  // Feedback states
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  useEffect(() => {
    fetchNewsAndFacts();
  }, []);

  const fetchNewsAndFacts = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/food-news-facts");
      if (response.ok) {
        const data = await response.json();
        setNews(data.news || []);
        setFacts(data.facts || []);
      }
    } catch (err) {
      console.error("Failed to load news/facts:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNextFact = () => {
    if (facts.length > 0) {
      setActiveFactIdx((prev) => (prev + 1) % facts.length);
    }
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    
    setFeedbackSubmitted(true);
    onMascotMessage(
      `Aww, thank you so much! Your ${rating}-star feedback is logged in the castle registry. Drago will keep cooking up upgrades!`,
      "cheering"
    );

    setTimeout(() => {
      setFeedbackText("");
      setFeedbackSubmitted(false);
    }, 4000);
  };

  const filteredNews = selectedCategory === "all" 
    ? news 
    : news.filter((n) => n.category === selectedCategory);

  return (
    <div className="space-y-6">
      
      {/* Banner / Interactive Greetings */}
      <div className="relative overflow-hidden bg-gradient-to-r from-rose-950/40 via-slate-900/40 to-slate-900/60 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl">
        <div className="absolute right-[-40px] top-[-40px] w-48 h-48 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 bottom-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-[10px] uppercase font-black text-rose-400 tracking-wider flex items-center justify-center md:justify-start gap-1">
              <Sparkles className="animate-spin text-amber-400" size={12} style={{ animationDuration: "8s" }} />
              Active Surveillance Shield Enabled
            </span>
            <h2 className="text-2xl font-black text-white">
              Hello, {userProfile.name || "Food Guardian"}!
            </h2>
            <p className="text-xs text-slate-400 max-w-md leading-normal">
              FoodKing is fully calibrated. Barcode engines are optimized for {userProfile.healthIssues.length > 0 ? `${userProfile.healthIssues.join(", ")} triggers` : "general preservatives audit"}.
            </p>
          </div>

          {/* Quick status badge */}
          <div className="flex gap-3 bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-850 shadow-inner shrink-0">
            <div className="text-center border-r border-slate-800 pr-3">
              <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">Health Score</span>
              <span className="text-sm font-black text-emerald-400 font-mono">100%</span>
            </div>
            <div className="text-center pl-1">
              <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">Active Shield</span>
              <span className="text-xs font-bold text-slate-200 flex items-center gap-0.5">
                <ShieldCheck size={12} className="text-rose-400" /> Auto
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* News Column */}
        <div className="lg:col-span-8 bg-slate-900/40 rounded-2xl p-5 border border-slate-800/80 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
              <Newspaper size={14} />
              Food Security Intelligence
            </h3>
            
            {/* News Filter Pills */}
            <div className="flex gap-1 overflow-x-auto max-w-full">
              {["all", "safety", "recall", "innovations"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-[9px] font-bold uppercase px-2.5 py-1 rounded transition-colors ${
                    selectedCategory === cat
                      ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                      : "bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
                <Loader className="animate-spin text-rose-500" size={24} />
                <span className="text-xs">Fetching global food recall logs...</span>
              </div>
            ) : filteredNews.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-3"
              >
                {filteredNews.map((n) => (
                  <div key={n.id} className="bg-slate-950/40 hover:bg-slate-950/70 border border-slate-850 p-3 rounded-xl transition-all flex gap-3 items-start">
                    <div className="p-1 rounded-lg bg-rose-500/10 text-rose-400 mt-0.5 shrink-0">
                      {n.category === "recall" ? <AlertTriangle size={14} /> : <Newspaper size={14} />}
                    </div>
                    <div className="leading-snug">
                      <div className="flex items-center gap-2">
                        <span className="text-[8px] uppercase font-black bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.2 rounded">
                          {n.source}
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono">{n.date}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-200 mt-1 leading-normal">{n.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-1 leading-normal">{n.summary}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : (
              <p className="text-xs text-slate-500 italic py-6 text-center">No news entries matches this filter.</p>
            )}
          </AnimatePresence>
        </div>

        {/* Facts Carousel & Feedback Form Column */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Quick Facts Carousel */}
          <div className="bg-slate-900/40 rounded-2xl p-5 border border-slate-800/80 shadow-md space-y-4">
            <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
              <h3 className="font-bold text-white text-xs uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <Lightbulb size={14} />
                Daily Food Facts
              </h3>
              <button
                onClick={handleNextFact}
                className="text-[10px] text-rose-400 hover:text-rose-300 font-bold"
              >
                Next Fact
              </button>
            </div>

            <AnimatePresence mode="wait">
              {loading ? (
                <div className="py-6 text-center text-slate-600 text-xs">Consulting facts deck...</div>
              ) : facts.length > 0 ? (
                <motion.div
                  key={activeFactIdx}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl min-h-[110px] flex flex-col justify-between"
                >
                  <p className="text-xs text-slate-300 leading-relaxed italic">
                    "{facts[activeFactIdx]?.fact}"
                  </p>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-900/60">
                    <span className="text-[9px] uppercase font-bold text-rose-400 tracking-wider">
                      Category: {facts[activeFactIdx]?.category}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {activeFactIdx + 1} / {facts.length}
                    </span>
                  </div>
                </motion.div>
              ) : (
                <p className="text-xs text-slate-600 italic py-4">No facts fetched.</p>
              )}
            </AnimatePresence>
          </div>

          {/* Dynamic Feedback block */}
          <div className="bg-slate-900/40 rounded-2xl p-5 border border-slate-800/80 shadow-md space-y-4">
            <div className="border-b border-slate-800 pb-2 flex items-center gap-1.5 text-rose-400">
              <MessageSquare size={14} />
              <h3 className="font-bold text-white text-xs uppercase tracking-wider">Mascot Feedback</h3>
            </div>

            <AnimatePresence mode="wait">
              {feedbackSubmitted ? (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-4 text-center space-y-2 py-6"
                >
                  <CheckCircle2 className="text-emerald-400 mx-auto w-8 h-8 animate-bounce" />
                  <p className="text-xs font-black text-slate-100">Feedback Transmitted!</p>
                  <p className="text-[10px] text-slate-400">Drago is cheering and reading your recommendations!</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSendFeedback} className="space-y-3.5">
                  <p className="text-xs text-slate-400 leading-normal">
                    Help us grow FoodKing! How much do you like Drago's food security assistance? Leave a rating:
                  </p>

                  {/* Stars select */}
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setRating(val)}
                        className="transition-transform hover:scale-110 p-0.5"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            val <= rating ? "text-amber-400 fill-amber-400" : "text-slate-600"
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  {/* Comment block */}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      required
                      placeholder="Comment for Drago..."
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      className="w-full bg-slate-950 text-slate-100 text-xs rounded-xl px-3 py-2 border border-slate-800 focus:outline-none focus:border-rose-500"
                    />
                    <button
                      type="submit"
                      className="bg-rose-500 hover:bg-rose-600 text-slate-950 p-2 rounded-xl shrink-0 transition-colors"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                </form>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>
    </div>
  );
}
