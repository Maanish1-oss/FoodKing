import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, Sparkles, ChefHat, Clock, Heart, Check, Loader } from "lucide-react";
import { Recipe, UserProfile } from "../types";

interface PersonalCookingProps {
  userProfile: UserProfile;
  onRecipeGenerated: (recipe: Recipe) => void;
  onMascotMessage: (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => void;
}

const POPULAR_INGREDIENTS = ["Eggs", "Chicken Breast", "Tomato", "Garlic", "Onion", "Broccoli", "Rice", "Salmon", "Avocado", "Olive Oil"];

export default function PersonalCooking({ userProfile, onRecipeGenerated, onMascotMessage }: PersonalCookingProps) {
  const [ingredients, setIngredients] = useState<string[]>(["Eggs", "Garlic", "Tomato"]);
  const [newItem, setNewItem] = useState("");
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  const handleAddItem = (item: string) => {
    const trimmed = item.trim();
    if (!trimmed) return;
    if (ingredients.some((i) => i.toLowerCase() === trimmed.toLowerCase())) return;
    setIngredients([...ingredients, trimmed]);
    setNewItem("");
  };

  const handleRemoveItem = (index: number) => {
    setIngredients(ingredients.filter((_, idx) => idx !== index));
  };

  const handleCraftRecipe = async () => {
    if (ingredients.length === 0) {
      onMascotMessage("Add at least one ingredient so Drago can cook up something delicious!", "thinking");
      return;
    }

    setLoading(true);
    onMascotMessage("Stirring up ideas! Drago is crafting a safe, zero-waste recipe customized to your health profile...", "scanning");

    try {
      const response = await fetch("/api/gemini/pantry-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients,
          healthIssues: userProfile.healthIssues
        })
      });

      if (!response.ok) throw new Error("Pantry recipes generator failed");
      const data: Recipe = await response.json();
      setRecipe(data);
      onRecipeGenerated(data);
      onMascotMessage(`Tada! Chef Drago created '${data.title}'! It uses your ingredients, takes ${data.cookingTime}, and is highly safe!`, "cheering");
    } catch (err) {
      console.error(err);
      onMascotMessage("My recipe pot boiled over! Please check your ingredient list and let's try again!", "sad");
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
            <ChefHat className="text-pink-500 animate-bounce" />
            Zero-Waste Pantry Chef
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Turn leftovers and available kitchen ingredients into healthy, personalized meals that are 100% compliant with your health triggers.
          </p>
        </div>

        {/* Input box */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type ingredient (e.g. eggs, spinach, onion)..."
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddItem(newItem)}
            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:outline-none focus:border-pink-500 focus:bg-white text-sm"
          />
          <button
            onClick={() => handleAddItem(newItem)}
            className="bg-pink-500 hover:bg-pink-600 text-white p-3 rounded-2xl font-bold shrink-0 transition-colors shadow-md shadow-pink-100"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Popular ingredients clicks */}
        <div className="space-y-1.5">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Quick tap to add:</p>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_INGREDIENTS.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleAddItem(item)}
                className="text-[11px] bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 hover:border-pink-500/30 px-3 py-1.5 rounded-xl transition-colors"
              >
                + {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Ingredient list bag */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-pink-600">
                Pantry Inventory
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-bold">
                {ingredients.length} Items
              </span>
            </div>

            <div className="flex flex-wrap gap-2 max-h-[220px] overflow-y-auto pr-1">
              <AnimatePresence>
                {ingredients.map((item, index) => (
                  <motion.span
                    key={item}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 text-xs text-slate-700 border border-slate-200 rounded-full shadow-sm"
                  >
                    <span>{item}</span>
                    <button
                      onClick={() => handleRemoveItem(index)}
                      className="text-slate-400 hover:text-pink-600 p-0.5 transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </motion.span>
                ))}
              </AnimatePresence>
              
              {ingredients.length === 0 && (
                <p className="text-xs text-slate-400 italic py-4">Your basket is empty. Add ingredients above!</p>
              )}
            </div>
          </div>

          <button
            id="btn-craft-recipe"
            onClick={handleCraftRecipe}
            disabled={loading || ingredients.length === 0}
            className="w-full bg-gradient-to-r from-pink-50 to-pink-500 hover:from-pink-100 hover:to-pink-600 text-pink-700 font-extrabold py-3 rounded-2xl shadow-sm text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 border border-pink-250/20"
          >
            {loading ? <Loader className="animate-spin text-pink-700" size={16} /> : <Sparkles size={16} />}
            Craft Dish with Drago
          </button>
        </div>

        {/* Recipe Display */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 h-full min-h-[300px] shadow-sm"
              >
                <div className="w-16 h-16 rounded-full bg-pink-50 flex items-center justify-center border border-pink-100 relative">
                  <ChefHat className="text-pink-500 animate-bounce" size={28} />
                  <div className="absolute inset-0 rounded-full border border-dashed border-pink-400 animate-spin"></div>
                </div>
                <div>
                  <p className="text-slate-800 font-bold text-base">Whipping up your recipe...</p>
                  <p className="text-xs text-slate-500 mt-1">Drago Chef is combining your ingredients and crosschecking with any health triggers...</p>
                </div>
              </motion.div>
            ) : recipe ? (
              <motion.div
                key="recipe"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4"
              >
                {/* Recipe Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{recipe.title}</h3>
                    <div className="flex gap-4 text-xs text-slate-500 mt-1 font-semibold">
                      <span className="flex items-center gap-1">
                        <Clock size={13} className="text-pink-500" />
                        {recipe.cookingTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <ChefHat size={13} className="text-amber-500" />
                        {recipe.ingredientsUsed.length} Ingredients Used
                      </span>
                    </div>
                  </div>

                  {/* Profile Compatibility Badge */}
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-650 px-4 py-2 rounded-2xl text-center">
                    <p className="text-[9px] uppercase font-bold tracking-wider">Health Match</p>
                    <p className="text-base font-black font-mono leading-none mt-0.5">{recipe.suitabilityScore}%</p>
                  </div>
                </div>

                {/* Benefits */}
                <div className="bg-pink-50/40 rounded-2xl p-4 border border-pink-100 flex items-start gap-2.5">
                  <Heart className="text-pink-500 shrink-0 mt-0.5" size={14} />
                  <div>
                    <span className="text-[9px] uppercase font-black text-pink-600 tracking-wider">Drago Nutritional Note</span>
                    <p className="text-xs text-slate-750 leading-normal mt-0.5">{recipe.healthBenefits}</p>
                  </div>
                </div>

                {/* Steps */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Preparation Steps</h4>
                  <ol className="space-y-2">
                    {recipe.instructions.map((step, idx) => (
                      <li key={idx} className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-2xl flex items-start gap-3.5">
                        <span className="w-5 h-5 rounded-full bg-pink-50 border border-pink-100 text-[10px] font-mono font-bold text-pink-500 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                          {idx + 1}
                        </span>
                        <p className="text-xs text-slate-700 leading-relaxed">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>

              </motion.div>
            ) : (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3 h-full min-h-[300px] shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-200 text-slate-400">
                  <ChefHat size={18} />
                </div>
                <div className="max-w-xs space-y-1">
                  <p className="text-slate-800 font-bold text-xs">Awaiting Custom Cooking</p>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Enter the ingredients you have available in your kitchen or fridge on the left panel, and Drago Chef will generate a customized, zero-waste, allergy-safe recipe!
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
