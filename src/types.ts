export interface UserProfile {
  name: string;
  gender: string;
  age: number;
  healthIssues: string[]; // e.g., "Diabetes", "High Blood Pressure", "Nut Allergy", "Lactose Intolerance", "Gluten Sensitivity"
}

export interface IngredientRating {
  name: string;
  type: 'preservative' | 'acidity_regulator' | 'additive' | 'nutrient' | 'other';
  rating: 'good' | 'neutral' | 'bad';
  description: string;
}

export interface BarcodeProduct {
  barcode: string;
  name: string;
  brand: string;
  safetyScore: number; // 0 to 100
  rating: 'green' | 'yellow' | 'red';
  ingredients: string[];
  preservatives: string[];
  acidityRegulators: string[];
  detailedRatings: IngredientRating[];
  healthWarnings: string[];
  summary: string;
}

export interface FoodTempInfo {
  foodName: string;
  hotTemp: string; // temperature for hot holding/cooking
  coldTemp: string; // temperature for cold storage
  cookingTime: string;
  storageLife: string;
  safetyTips: string[];
}

export interface Recipe {
  id: string;
  title: string;
  ingredientsUsed: string[];
  instructions: string[];
  cookingTime: string;
  healthBenefits: string;
  suitabilityScore: number; // based on profile
}

export interface DailyTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  points: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
}

export interface FreshnessReport {
  foodName: string;
  status: 'good' | 'old' | 'rotten';
  freshnessScore: number; // 0 - 100
  estimatedTemp: string;
  safetyAssessment: string;
  recommendation: string;
}

export interface FoodNews {
  id: string;
  title: string;
  summary: string;
  source: string;
  category: 'safety' | 'nutrition' | 'recall' | 'innovations';
  date: string;
}

export interface FoodFact {
  id: string;
  fact: string;
  category: string;
}
