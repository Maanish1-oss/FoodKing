import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Shield,
  Search,
  Sparkles,
  Camera,
  Thermometer,
  ChefHat,
  Calendar,
  Award,
  User,
  Flame,
  LayoutDashboard,
  BellRing,
  HelpCircle
} from "lucide-react";

// Types and Components
import { UserProfile, DailyTask, Badge, BarcodeProduct, FreshnessReport, Recipe } from "./types";
import Mascot from "./components/Mascot";
import FoodDashboard from "./components/FoodDashboard";
import BarcodeScanner from "./components/BarcodeScanner";
import FreshnessScanner from "./components/FreshnessScanner";
import TempTimer from "./components/TempTimer";
import PersonalCooking from "./components/PersonalCooking";
import DietPlanner from "./components/DietPlanner";
import DailyTasks from "./components/DailyTasks";
import ProfileForm from "./components/ProfileForm";

// Default Profile
const DEFAULT_PROFILE: UserProfile = {
  name: "Murugesan",
  gender: "Male",
  age: 24,
  healthIssues: ["Diabetes", "Lactose Intolerance"]
};

// Initial Tasks
const INITIAL_TASKS: DailyTask[] = [
  { id: "task_1", title: "Audit Supermarket Product", description: "Audit a processed food item's preservatives and acidity regulators.", completed: false, points: 25 },
  { id: "task_2", title: "Visual Freshness Check", description: "Audit hotel or buffet meals with our visual spoilage scanner.", completed: false, points: 25 },
  { id: "task_3", title: "Threshold Verification", description: "Search the hot cooking or refrigeration thresholds of an ingredient.", completed: false, points: 20 },
  { id: "task_4", title: "Craft zero-waste dish", description: "Input 3 home ingredients and craft a customized recipe with Chef Drago.", completed: false, points: 30 }
];

// Initial Badges
const INITIAL_BADGES: Badge[] = [
  { id: "badge_1", title: "Preservative Detective", description: "Audited a barcode product and mapped chemical preservatives.", icon: "🔍", unlockedAt: null },
  { id: "badge_2", title: "Thermal Guardian", description: "Evaluated hotel buffet freshness and temperature levels.", icon: "🌡️", unlockedAt: null },
  { id: "badge_3", title: "Zero-Waste Warrior", description: "Generated a healthy recipe with leftovers in the fridge.", icon: "🍳", unlockedAt: null },
  { id: "badge_4", title: "Food Security Elite", description: "Reached a 5-day streak and completed all challenges.", icon: "👑", unlockedAt: null }
];

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // App States
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [streak, setStreak] = useState<number>(4);
  const [tasks, setTasks] = useState<DailyTask[]>(INITIAL_TASKS);
  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);

  // Mascot Controller States
  const [mascotMood, setMascotMood] = useState<"happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert">("happy");
  const [mascotDialogue, setMascotDialogue] = useState<string>("");

  // Load state on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem("foodking_profile");
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
    }

    const savedStreak = localStorage.getItem("foodking_streak");
    if (savedStreak) {
      const parsedStreak = parseInt(savedStreak);
      setStreak(parsedStreak);
      if (parsedStreak === 0) {
        setMascotMood("sad");
        setMascotDialogue("Oh no... Our safety streak was broken! Complete some daily challenges to cheer Drago up!");
      } else {
        setMascotMood("happy");
        setMascotDialogue("Welcome back to FoodKing! Ready to scan some food and secure your health today?");
      }
    } else {
      setMascotDialogue("Hi! I am Drago, your food security dragon fruit! Let's scan barcodes, check temperatures, and plan healthy diets together!");
    }

    const savedTasks = localStorage.getItem("foodking_tasks");
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }

    const savedBadges = localStorage.getItem("foodking_badges");
    if (savedBadges) {
      setBadges(JSON.parse(savedBadges));
    }
  }, []);

  // Sync state functions
  const updateProfile = (updated: UserProfile) => {
    setUserProfile(updated);
    localStorage.setItem("foodking_profile", JSON.stringify(updated));
  };

  const updateStreak = (newStreak: number) => {
    setStreak(newStreak);
    localStorage.setItem("foodking_streak", newStreak.toString());
    if (newStreak === 0) {
      setMascotMood("sad");
    }
  };

  const handleMascotSpeech = (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => {
    setMascotDialogue(message);
    setMascotMood(mood);
  };

  // Simulated streak breaker
  const handleBreakStreak = () => {
    updateStreak(0);
    setMascotMood("sad");
    setMascotDialogue("Aww... we broke our food safety streak. My wings are dropping! Please complete a challenge to make me smile again!");
  };

  const handleResetStreak = () => {
    updateStreak(5);
    setMascotMood("cheering");
    setMascotDialogue("Yay! Streak restored to 5 Days! Dragon Fruit power activated! Let's keep scanning.");
  };

  // Toggle tasks and handle badge unlocking
  const handleToggleTask = (taskId: string) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    setTasks(updated);
    localStorage.setItem("foodking_tasks", JSON.stringify(updated));

    // Increase streak if completing task when streak was 0
    if (streak === 0) {
      updateStreak(1);
    }

    // Check specific task triggers for badges
    if (taskId === "task_1") {
      unlockBadge("badge_1");
    } else if (taskId === "task_2") {
      unlockBadge("badge_2");
    } else if (taskId === "task_4") {
      unlockBadge("badge_3");
    }

    // If all tasks are completed, unlock master badge
    const allDone = updated.every((t) => t.completed);
    if (allDone) {
      unlockBadge("badge_4");
    }
  };

  const unlockBadge = (badgeId: string) => {
    const exists = badges.find((b) => b.id === badgeId);
    if (exists && exists.unlockedAt === null) {
      const updatedBadges = badges.map((b) => {
        if (b.id === badgeId) {
          return { ...b, unlockedAt: new Date().toLocaleDateString() };
        }
        return b;
      });
      setBadges(updatedBadges);
      localStorage.setItem("foodking_badges", JSON.stringify(updatedBadges));
      
      setTimeout(() => {
        handleMascotSpeech(
          `HURRAH! You unlocked a new Food Safety Badge: "${exists.title}"! You are becoming a true master of food security!`,
          "cheering"
        );
      }, 1000);
    }
  };

  // Triggers when actions in subcomponents are completed
  const handleProductScanned = (product: BarcodeProduct) => {
    handleToggleTask("task_1");
  };

  const handleFreshnessChecked = (report: FreshnessReport) => {
    handleToggleTask("task_2");
  };

  const handleRecipeGenerated = (recipe: Recipe) => {
    handleToggleTask("task_4");
  };

  return (
    <div id="foodking-main-app" className="min-h-screen bg-[#070913] text-slate-100 flex flex-col font-sans selection:bg-rose-500/30">
      
      {/* Top Banner Branding / Status Header */}
      <header className="bg-[#0b0f20]/90 backdrop-blur-md border-b border-slate-800/60 sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-700 flex items-center justify-center border border-rose-500/20 shadow-lg shadow-rose-950/40">
            <Shield className="text-slate-950 font-black fill-slate-950" size={20} />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
              FoodKing
              <span className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full font-bold">
                Food Security AI
              </span>
            </h1>
          </div>
        </div>

        {/* Status Hub info */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850">
            <Flame className="text-amber-500" size={14} />
            <span className="font-semibold text-slate-200">Streak: {streak} Days</span>
          </div>

          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-slate-400 font-semibold uppercase hidden md:inline">Server Connected</span>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Sidecar Column: Drago Mascot Desk */}
        <div className="lg:col-span-3 lg:sticky lg:top-24 space-y-4">
          <div className="bg-[#0b0f20]/70 backdrop-blur-lg border border-slate-800/80 rounded-2xl p-4 shadow-xl">
            <Mascot
              mood={mascotMood}
              dialogue={mascotDialogue}
              onFinishedSpeaking={() => {}}
            />
            
            {/* Quick Mascot Stats */}
            <div className="border-t border-slate-800 mt-4 pt-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold">Mascot Partner:</span>
                <span className="text-rose-400 font-bold">Drago the Dragon Fruit</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold">Drago State:</span>
                <span className={`capitalize font-bold ${streak === 0 ? "text-rose-500" : "text-emerald-400"}`}>
                  {streak === 0 ? "Sad (Broken Streak)" : mascotMood}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold">Safety Shield:</span>
                <span className="text-cyan-400 font-bold flex items-center gap-0.5">
                  <Shield size={12} /> Live Guard
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns: Main content & Navigation Deck */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Bento navigation cards / Top bar tabs */}
          <div className="flex bg-[#0b0f20]/80 p-1.5 rounded-2xl border border-slate-800 overflow-x-auto gap-1">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                activeTab === "dashboard"
                  ? "bg-gradient-to-r from-rose-600 to-rose-700 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <LayoutDashboard size={14} />
              Home
            </button>
            <button
              id="tab-barcode-scan"
              onClick={() => {
                setActiveTab("scan");
                handleMascotSpeech("Opening supermarket label scanner... I will look for harmful chemicals and acidity regulators!", "scanning");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                activeTab === "scan"
                  ? "bg-gradient-to-r from-rose-600 to-rose-700 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Camera size={14} />
              Barcode Scanner
            </button>
            <button
              id="tab-freshness-check"
              onClick={() => {
                setActiveTab("freshness");
                handleMascotSpeech("Hotel freshness scanner ready! Let's check if buffet trays are stale, rotten, or hot enough!", "scanning");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                activeTab === "freshness"
                  ? "bg-gradient-to-r from-rose-600 to-rose-700 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Thermometer size={14} />
              Freshness Checker
            </button>
            <button
              id="tab-temp-guide"
              onClick={() => {
                setActiveTab("temp");
                handleMascotSpeech("Enter any food item. I will show you safe cooking temperatures and refrigeration limits!", "thinking");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                activeTab === "temp"
                  ? "bg-gradient-to-r from-rose-600 to-rose-700 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Shield size={14} />
              Temp Thresholds
            </button>
            <button
              id="tab-fridge-cooking"
              onClick={() => {
                setActiveTab("cook");
                handleMascotSpeech("Tell me what you have in your fridge, and I will craft a safe zero-waste recipe!", "thinking");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                activeTab === "cook"
                  ? "bg-gradient-to-r from-rose-600 to-rose-700 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ChefHat size={14} />
              Leftover Cooking
            </button>
            <button
              id="tab-diet-planner"
              onClick={() => {
                setActiveTab("diet");
                handleMascotSpeech("Select ingredients categories like protein or calcium, and let's craft a complete one-day menu!", "thinking");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                activeTab === "diet"
                  ? "bg-gradient-to-r from-rose-600 to-rose-700 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Calendar size={14} />
              Bio-Diet Planner
            </button>
            <button
              id="tab-challenges"
              onClick={() => {
                setActiveTab("tasks");
                handleMascotSpeech("Here are today's food security challenges! Complete them to unlock badges for your chest!", "happy");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                activeTab === "tasks"
                  ? "bg-gradient-to-r from-rose-600 to-rose-700 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Award size={14} />
              Challenges & Badges
            </button>
            <button
              id="tab-settings-profile"
              onClick={() => {
                setActiveTab("profile");
                handleMascotSpeech("Customize your health parameters here. I will look out for these in all scans!", "happy");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                activeTab === "profile"
                  ? "bg-gradient-to-r from-rose-600 to-rose-700 text-slate-950 shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <User size={14} />
              My Profile
            </button>
          </div>

          {/* Active View Render Panel */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            {activeTab === "dashboard" && (
              <FoodDashboard
                userProfile={userProfile}
                streak={streak}
                onMascotMessage={handleMascotSpeech}
              />
            )}

            {activeTab === "scan" && (
              <BarcodeScanner
                userProfile={userProfile}
                onScanCompleted={handleProductScanned}
                onMascotMessage={handleMascotSpeech}
              />
            )}

            {activeTab === "freshness" && (
              <FreshnessScanner
                onFreshnessChecked={handleFreshnessChecked}
                onMascotMessage={handleMascotSpeech}
              />
            )}

            {activeTab === "temp" && (
              <TempTimer
                onMascotMessage={handleMascotSpeech}
              />
            )}

            {activeTab === "cook" && (
              <PersonalCooking
                userProfile={userProfile}
                onRecipeGenerated={handleRecipeGenerated}
                onMascotMessage={handleMascotSpeech}
              />
            )}

            {activeTab === "diet" && (
              <DietPlanner
                userProfile={userProfile}
                onMascotMessage={handleMascotSpeech}
              />
            )}

            {activeTab === "tasks" && (
              <DailyTasks
                tasks={tasks}
                badges={badges}
                streak={streak}
                onToggleTask={handleToggleTask}
                onBreakStreak={handleBreakStreak}
                onResetStreak={handleResetStreak}
                onMascotMessage={handleMascotSpeech}
              />
            )}

            {activeTab === "profile" && (
              <ProfileForm
                initialProfile={userProfile}
                onProfileUpdated={updateProfile}
                onMascotMessage={handleMascotSpeech}
              />
            )}
          </motion.div>
        </div>

      </div>

      {/* Humble credit line, conforming to design restrictions */}
      <footer className="border-t border-slate-800/40 py-4 px-6 text-center text-xs text-slate-600 bg-[#070913]">
        <p>© 2026 FoodKing. Intelligent Food Security Ecosystem with Drago Mascot.</p>
      </footer>

    </div>
  );
}
