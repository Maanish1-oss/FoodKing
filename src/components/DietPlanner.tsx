import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Calendar, Heart, Shield, PlusCircle, CheckCircle2, ChevronRight, Apple, Loader } from "lucide-react";
import { UserProfile } from "../types";

interface DietPlannerProps {
  userProfile: UserProfile;
  onMascotMessage: (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => void;
}

const NUTRIENT_CATEGORIES = [
  { id: "protein", name: "High Protein", desc: "Builds muscles & repairs tissues", examples: "Salmon, Eggs, Lentils, Tofu", icon: "🍗" },
  { id: "calcium", name: "Rich Calcium", desc: "Strengthens bones & teeth", examples: "Yogurt, Spinach, Almonds, Sesame", icon: "🥛" },
  { id: "carbohydrates", name: "Complex Carbs", desc: "Provides sustained daily energy", examples: "Brown Rice, Oats, Sweet Potatoes", icon: "🌾" },
  { id: "fiber", name: "High Fiber & Vitamins", desc: "Optimizes gut digestion", examples: "Broccoli, Apples, Chia Seeds, Kale", icon: "🥦" },
  { id: "fats", name: "Healthy Fats", desc: "Regulates hormone health & brain function", examples: "Avocado, Walnuts, Extra Virgin Olive Oil", icon: "🥑" }
];

interface Meal {
  mealType: string;
  recipeName: string;
  ingredients: string[];
  instructions: string[];
  healthBenefit: string;
}

interface DietPlanResponse {
  planTitle: string;
  meals: Meal[];
  dailyNutrientsSummary: string;
}

export default function DietPlanner({ userProfile, onMascotMessage }: DietPlannerProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["protein", "fiber"]);
  const [loading, setLoading] = useState(false);
  const [dietPlan, setDietPlan] = useState<DietPlanResponse | null>(null);

  const toggleCategory = (id: string) => {
    if (selectedCategories.includes(id)) {
      setSelectedCategories(selectedCategories.filter((cat) => cat !== id));
    } else {
      setSelectedCategories([...selectedCategories, id]);
    }
  };

  const handleGeneratePlan = async () => {
    if (selectedCategories.length === 0) {
      onMascotMessage("Please select at least one nutrient category to focus on!", "thinking");
      return;
    }

    setLoading(true);
    onMascotMessage(`Configuring a specialized diet plan containing ${selectedCategories.join(" & ")}. Checking constraints for: "${userProfile.healthIssues.join(", ") || "No conditions"}"...`, "scanning");

    try {
      const response = await fetch("/api/gemini/diet-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedCategories,
          healthIssues: userProfile.healthIssues,
          userProfile
        })
      });

      if (!response.ok) throw new Error("Diet planning failed");
      const data: DietPlanResponse = await response.json();
      setDietPlan(data);
      onMascotMessage(`Brilliant! I generated a complete meal plan: '${data.planTitle}' customized for your age and health triggers!`, "cheering");
    } catch (err) {
      console.error(err);
      onMascotMessage("The recipe sheets scattered! Let's re-align our nutrition filters and try again!", "sad");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header section */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="text-pink-500 animate-pulse" />
            Bio-Targeted Diet Planner
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Pick nutrient macros to optimize (Protein, Calcium, Fiber, etc.). Gemini designs a complete day's menu taking account of health issues like diabetes, high blood pressure, or lactose intolerance.
          </p>
        </div>

        {/* Nutritional selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {NUTRIENT_CATEGORIES.map((cat) => {
            const isSelected = selectedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                className={`p-3.5 rounded-2xl text-left border transition-all flex flex-col justify-between relative group ${
                  isSelected
                    ? "bg-pink-50 border-pink-200 text-pink-700 shadow-sm"
                    : "bg-slate-50 border-slate-200/60 hover:border-pink-500/20"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-2xl">{cat.icon}</span>
                  {isSelected && <CheckCircle2 className="text-pink-500 w-4.5 h-4.5 shrink-0" />}
                </div>

                <div className="mt-4 leading-tight">
                  <p className="text-xs font-bold text-slate-800 group-hover:text-pink-600 transition-colors">{cat.name}</p>
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">{cat.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Actions summary & generate block */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-pink-600">
                User Configuration Summary
              </h3>
            </div>

            <div className="space-y-3 bg-slate-50/60 p-4 rounded-2xl border border-slate-200/60">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Target User</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">
                  {userProfile.name || "Guest User"} ({userProfile.gender}, Age {userProfile.age})
                </p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Health Triggers Noted</p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {userProfile.healthIssues.length > 0 ? (
                    userProfile.healthIssues.map((issue) => (
                      <span key={issue} className="text-[9px] uppercase font-bold bg-pink-50 text-pink-600 border border-pink-100 px-2 py-0.5 rounded-md">
                        {issue}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-400 italic">No health issues loaded</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Nutrients Selected</p>
                <p className="text-xs text-slate-700 font-semibold mt-1">
                  {selectedCategories.map(c => NUTRIENT_CATEGORIES.find(n => n.id === c)?.name).join(", ")}
                </p>
              </div>
            </div>
          </div>

          <button
            id="btn-generate-diet"
            onClick={handleGeneratePlan}
            disabled={loading || selectedCategories.length === 0}
            className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-750 text-white font-extrabold py-3 rounded-2xl shadow-lg shadow-pink-100/50 text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-pink-400/25"
          >
            {loading ? <Loader className="animate-spin text-white" size={16} /> : <Sparkles size={16} />}
            Generate Targeted Plan
          </button>
        </div>

        {/* Plan Display Panel */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 h-full min-h-[350px] shadow-sm"
              >
                <div className="w-16 h-16 rounded-full bg-pink-50 flex items-center justify-center border border-pink-100 relative">
                  <Apple className="text-pink-500 animate-pulse" size={28} />
                  <div className="absolute inset-0 rounded-full border border-dashed border-pink-400 animate-spin"></div>
                </div>
                <div>
                  <p className="text-slate-800 font-bold text-base">Structuring Nutrition Matrix...</p>
                  <p className="text-xs text-slate-500 mt-1">Assembling 4 customized nutrient-dense meals entirely compliant with your biochemistry triggers...</p>
                </div>
              </motion.div>
            ) : dietPlan ? (
              <motion.div
                key="plan"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5"
              >
                {/* Header */}
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[10px] uppercase font-black text-pink-600 tracking-wider">Active Meal Plan</span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">{dietPlan.planTitle}</h3>
                </div>

                {/* Macro summary */}
                <div className="bg-pink-50/30 border border-pink-100 p-4 rounded-2xl flex items-start gap-2.5">
                  <Shield className="text-pink-500 shrink-0 mt-0.5" size={16} />
                  <div>
                    <span className="text-[9px] uppercase font-black text-pink-600 tracking-wider">Macronutrients & Allergy Safety Summary</span>
                    <p className="text-xs text-slate-700 leading-normal mt-0.5">
                      {dietPlan.dailyNutrientsSummary}
                    </p>
                  </div>
                </div>

                {/* Meals stack */}
                <div className="space-y-3.5">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">One-Day Menu Roadmap</h4>
                  <div className="space-y-3">
                    {dietPlan.meals && dietPlan.meals.map((meal, idx) => (
                      <div key={idx} className="bg-slate-50 hover:bg-slate-100/60 border border-slate-200/80 rounded-2xl p-4.5 transition-all shadow-sm">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-150 pb-2 mb-2">
                          <span className="text-[10px] uppercase font-bold bg-pink-50 text-pink-600 px-2.5 py-1 rounded-lg border border-pink-100">
                            {meal.mealType}
                          </span>
                          <h5 className="text-sm font-bold text-slate-800">{meal.recipeName}</h5>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mt-2">
                          <div className="md:col-span-4">
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Ingredients used</span>
                            <p className="text-xs text-slate-600 mt-1 truncate" title={meal.ingredients.join(", ")}>
                              {meal.ingredients.join(", ")}
                            </p>
                          </div>
                          <div className="md:col-span-8 flex items-start gap-2 bg-white p-3 rounded-xl border border-slate-150">
                            <Heart size={14} className="text-pink-500 mt-0.5 shrink-0" />
                            <div>
                              <span className="text-[9px] text-pink-600 font-bold uppercase tracking-wider">Profile Benefit</span>
                              <p className="text-xs text-slate-600 mt-0.5 leading-normal">{meal.healthBenefit}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            ) : (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3 h-full min-h-[350px] shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-200 text-slate-400">
                  <Calendar size={18} />
                </div>
                <div className="max-w-xs space-y-1">
                  <p className="text-slate-800 font-bold text-xs">Awaiting Menu Configuration</p>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Select your primary nutrient categories on the top board and click generate. Our engine will synthesize an optimized full day menu plan aligned to your critical health conditions.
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
