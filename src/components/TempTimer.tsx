import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Thermometer, Clock, HelpCircle, Flame, Snowflake, AlertCircle, Play, Pause, RotateCcw, Volume2, Loader } from "lucide-react";
import { FoodTempInfo } from "../types";

interface TempTimerProps {
  onMascotMessage: (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => void;
}

const COMMON_SAFETY_FOODS = ["Fresh Salmon", "Ground Beef", "Chicken Breast", "Raw Eggs", "Leftover Pizza", "Pasteurized Milk"];

export default function TempTimer({ onMascotMessage }: TempTimerProps) {
  const [foodSearch, setFoodSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [tempInfo, setTempInfo] = useState<FoodTempInfo | null>(null);

  // Timer state
  const [timerDuration, setTimerDuration] = useState(180); // Default 3 minutes (180s)
  const [timeLeft, setTimeLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerType, setTimerType] = useState<"cooking" | "chilling">("cooking");

  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerRunning) {
      setTimerRunning(false);
      handleTimerFinished();
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const handleTimerFinished = () => {
    onMascotMessage(
      `BEEP BEEP! Your ${timerType === "cooking" ? "Cooking" : "Chilling"} timer has finished! Remove the item immediately to protect food security!`,
      "cheering"
    );
    // Play synthesis chime
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance("Timer finished! Food safety alert!");
      utterance.pitch = 1.3;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSearchTemp = async (queryName: string) => {
    if (!queryName) return;
    setLoading(true);
    onMascotMessage(`Checking safe thermal thresholds and holding guidelines for '${queryName}'...`, "scanning");
    try {
      const response = await fetch("/api/gemini/food-temp-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ foodName: queryName })
      });

      if (!response.ok) throw new Error("Temp info fetch failed");
      const data: FoodTempInfo = await response.json();
      setTempInfo(data);
      
      onMascotMessage(
        `Got it! For ${data.foodName}, hot safety is ${data.hotTemp} and cold holding limit is ${data.coldTemp}. Ideal cook time is ${data.cookingTime}. Keep it safe!`,
        "happy"
      );
    } catch (err) {
      console.error(err);
      onMascotMessage("I couldn't fetch thermal details for that item. Try another food name!", "sad");
    } finally {
      setLoading(false);
    }
  };

  const startTimerPreset = (seconds: number, type: "cooking" | "chilling") => {
    setTimerDuration(seconds);
    setTimeLeft(seconds);
    setTimerType(type);
    setTimerRunning(true);
    onMascotMessage(
      `Starting a ${Math.floor(seconds / 60)} minute ${type === "cooking" ? "Cooking" : "Chilling"} countdown. I'll watch the clock for you!`,
      "cheering"
    );
  };

  const toggleTimer = () => {
    setTimerRunning(!timerRunning);
    onMascotMessage(timerRunning ? "Timer paused." : "Watching the clock... ticking down!", "thinking");
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimeLeft(timerDuration);
    onMascotMessage("Timer reset to start position.", "happy");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      
      {/* Search Bar section */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Thermometer className="text-pink-500 animate-pulse" />
            Thermal Guide & Cooking Timer
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Search safe hot holding, cold storage, and standard boiling/cooking times for any food. Keep bacteria at bay.
          </p>
        </div>

        {/* Input */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="e.g. Ground Beef, Salmon, Chicken, Egg Salad..."
              value={foodSearch}
              onChange={(e) => setFoodSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchTemp(foodSearch)}
              className="w-full bg-slate-50 text-slate-800 rounded-2xl pl-11 pr-4 py-3.5 border border-slate-200 focus:outline-none focus:border-pink-500 focus:bg-white text-sm"
            />
            <Search className="absolute left-4 top-4.5 text-slate-400" size={16} />
          </div>
          <button
            id="btn-search-temp"
            onClick={() => handleSearchTemp(foodSearch)}
            disabled={loading || !foodSearch.trim()}
            className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:from-slate-200 disabled:to-slate-300 text-white font-extrabold px-6 py-3.5 rounded-2xl shadow-md shadow-pink-100/50 text-sm shrink-0 transition-all border border-pink-400/25"
          >
            {loading ? <Loader className="animate-spin text-white" size={16} /> : "Search Thresholds"}
          </button>
        </div>

        {/* Common links */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-1">Popular Quick-checks:</span>
          {COMMON_SAFETY_FOODS.map((food, idx) => (
            <button
              key={idx}
              onClick={() => {
                setFoodSearch(food);
                handleSearchTemp(food);
              }}
              className="text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 hover:border-pink-500/30 px-3 py-1.5 rounded-xl transition-colors shadow-sm"
            >
              {food}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Thermometer & FDA specs */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 min-h-[300px] shadow-sm"
              >
                <div className="w-14 h-14 rounded-full bg-pink-50 flex items-center justify-center border border-pink-100 animate-pulse">
                  <Thermometer className="text-pink-500 animate-spin" size={24} />
                </div>
                <div>
                  <p className="text-slate-800 font-bold text-sm">Consulting USDA Safety Tables...</p>
                  <p className="text-xs text-slate-500 mt-1">Retrieving bacterial destruction temperatures and cold inhibition rates from Gemini...</p>
                </div>
              </motion.div>
            ) : tempInfo ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5"
              >
                {/* Result title */}
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">{tempInfo.foodName}</h3>
                    <p className="text-xs text-slate-400 font-medium">Bacterial Proliferation Prevention Chart</p>
                  </div>
                  <Clock className="text-pink-500 w-5 h-5 animate-pulse" />
                </div>

                {/* Hot & Cold split view with gorgeous cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Hot holding/cooking */}
                  <div className="bg-rose-50/50 border border-rose-100 p-4.5 rounded-2xl space-y-2 relative overflow-hidden group shadow-sm">
                    <div className="absolute top-0 right-0 p-2 text-rose-500 opacity-20 group-hover:scale-110 transition-transform">
                      <Flame size={48} />
                    </div>
                    <span className="text-[10px] font-black uppercase text-rose-600 tracking-wider flex items-center gap-1">
                      <Flame size={12} /> Hot Safety Threshold
                    </span>
                    <p className="text-lg font-black text-rose-900">{tempInfo.hotTemp}</p>
                    <p className="text-xs text-rose-700/80">
                      Minimum core temperature required to fully eliminate foodborne pathogens and toxins.
                    </p>
                  </div>

                  {/* Cold holding */}
                  <div className="bg-cyan-50/50 border border-cyan-100 p-4.5 rounded-2xl space-y-2 relative overflow-hidden group shadow-sm">
                    <div className="absolute top-0 right-0 p-2 text-cyan-500 opacity-20 group-hover:scale-110 transition-transform">
                      <Snowflake size={48} />
                    </div>
                    <span className="text-[10px] font-black uppercase text-cyan-600 tracking-wider flex items-center gap-1">
                      <Snowflake size={12} /> Cold Preservation Limit
                    </span>
                    <p className="text-lg font-black text-cyan-900">{tempInfo.coldTemp}</p>
                    <p className="text-xs text-cyan-700/80">
                      Cold storage temperature threshold to slow down enzymatic decay and microbial action.
                    </p>
                  </div>

                </div>

                {/* Cook duration & life duration */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Typical Cook Duration</span>
                    <p className="text-sm font-black text-slate-800 mt-0.5">{tempInfo.cookingTime}</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Fridge Storage Life</span>
                    <p className="text-sm font-black text-slate-800 mt-0.5">{tempInfo.storageLife}</p>
                  </div>
                </div>

                {/* Safety Tips bullets */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <AlertCircle size={14} className="text-pink-500" />
                    Drago's Critical Kitchen Protocols
                  </h4>
                  <ul className="space-y-1.5">
                    {tempInfo.safetyTips.map((tip, i) => (
                      <li key={i} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                        <span className="w-1.5 h-1.5 bg-pink-500 rounded-full mt-1.5 shrink-0" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </motion.div>
            ) : (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3 min-h-[300px] shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-200 text-slate-400">
                  <Thermometer size={18} />
                </div>
                <div className="max-w-xs space-y-1">
                  <p className="text-slate-800 font-bold text-xs">Awaiting Food Search</p>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Enter any protein, milk product, or leftover dish in the search bar above to fetch chemical heat destruction and shelf refrigeration parameters.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Side: Kitchen Timer countdown widget */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider text-pink-600 flex items-center gap-1.5">
                <Clock size={14} />
                Food Security Timer
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                Never leave perishable foods in the danger zone room temperature. Time your boils and fridge-cool downs!
              </p>
            </div>

            {/* Dial interface */}
            <div className="flex flex-col items-center py-4 relative">
              
              <div className="w-36 h-36 rounded-full border-4 border-slate-200 flex flex-col items-center justify-center bg-slate-50 relative shadow-inner">
                {/* Simulated ticking progress circle */}
                <div className="absolute inset-0 rounded-full border-4 border-pink-500/15"></div>
                
                {/* Glow ring when active */}
                {timerRunning && (
                  <div className="absolute inset-[-4px] rounded-full border-4 border-pink-500 animate-ping opacity-15"></div>
                )}

                <span className={`text-[10px] uppercase font-black tracking-widest ${timerType === "cooking" ? "text-pink-600" : "text-cyan-600"}`}>
                  {timerType}
                </span>
                
                <span className="text-2xl font-black text-slate-850 font-mono mt-1">
                  {formatTime(timeLeft)}
                </span>

                <span className="text-[10px] text-slate-450 font-mono mt-1">
                  Goal: {formatTime(timerDuration)}
                </span>
              </div>

              {/* Timer controls */}
              <div className="flex items-center gap-3 mt-5">
                <button
                  onClick={resetTimer}
                  className="p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors shadow-sm"
                  title="Reset Timer"
                >
                  <RotateCcw size={14} />
                </button>

                <button
                  onClick={toggleTimer}
                  className={`px-5 py-2 rounded-2xl text-xs font-black shadow-md transition-all ${
                    timerRunning
                      ? "bg-amber-500 hover:bg-amber-600 text-white"
                      : "bg-pink-500 hover:bg-pink-600 text-white"
                  }`}
                >
                  <span className="flex items-center gap-1">
                    {timerRunning ? <Pause size={12} /> : <Play size={12} />}
                    {timerRunning ? "Pause" : "Start"}
                  </span>
                </button>
              </div>

            </div>

            {/* Cooking Presets */}
            <div className="space-y-1.5">
              <span className="text-[9px] uppercase font-bold text-slate-450">Cooking Presets (Prevent food poisoning):</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => startTimerPreset(180, "cooking")}
                  className="bg-slate-50 hover:bg-slate-100 text-[10px] text-slate-700 p-2 rounded-2xl border border-slate-200 flex items-center justify-between transition-colors shadow-sm"
                >
                  <span>Soft Boiled Egg</span>
                  <span className="font-bold font-mono text-pink-600">3 Min</span>
                </button>
                <button
                  onClick={() => startTimerPreset(480, "cooking")}
                  className="bg-slate-50 hover:bg-slate-100 text-[10px] text-slate-700 p-2 rounded-2xl border border-slate-200 flex items-center justify-between transition-colors shadow-sm"
                >
                  <span>Fish Sterilize</span>
                  <span className="font-bold font-mono text-pink-600">8 Min</span>
                </button>
                <button
                  onClick={() => startTimerPreset(720, "cooking")}
                  className="bg-slate-50 hover:bg-slate-100 text-[10px] text-slate-700 p-2 rounded-2xl border border-slate-200 flex items-center justify-between transition-colors shadow-sm"
                >
                  <span>Poultry Sterilize</span>
                  <span className="font-bold font-mono text-pink-600">12 Min</span>
                </button>
                <button
                  onClick={() => startTimerPreset(120, "chilling")}
                  className="bg-slate-50 hover:bg-slate-100 text-[10px] text-slate-700 p-2 rounded-2xl border border-slate-200 flex items-center justify-between transition-colors shadow-sm"
                >
                  <span>Quick Chill Leftovers</span>
                  <span className="font-bold font-mono text-cyan-600">2 Min</span>
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
