import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Camera, Sparkles, AlertTriangle, CheckCircle, Search, ShieldAlert, ListFilter, HelpCircle, Loader } from "lucide-react";
import { BarcodeProduct, UserProfile } from "../types";

interface BarcodeScannerProps {
  userProfile: UserProfile;
  onScanCompleted: (product: BarcodeProduct) => void;
  onMascotMessage: (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => void;
}

const PRESET_PRODUCTS = [
  { barcode: "400123456789", name: "Zesty Cola Zero", category: "Diet Soda" },
  { barcode: "880987654321", name: "Spicy Volcano Instant Ramen", category: "Noodles" },
  { barcode: "360012345612", name: "Probiotic Berry Greek Yogurt", category: "Dairy Product" },
  { barcode: "750123456789", name: "Choco-Fudge Delight Cookies", category: "Snacks" },
  { barcode: "012000045611", name: "Golden Crisp Salted Potato Chips", category: "Snacks" },
  { barcode: "501234567890", name: "Pure Almond Breeze Milk", category: "Dairy/Nut Alternative" },
];

export default function BarcodeScanner({ userProfile, onScanCompleted, onMascotMessage }: BarcodeScannerProps) {
  const [barcodeInput, setBarcodeInput] = useState("");
  const [productNameInput, setProductNameInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<BarcodeProduct | null>(null);
  
  // Camera variables
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraLoading, setCameraLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError("");
    setCameraLoading(true);
    try {
      if (streamRef.current) {
        stopCamera();
      }
      const constraints = {
        video: { facingMode: "environment" },
        audio: false
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setShowCamera(true);
      onMascotMessage("Drago's lens is open! Center any supermarket item, and let's check what preservatives are hiding inside!", "scanning");
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError("Camera permission denied or unavailable. Please use manual entry or the Preset simulator below!");
      onMascotMessage("Oh no! I couldn't open the camera. Feel free to use the Preset Simulator below, it's just as fast!", "sad");
    } finally {
      setCameraLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const captureFrameAndScan = async () => {
    if (!videoRef.current) return;
    setLoading(true);
    onMascotMessage("Analyzing the product packaging... scanning for chemical preservatives!", "scanning");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext("2d");
      if (ctx && videoRef.current) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const base64Image = dataUrl.split(",")[1];

        const response = await fetch("/api/gemini/scan-product", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: base64Image,
            healthIssues: userProfile.healthIssues
          })
        });

        if (!response.ok) throw new Error("Product scanning API failed");
        const product: BarcodeProduct = await response.json();
        
        setScanResult(product);
        onScanCompleted(product);
        triggerMascotReaction(product);
        stopCamera();
      }
    } catch (error: any) {
      console.error(error);
      onMascotMessage("I had trouble recognizing that. Let's try typing the product details manually!", "sad");
    } finally {
      setLoading(false);
    }
  };

  const handleManualScan = async (barcode: string, name?: string) => {
    if (!barcode && !name) return;
    setLoading(true);
    onMascotMessage(`Checking my database for '${name || barcode}'... analyzing chemical ratings!`, "scanning");
    try {
      const response = await fetch("/api/gemini/scan-product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barcode,
          name,
          healthIssues: userProfile.healthIssues
        })
      });

      if (!response.ok) throw new Error("API analysis failed");
      const product: BarcodeProduct = await response.json();
      setScanResult(product);
      onScanCompleted(product);
      triggerMascotReaction(product);
    } catch (error) {
      console.error(error);
      onMascotMessage("Could not scan that product. Please verify internet connection or try again!", "sad");
    } finally {
      setLoading(false);
    }
  };

  const triggerMascotReaction = (product: BarcodeProduct) => {
    const matchedWarnings = product.healthWarnings && product.healthWarnings.length > 0;
    
    if (product.rating === "red") {
      onMascotMessage(
        `Alert! ${product.name} contains chemicals flagged as bad for you! ${matchedWarnings ? "It clashes with your " + userProfile.healthIssues.join(", ") + "!" : "Take caution!"} Safety score is ${product.safetyScore}/100.`,
        "sad"
      );
    } else if (product.rating === "yellow") {
      onMascotMessage(
        `${product.name} is a moderate choice (Score: ${product.safetyScore}). It contains some preservatives like ${product.preservatives.slice(0, 2).join(", ") || "additives"}. Consume in moderation!`,
        "thinking"
      );
    } else {
      onMascotMessage(
        `Incredible! ${product.name} passed our safety audit with a pristine score of ${product.safetyScore}/100! It is safe and perfectly healthy for you!`,
        "cheering"
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header section with scanner action */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-slate-800/80 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Camera className="text-rose-500" />
            Supermarket Food Audit
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real camera vision scanner. Analyzes ingredients, acidity regulators, preservatives, and alerts based on personal health profile.
          </p>
        </div>
        
        <div className="flex gap-2 shrink-0">
          {!showCamera ? (
            <button
              id="btn-open-camera"
              onClick={startCamera}
              className="bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg hover:shadow-rose-500/20 transition-all flex items-center gap-2 text-sm"
            >
              <Camera size={18} />
              Open Camera Scanner
            </button>
          ) : (
            <button
              id="btn-close-camera"
              onClick={stopCamera}
              className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-4 py-2.5 rounded-xl border border-slate-700 text-sm transition-all"
            >
              Cancel Camera
            </button>
          )}
        </div>
      </div>

      {/* Camera Live Stream Window */}
      <AnimatePresence>
        {showCamera && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-slate-950 rounded-2xl border-2 border-rose-500/40 relative shadow-2xl"
          >
            <div className="relative aspect-video max-w-2xl mx-auto flex items-center justify-center bg-black">
              {cameraLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 text-rose-500 gap-2 z-10">
                  <Loader className="animate-spin" size={32} />
                  <span className="text-sm font-semibold">Warming up camera...</span>
                </div>
              )}
              
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Scanning crosshair HUD overlay */}
              <div className="absolute inset-0 pointer-events-none border-[16px] border-slate-950/40 flex items-center justify-center">
                <div className="w-56 h-36 border-2 border-dashed border-rose-500/60 rounded-xl relative flex items-center justify-center">
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-rose-500"></div>
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-rose-500"></div>
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-rose-500"></div>
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-rose-500"></div>
                  
                  {/* Animated scanner laser bar */}
                  <motion.div
                    animate={{ y: [-50, 50, -50] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                    className="absolute left-0 right-0 h-1 bg-cyan-400 shadow-[0_0_8px_#22d3ee] w-full"
                  />
                  
                  <span className="text-[10px] uppercase font-semibold text-cyan-400 bg-slate-950/80 px-2 py-0.5 rounded-full absolute bottom-2 shadow">
                    Align Product Label
                  </span>
                </div>
              </div>

              {/* Take snapshot trigger */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center z-10">
                <button
                  id="btn-capture-scan"
                  disabled={loading}
                  onClick={captureFrameAndScan}
                  className="bg-rose-500 hover:bg-rose-600 disabled:bg-slate-700 text-white font-bold px-6 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-rose-950 transition-all border border-rose-400/30"
                >
                  {loading ? <Loader className="animate-spin" size={16} /> : <Camera size={16} />}
                  Capture & Analyze
                </button>
              </div>
            </div>
            
            {cameraError && (
              <div className="p-4 bg-rose-950/40 border-t border-rose-800 text-rose-300 text-xs text-center font-medium">
                {cameraError}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preset Product Simulator & Manual Search Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Simulator list */}
        <div className="lg:col-span-4 bg-slate-900/40 rounded-2xl p-5 border border-slate-800/80 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-1.5 text-rose-400">
              <Sparkles size={14} />
              Simulator Deck
            </h3>
            <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-semibold">6 Scenarios</span>
          </div>
          
          <p className="text-xs text-slate-400 leading-relaxed">
            No physical product nearby? Pick a predefined scenario to test Drago's food chemical scanner and see matched allergies:
          </p>

          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
            {PRESET_PRODUCTS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleManualScan(p.barcode, p.name)}
                disabled={loading}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/60 text-left transition-all hover:border-rose-500/40 group disabled:opacity-50"
              >
                <div className="truncate pr-2">
                  <p className="text-xs font-bold text-slate-100 group-hover:text-rose-400 transition-colors truncate">
                    {p.name}
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">BC: {p.barcode}</p>
                </div>
                <span className="text-[9px] uppercase font-semibold bg-rose-950/40 text-rose-400 px-2 py-0.5 rounded-md border border-rose-900/30 shrink-0">
                  {p.category}
                </span>
              </button>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-4 space-y-2">
            <h4 className="text-xs font-semibold text-slate-300">Custom Manual Check</h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Product name or Barcode..."
                value={productNameInput}
                onChange={(e) => setProductNameInput(e.target.value)}
                className="w-full bg-slate-950 text-xs rounded-lg px-2.5 py-1.5 border border-slate-800 focus:outline-none focus:border-rose-500"
              />
              <button
                onClick={() => handleManualScan("", productNameInput)}
                disabled={loading || !productNameInput.trim()}
                className="bg-slate-800 hover:bg-slate-700 text-rose-400 p-1.5 rounded-lg border border-slate-700 shrink-0 transition-all disabled:opacity-40"
                title="Search Food Name"
              >
                <Search size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Scan Results Panel */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-slate-900/30 rounded-2xl border border-slate-800/80 p-12 flex flex-col items-center justify-center gap-4 text-center h-full min-h-[350px]"
              >
                <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/30 relative">
                  <Loader className="animate-spin text-rose-500" size={28} />
                  <div className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400 animate-spin" style={{ animationDuration: "12s" }}></div>
                </div>
                <div className="space-y-1 max-w-sm">
                  <p className="text-slate-100 font-bold text-base">Running Biochemical Analysis...</p>
                  <p className="text-xs text-slate-400">Gemini AI is parsing preservatives, listing acidity regulators, and matching against: "{userProfile.healthIssues.join(", ") || "No health issues"}"</p>
                </div>
              </motion.div>
            ) : scanResult ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-slate-900/60 rounded-2xl border border-slate-800/80 p-5 shadow-2xl space-y-6"
              >
                {/* Result header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-bold">
                      Barcode Verified: {scanResult.barcode || "Captured Label"}
                    </span>
                    <h3 className="text-2xl font-black text-white mt-1">{scanResult.name}</h3>
                    <p className="text-xs text-slate-400">{scanResult.brand}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Safety Index</p>
                      <p className="text-xl font-black font-mono text-white">
                        <span className={
                          scanResult.rating === "green" ? "text-emerald-400" :
                          scanResult.rating === "yellow" ? "text-amber-400" : "text-rose-500"
                        }>
                          {scanResult.safetyScore}
                        </span>
                        <span className="text-slate-500 text-xs">/100</span>
                      </p>
                    </div>

                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-lg ${
                      scanResult.rating === "green" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" :
                      scanResult.rating === "yellow" ? "bg-amber-500/10 border-amber-500/30 text-amber-400" :
                      "bg-rose-500/10 border-rose-500/30 text-rose-500"
                    }`}>
                      {scanResult.rating === "green" ? <CheckCircle size={24} /> :
                       scanResult.rating === "yellow" ? <AlertTriangle size={24} /> :
                       <ShieldAlert size={24} />}
                    </div>
                  </div>
                </div>

                {/* Health Trigger Panel */}
                {scanResult.healthWarnings && scanResult.healthWarnings.length > 0 && (
                  <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-3.5 flex items-start gap-3">
                    <AlertTriangle className="text-rose-500 shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="text-xs font-black text-rose-300 uppercase tracking-wide">HEALTH WARNING FOR {userProfile.name.toUpperCase()}</p>
                      <ul className="list-disc pl-4 text-xs text-rose-200 mt-1 space-y-1">
                        {scanResult.healthWarnings.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Chemical Stacks Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-950/50 rounded-xl p-3.5 border border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Preservatives found</span>
                    <p className="text-xs text-slate-100 font-semibold mt-1">
                      {scanResult.preservatives && scanResult.preservatives.length > 0
                        ? scanResult.preservatives.join(", ")
                        : "No chemical preservatives detected!"}
                    </p>
                  </div>
                  <div className="bg-slate-950/50 rounded-xl p-3.5 border border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Acidity Regulators found</span>
                    <p className="text-xs text-slate-100 font-semibold mt-1">
                      {scanResult.acidityRegulators && scanResult.acidityRegulators.length > 0
                        ? scanResult.acidityRegulators.join(", ")
                        : "No chemical acidity regulators detected!"}
                    </p>
                  </div>
                </div>

                {/* Drago's Verdict summary block */}
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-3">
                  <div className="w-2.5 h-10 bg-gradient-to-b from-rose-500 to-amber-500 rounded shrink-0"></div>
                  <div>
                    <span className="text-[9px] uppercase font-black text-rose-400 tracking-wider block">Drago's Feed Verdict</span>
                    <p className="text-xs text-slate-200 leading-relaxed italic mt-0.5">
                      "{scanResult.summary}"
                    </p>
                  </div>
                </div>

                {/* Full Ingredients Grid */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Acidity & Preservative Severity Grid</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                    {scanResult.detailedRatings && scanResult.detailedRatings.map((item, idx) => (
                      <div key={idx} className="bg-slate-900 border border-slate-800/80 rounded-xl p-2.5 flex items-start gap-2.5">
                        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          item.rating === "good" ? "bg-emerald-500 shadow-[0_0_6px_#10b981]" :
                          item.rating === "neutral" ? "bg-amber-400 shadow-[0_0_6px_#f59e0b]" :
                          "bg-rose-500 shadow-[0_0_6px_#f43f5e]"
                        }`} />
                        <div className="leading-tight">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-slate-200">{item.name}</span>
                            <span className="text-[9px] uppercase px-1.5 py-0.2 bg-slate-800 text-slate-400 rounded border border-slate-700">
                              {item.type.replace("_", " ")}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-slate-900/10 rounded-2xl border-2 border-dashed border-slate-800/80 p-12 text-center flex flex-col items-center justify-center gap-3 h-full min-h-[350px]">
                <div className="w-12 h-12 rounded-full bg-slate-900/80 flex items-center justify-center text-slate-500 border border-slate-800">
                  <HelpCircle size={22} />
                </div>
                <div className="max-w-sm space-y-1">
                  <p className="text-slate-200 font-bold text-sm">No Active Scan</p>
                  <p className="text-xs text-slate-500">
                    Open your camera to scan a product barcode, or use our simulator deck on the left to instantly audit a variety of common items!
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
