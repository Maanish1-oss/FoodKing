import React, { useState } from "react";
import { UserProfile } from "../types";
import { User, ShieldAlert, Heart, Save, CheckCircle, HelpCircle } from "lucide-react";
import { motion } from "motion/react";

interface ProfileFormProps {
  initialProfile: UserProfile;
  onProfileUpdated: (profile: UserProfile) => void;
  onMascotMessage: (message: string, mood: "happy" | "sad" | "thinking" | "cheering" | "scanning" | "alert") => void;
}

const HEALTH_ISSUES_OPTIONS = [
  { id: "Diabetes", label: "Diabetes", warning: "Flags sugar, corn syrup, high-carbs" },
  { id: "High Blood Pressure", label: "High Blood Pressure", warning: "Flags heavy sodium, salts, nitrates" },
  { id: "Nut Allergy", label: "Nut Allergy", warning: "Flags peanuts, tree nuts, trace elements" },
  { id: "Lactose Intolerance", label: "Lactose Intolerance", warning: "Flags milk, whey, butter, cream, dairy" },
  { id: "Gluten Sensitivity", label: "Gluten Sensitivity", warning: "Flags wheat, barley, rye, gluten emulsifiers" }
];

export default function ProfileForm({ initialProfile, onProfileUpdated, onMascotMessage }: ProfileFormProps) {
  const [profile, setProfile] = useState<UserProfile>({ ...initialProfile });
  const [showSavedToast, setShowSavedToast] = useState(false);

  const handleFieldChange = (field: keyof UserProfile, value: any) => {
    setProfile({
      ...profile,
      [field]: value
    });
  };

  const handleToggleIssue = (issue: string) => {
    const isChecked = profile.healthIssues.includes(issue);
    let updatedIssues: string[] = [];
    if (isChecked) {
      updatedIssues = profile.healthIssues.filter((i) => i !== issue);
    } else {
      updatedIssues = [...profile.healthIssues, issue];
    }
    setProfile({
      ...profile,
      healthIssues: updatedIssues
    });
  };

  const handleSaveProfile = () => {
    onProfileUpdated(profile);
    setShowSavedToast(true);
    
    let greet = `Excellent, ${profile.name}! Your profile is fully synchronized. `;
    if (profile.healthIssues.length > 0) {
      greet += `I have activated surveillance protocols for: ${profile.healthIssues.join(" & ")}. I'll warn you of these in every barcode scan!`;
    } else {
      greet += `No allergen filters loaded. Your security scanners are in clean standard mode!`;
    }
    
    onMascotMessage(greet, "cheering");
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
      
      {/* Title block */}
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <User className="text-pink-500" />
          Personal Health Profile
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Configure your personal details and critical health issues. Our AI engines use these parameters to tailor meal plans and flag barcode scan risks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name input */}
        <div className="space-y-1.5">
          <label className="text-xs text-slate-500 font-bold uppercase tracking-wider">Full Name</label>
          <input
            type="text"
            placeholder="Enter your name..."
            value={profile.name}
            onChange={(e) => handleFieldChange("name", e.target.value)}
            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:outline-none focus:border-pink-500 focus:bg-white text-sm"
          />
        </div>

        {/* Age and gender row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs text-slate-500 font-bold uppercase tracking-wider">Gender</label>
            <select
              value={profile.gender}
              onChange={(e) => handleFieldChange("gender", e.target.value)}
              className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:outline-none focus:border-pink-500 focus:bg-white text-sm"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-500 font-bold uppercase tracking-wider">Age</label>
            <input
              type="number"
              min="1"
              max="120"
              value={profile.age}
              onChange={(e) => handleFieldChange("age", parseInt(e.target.value) || 25)}
              className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:outline-none focus:border-pink-500 focus:bg-white text-sm"
            />
          </div>
        </div>
      </div>

      {/* Allergies and conditions checkboxes */}
      <div className="space-y-3">
        <div className="flex items-center gap-1">
          <ShieldAlert className="text-pink-500" size={16} />
          <h3 className="text-xs text-slate-700 font-bold uppercase tracking-wider">Acidity, Preservative & Health Triggers</h3>
        </div>
        <p className="text-xs text-slate-500">
          Select any current health issues. If checked, Drago's barcode analyzer will scan the chemical lists of food items for matched triggers and mark them in red warnings:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-2">
          {HEALTH_ISSUES_OPTIONS.map((opt) => {
            const isChecked = profile.healthIssues.includes(opt.id);
            return (
              <button
                key={opt.id}
                onClick={() => handleToggleIssue(opt.id)}
                className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all relative ${
                  isChecked
                    ? "bg-pink-50 border-pink-200 text-pink-700 shadow-sm"
                    : "bg-slate-50 border-slate-200/60 hover:border-pink-500/20"
                }`}
              >
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                  isChecked ? "bg-pink-500 border-pink-400 text-white" : "border-slate-200 bg-white"
                }`}>
                  {isChecked && <CheckCircle size={14} />}
                </div>

                <div className="leading-tight">
                  <p className="text-xs font-bold text-slate-800">{opt.label}</p>
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">{opt.warning}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Save Action */}
      <div className="border-t border-slate-100 pt-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Heart className="text-pink-500 animate-pulse" size={14} />
          <span>Local Profile Data is 100% Secure</span>
        </div>

        <button
          id="btn-save-profile"
          onClick={handleSaveProfile}
          className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-extrabold px-6 py-3 rounded-2xl shadow-lg shadow-pink-100/50 border border-pink-400/25 transition-all text-xs uppercase tracking-wider flex items-center gap-2"
        >
          <Save size={14} />
          Save Settings
        </button>
      </div>

      {/* Mini saved popup notice */}
      {showSavedToast && (
        <div className="fixed bottom-6 right-6 bg-white text-pink-600 border border-pink-200 rounded-2xl py-2.5 px-5 shadow-lg flex items-center gap-2 text-xs font-bold z-50 animate-bounce">
          <CheckCircle className="text-pink-500" size={14} />
          <span>Profile Saved Successfully!</span>
        </div>
      )}

    </div>
  );
}
