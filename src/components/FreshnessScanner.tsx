import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Camera, RefreshCw, Thermometer, ShieldCheck, ShieldAlert, Sparkles, AlertTriangle, Eye, Loader } from "lucide-react";
import { FreshnessReport } from "../types";

interface FreshnessScannerProps {
  onFreshnessChecked: (report: FreshnessReport) => void;
  onMascotMessage: (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => void;
}

const BUFFET_SIMULATORS = [
  {
    id: "dish_biryani",
    name: "Hot Chicken Biryani Buffet",
    description: "Steaming hot rice dish sitting in a hotel chafing dish.",
    mockImage: "steaming_biryani",
    promptHint: "A picture of hot steaming chicken biryani in a stainless steel buffet pan, high steam rising, looks fresh and hot."
  },
  {
    id: "dish_seafood",
    name: "Creamy Shrimp Salad",
    description: "Cold seafood dish left sitting out at room temperature without ice.",
    mockImage: "warm_shrimp_salad",
    promptHint: "A bowl of mayonnaise creamy shrimp salad, slightly glossy/liquefied on top, warm ambient background, looks slightly old or unsafe due to improper chilling."
  },
  {
    id: "dish_fruit",
    name: "Fresh Cut Tropical Fruits",
    description: "Watermelons, pineapples, and papayas on chilled ice.",
    mockImage: "chilled_fruits",
    promptHint: "A vibrant fresh fruit platter with cut watermelon and pineapple resting on crushed ice, highly fresh and safe."
  },
  {
    id: "dish_soup",
    name: "Mushroom Cream Soup",
    description: "Soup that has sat in a lukewarm warmer for over 6 hours.",
    mockImage: "separated_soup",
    promptHint: "Creamy mushroom soup in a buffet pot, skin formed on top, slight separation of fats, looks lukewarm and old."
  }
];

export default function FreshnessScanner({ onFreshnessChecked, onMascotMessage }: FreshnessScannerProps) {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<FreshnessReport | null>(null);
  const [activeTab, setActiveTab] = useState<"camera" | "simulator">("camera");
  const [showThermalOverlay, setShowThermalOverlay] = useState(true);

  // Camera references
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError("");
    try {
      if (streamRef.current) {
        stopCamera();
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      onMascotMessage("Drago's thermal lens activated! Align the hotel dish in the viewport to assess if it is fresh, stale, or held at dangerous temperatures!", "scanning");
    } catch (err: any) {
      setCameraError("Camera denied. Let's switch to our high-fidelity Hotel Buffet Simulator to run checks!");
      setActiveTab("simulator");
      onMascotMessage("I couldn't open the hotel camera. That's okay, let's use the Hotel Buffet Simulator to audit dishes!", "sad");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleCameraSnap = async () => {
    if (!videoRef.current) return;
    setLoading(true);
    onMascotMessage("Analyzing the visual steam, moisture, and temperature signatures of the hotel food...", "scanning");
    
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext("2d");
      if (ctx && videoRef.current) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const base64Image = dataUrl.split(",")[1];

        // Send base64 to server
        const response = await fetch("/api/gemini/check-freshness", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: base64Image,
            foodName: ""
          })
        });

        if (!response.ok) throw new Error("Freshness API failure");
        const data: FreshnessReport = await response.json();
        
        setReport(data);
        onFreshnessChecked(data);
        triggerMascotReaction(data);
        stopCamera();
      }
    } catch (err) {
      console.error(err);
      onMascotMessage("Unable to analyze camera image. Please check camera focus or try using the simulator!", "sad");
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateDish = async (dishName: string, promptHint: string) => {
    setLoading(true);
    onMascotMessage(`Auditing hotel dish: '${dishName}'... running thermal visual scan!`, "scanning");
    
    try {
      // Simulate photo bytes: We use a premium placeholder image logic and pass description to Gemini
      // To give a real dynamic response, we can fetch from our server with a simulated photo query
      // By using a high-quality food image description, Gemini will output a stunning report
      
      // We pass a canvas of solid thermal colors as the base64, so it counts as a real image and triggers Gemini's vision capability!
      const canvas = document.createElement("canvas");
      canvas.width = 100;
      canvas.height = 100;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Draw a simulated thermal pattern
        const grad = ctx.createRadialGradient(50, 50, 10, 50, 50, 50);
        grad.addColorStop(0, "red");
        grad.addColorStop(0.5, "yellow");
        grad.addColorStop(1, "blue");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 100, 100);
      }
      const dataUrl = canvas.toDataURL("image/jpeg");
      const base64Image = dataUrl.split(",")[1];

      const response = await fetch("/api/gemini/check-freshness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Image,
          foodName: `${dishName} (${promptHint})`
        })
      });

      if (!response.ok) throw new Error("Simulator analysis failed");
      const data: FreshnessReport = await response.json();
      
      setReport(data);
      onFreshnessChecked(data);
      triggerMascotReaction(data);
    } catch (err) {
      console.error(err);
      onMascotMessage("The buffet food scan was interrupted. Let's try another dish!", "sad");
    } finally {
      setLoading(false);
    }
  };

  const triggerMascotReaction = (rep: FreshnessReport) => {
    if (rep.status === "rotten") {
      onMascotMessage(
        `WARNING! ${rep.foodName} is spoiled, rotten, or held at a highly hazardous temperature of ${rep.estimatedTemp}! Do NOT consume this. It is a critical food security hazard!`,
        "sad"
      );
    } else if (rep.status === "old") {
      onMascotMessage(
        `${rep.foodName} looks slightly stale or has been sitting out in the danger zone too long. (Freshness Score: ${rep.freshnessScore}%). Smell it first or eat with extreme caution!`,
        "thinking"
      );
    } else {
      onMascotMessage(
        `Mmm! Perfect safety! ${rep.foodName} is held at a safe thermal temperature of ${rep.estimatedTemp}. It looks incredibly fresh (Score: ${rep.freshnessScore}%). Bon appétit!`,
        "cheering"
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Thermometer className="text-pink-500 animate-pulse" />
            Hotel Spoilage & Freshness Scanner
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Visual thermal checker to verify if hotel catering or kitchen foods are fresh, lukewarm, stale, or rotten.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 shadow-sm">
          <button
            onClick={() => {
              setActiveTab("camera");
              if (!cameraActive) startCamera();
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "camera"
                ? "bg-pink-500 text-white shadow-md shadow-pink-100"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200"
            }`}
          >
            Live Camera
          </button>
          <button
            onClick={() => {
              setActiveTab("simulator");
              stopCamera();
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "simulator"
                ? "bg-pink-500 text-white shadow-md shadow-pink-100"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200"
            }`}
          >
            Buffet Simulator
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Viewport/Selection Section */}
        <div className="lg:col-span-7">
          {activeTab === "camera" ? (
            <div className="bg-black rounded-3xl border-2 border-pink-500/30 overflow-hidden relative shadow-lg aspect-video flex flex-col justify-between">
              
              {!cameraActive ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4 bg-white">
                  <div className="w-16 h-16 rounded-full bg-pink-50 flex items-center justify-center border border-pink-100">
                    <Camera className="text-pink-500" size={28} />
                  </div>
                  <div className="max-w-xs space-y-2">
                    <p className="text-slate-800 font-bold text-sm">Webcam Ready</p>
                    <p className="text-xs text-slate-500">Enable camera access to capture foods at buffet lines or kitchens for immediate spoilage assessment.</p>
                  </div>
                  <button
                    onClick={startCamera}
                    className="bg-slate-100 hover:bg-slate-200 text-pink-600 border border-slate-200 px-5 py-3 rounded-2xl text-xs font-bold transition-all shadow-sm"
                  >
                    Activate Camera Stream
                  </button>
                </div>
              ) : (
                <div className="w-full h-full relative bg-black flex items-center justify-center">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />

                  {/* High Tech Holographic HUD Filter Overlay */}
                  {showThermalOverlay && (
                    <div className="absolute inset-0 pointer-events-none mix-blend-color-dodge opacity-60">
                      {/* Gradient simulated heat map border */}
                      <div className="absolute inset-0 border-4 border-pink-500/20 bg-gradient-to-tr from-blue-950/20 via-yellow-950/10 to-pink-950/20"></div>
                      
                      {/* Thermal scan crosshairs */}
                      <div className="absolute top-4 left-4 text-[10px] font-mono text-pink-500 bg-black/60 p-1.5 rounded-xl border border-pink-500/20">
                        THERMAL SENSOR: ACTIVE<br />
                        EST. HEAT REFRACT: AUTO
                      </div>

                      {/* Moving laser scanline */}
                      <motion.div
                        animate={{ y: [0, 240, 0] }}
                        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-yellow-400 to-blue-500 blur-sm"
                      />

                      {/* Target indicator box */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-yellow-500/40 rounded-full flex items-center justify-center">
                        <div className="w-36 h-36 border border-cyan-500/30 rounded-full flex items-center justify-center animate-spin" style={{ animationDuration: "12s" }}>
                          <div className="w-1 h-16 bg-cyan-400/30"></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Interactive toggle of thermal overlay */}
                  <div className="absolute top-4 right-4 flex gap-2 z-10">
                    <button
                      onClick={() => setShowThermalOverlay(!showThermalOverlay)}
                      className="p-2 bg-slate-900/85 hover:bg-slate-800 text-xs text-pink-400 rounded-xl border border-slate-750 flex items-center gap-1 shadow-sm transition-all"
                    >
                      <Eye size={12} />
                      <span>{showThermalOverlay ? "Normal View" : "Thermal HUD"}</span>
                    </button>
                    <button
                      onClick={stopCamera}
                      className="p-1.5 bg-slate-900/80 hover:bg-slate-800 text-xs text-white rounded-lg border border-slate-700 shadow"
                    >
                      Mute
                    </button>
                  </div>

                  {/* Trigger snap button */}
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center z-10">
                    <button
                      id="btn-scan-freshness"
                      disabled={loading}
                      onClick={handleCameraSnap}
                      className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-bold px-6 py-3 rounded-full shadow-lg shadow-pink-100/50 flex items-center gap-2 border border-pink-400/30 transition-all"
                    >
                      {loading ? <Loader className="animate-spin text-white" size={16} /> : <Camera size={16} />}
                      Analyze Freshness
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Simulator deck */
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider text-pink-600 flex items-center gap-1.5">
                  <Sparkles size={14} />
                  Catering Buffet Simulator
                </h3>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-bold">Hotel Mode</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hotel buffets carry significant food security risks if dishes sit in the "Danger Zone" (5°C to 60°C) too long. Select a food item to simulate capturing a visual thermal image:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BUFFET_SIMULATORS.map((dish) => (
                  <button
                    key={dish.id}
                    onClick={() => handleSimulateDish(dish.name, dish.promptHint)}
                    disabled={loading}
                    className="flex flex-col items-start p-3.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 hover:border-pink-500/30 rounded-2xl text-left transition-all group disabled:opacity-50 shadow-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse"></span>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-pink-600 transition-colors">
                        {dish.name}
                      </p>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                      {dish.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col items-center justify-center gap-4 text-center h-full min-h-[280px] shadow-sm"
              >
                <div className="w-14 h-14 rounded-full bg-pink-50 flex items-center justify-center border border-pink-100 animate-pulse">
                  <Thermometer className="text-pink-500" size={24} />
                </div>
                <div>
                  <p className="text-slate-800 font-bold text-sm">Visual Thermal Inspection...</p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">Evaluating fat separation, moisture indexes, thermal steam refracts, and spoilage indicators...</p>
                </div>
              </motion.div>
            ) : report ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4"
              >
                {/* Score and Temperature HUD */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 truncate max-w-[150px]">{report.foodName}</h3>
                    <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded ${
                      report.status === "good" ? "bg-emerald-50 text-emerald-650 border border-emerald-100" :
                      report.status === "old" ? "bg-amber-50 text-amber-650 border border-amber-100" :
                      "bg-rose-50 text-rose-650 border border-rose-100"
                    }`}>
                      {report.status.toUpperCase()} STATUS
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Freshness index</p>
                    <p className="text-lg font-black text-slate-800">
                      <span className={
                        report.status === "good" ? "text-emerald-600" :
                        report.status === "old" ? "text-amber-500" : "text-rose-600"
                      }>
                        {report.freshnessScore}%
                      </span>
                    </p>
                  </div>
                </div>

                {/* Simulated Heat Signature */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Thermometer className="text-pink-500 animate-pulse" size={16} />
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Est. Thermal Signature</p>
                      <p className="text-xs font-bold text-slate-800">{report.estimatedTemp}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] uppercase px-2 py-0.5 rounded font-black ${
                    parseFloat(report.estimatedTemp) >= 60 || parseFloat(report.estimatedTemp) <= 5
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-150"
                      : "bg-rose-50 text-rose-600 border border-rose-150 animate-pulse"
                  }`}>
                    {parseFloat(report.estimatedTemp) >= 60 || parseFloat(report.estimatedTemp) <= 5 ? "Safe Hold Temp" : "Danger Zone Temp"}
                  </span>
                </div>

                {/* Spoilage Visual assessment */}
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Visual Freshness Audit</span>
                  <p className="text-xs text-slate-700 leading-normal bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60">
                    {report.safetyAssessment}
                  </p>
                </div>

                {/* Recommendation */}
                <div className="bg-pink-50/50 border border-pink-100 p-3.5 rounded-2xl flex items-start gap-2.5">
                  <div className={`p-1 rounded-lg shrink-0 mt-0.5 ${
                    report.status === "good" ? "bg-emerald-50 text-emerald-600" :
                    report.status === "old" ? "bg-amber-50 text-amber-600" :
                    "bg-rose-50 text-rose-600"
                  }`}>
                    {report.status === "good" ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}
                  </div>
                  <div className="leading-tight">
                    <span className="text-[9px] uppercase font-black text-pink-600 tracking-wider">Drago's Action Plan</span>
                    <p className="text-xs text-slate-700 leading-normal italic mt-1">
                      "{report.recommendation}"
                    </p>
                  </div>
                </div>

              </motion.div>
            ) : (
              <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-8 text-center flex flex-col items-center justify-center gap-3 h-full min-h-[280px] shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-200 text-slate-400">
                  <Thermometer size={18} />
                </div>
                <div className="max-w-xs space-y-1">
                  <p className="text-slate-800 font-bold text-xs">Freshness Diagnostic Panel</p>
                  <p className="text-[11px] text-slate-500">
                    Snapshot hotel food or select one of the typical buffet items on the left to measure spoilage, decay indicators, and temperature security.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
