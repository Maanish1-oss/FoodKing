import React from "react";
import { DailyTask, Badge } from "../types";
import { Award, Flame, CheckCircle2, RotateCcw, ShieldCheck, HeartCrack, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DailyTasksProps {
  tasks: DailyTask[];
  badges: Badge[];
  streak: number;
  onToggleTask: (taskId: string) => void;
  onBreakStreak: () => void;
  onResetStreak: () => void;
  onMascotMessage: (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => void;
}

export default function DailyTasks({
  tasks,
  badges,
  streak,
  onToggleTask,
  onBreakStreak,
  onResetStreak,
  onMascotMessage
}: DailyTasksProps) {

  const handleToggle = (taskId: string, isCurrentlyCompleted: boolean) => {
    onToggleTask(taskId);
    if (!isCurrentlyCompleted) {
      onMascotMessage("Fantastic! Task completed! You are protecting your food security and earning points!", "cheering");
    } else {
      onMascotMessage("Task unmarked. Keep doing your best!", "happy");
    }
  };

  const handleManualBreak = () => {
    onBreakStreak();
    onMascotMessage("Oh no... our Food Safety Streak is broken! I am so sad... Let's complete a task immediately to cheer me up!", "sad");
  };

  const handleRestoreStreak = () => {
    onResetStreak();
    onMascotMessage("Hurrah! Dragon fruit power restored! Our food safety streak is alive again!", "cheering");
  };

  return (
    <div className="space-y-6">
      
      {/* Streak Dashboard Header */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Streak Counter display */}
        <div className="md:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Security Commitment</span>
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-1.5">
              Active Streak:
              <span className={`text-2xl font-black font-mono flex items-center gap-1 ${streak > 0 ? "text-amber-500" : "text-pink-500"}`}>
                <Flame className={streak > 0 ? "fill-amber-500 text-amber-500 animate-bounce" : "text-slate-400"} size={22} />
                {streak} Days
              </span>
            </h3>
            <p className="text-xs text-slate-500 leading-normal">
              {streak > 0 
                ? "Excellent! Drago is full of energy and jumping for joy! Complete daily tasks to build your record."
                : "Your streak was broken! Drago is highly sad and crying. Complete any task to revive me!"}
            </p>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            {streak > 0 ? (
              <button
                id="btn-break-streak"
                onClick={handleManualBreak}
                className="bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100 font-bold py-2 px-3.5 rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                title="Trigger Sad Mascot Demo"
              >
                <HeartCrack size={12} />
                Break Streak
              </button>
            ) : (
              <button
                id="btn-restore-streak"
                onClick={handleRestoreStreak}
                className="bg-amber-500 hover:bg-amber-400 text-white font-extrabold py-2 px-3.5 rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-amber-100"
              >
                <RotateCcw size={12} />
                Revive Streak
              </button>
            )}
          </div>
        </div>

        {/* Task point index */}
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-center">
          <span className="text-[9px] uppercase font-bold text-slate-400">Security Scorecard</span>
          <p className="text-xs text-slate-500 mt-1 leading-normal">
            Each audited item or cold storage safety timer adds to your daily level. Earn customized badges to prove your preservation credentials.
          </p>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Daily tasks list */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-pink-600">
              Food Security Challenges
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Resets Daily</span>
          </div>

          <div className="space-y-2.5">
            {tasks.map((task) => (
              <button
                key={task.id}
                onClick={() => handleToggle(task.id, task.completed)}
                className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                  task.completed
                    ? "bg-emerald-50/50 border-emerald-200/80"
                    : "bg-slate-50 border-slate-200/60 hover:border-pink-500/30"
                }`}
              >
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  task.completed ? "bg-emerald-500 border-emerald-400 text-white" : "border-slate-350 bg-white text-transparent"
                }`}>
                  <CheckCircle2 size={14} />
                </div>

                <div className="leading-tight">
                  <p className={`text-xs font-bold ${task.completed ? "text-emerald-600 line-through" : "text-slate-800"}`}>
                    {task.title}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">{task.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Badge Chest */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-pink-600">
              Drago's Badge Chest
            </h3>
            <Award className="text-amber-500" size={16} />
          </div>

          <div className="grid grid-cols-2 gap-3 max-h-[280px] overflow-y-auto pr-1">
            {badges.map((b) => {
              const isUnlocked = b.unlockedAt !== null;
              return (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-2xl border text-center flex flex-col items-center justify-center relative transition-all group ${
                    isUnlocked
                      ? "bg-slate-50 border-pink-100 shadow-sm"
                      : "bg-slate-50/20 border-slate-100 opacity-40 select-none"
                  }`}
                >
                  <div className="text-2xl mb-1.5 animate-float">{b.icon}</div>
                  <h4 className="text-[11px] font-bold text-slate-800 truncate w-full">{b.title}</h4>
                  <p className="text-[9px] text-slate-500 leading-tight mt-0.5 max-w-[100px] mx-auto truncate" title={b.description}>
                    {b.description}
                  </p>
                  
                  {isUnlocked && (
                    <span className="absolute top-1 right-1 p-0.5 bg-pink-50 text-pink-500 rounded border border-pink-100 text-[8px] font-mono font-bold scale-90">
                      Unlocked
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
