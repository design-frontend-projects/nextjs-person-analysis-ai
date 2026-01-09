import { create } from 'zustand';

interface Vegetable {
  name: string;
  count: number;
}

interface Fruit {
  name: string;
  count: number;
}

interface FoodAnalysis {
  id: string;
  imageBase64: string;
  foodName?: string;
  vegetables?: Vegetable[];
  fruits?: Fruit[];
  carbs?: number;
  sugar?: number;
  protein?: number;
  fat?: number;
  calories?: number;
  benefits?: string;
  createdAt: Date;
}

interface DailyMacro {
  id: string;
  date: Date;
  carbs: number;
  protein: number;
  fat: number;
  calories: number;
}

interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency: string;
  completed: boolean;
  completedAt?: Date;
  dueDate: Date;
}

interface ProgressPhoto {
  id: string;
  imageBase64: string;
  notes?: string;
  weight?: number;
  period: string;
  createdAt: Date;
}

interface BodyAnalysis {
  id: string;
  imageBase64: string;
  height?: number;
  weight?: number;
  bodyFatPercentage?: number;
  skinColor?: string;
  hairColor?: string;
  eyeColor?: string;
  createdAt: Date;
}

interface SkinAnalysis {
  id: string;
  imageBase64: string;
  skinType?: string;
  skinTone?: string;
  skinCondition?: string;
  visibleConcerns?: string[];
  texture?: string;
  hydrationLevel?: string;
  estimatedAge?: string;
  facialFeatures?: {
    skinBrightness?: string;
    evenness?: string;
    pores?: string;
    fineLines?: string;
  };
  personalizedTips?: string[];
  eyeColor?: string;
  eyeColorHex?: string;
  skinToneHex?: string;
  createdAt: Date;
}

interface FitnessStore {
  // Food Analysis
  foodAnalyses: FoodAnalysis[];
  selectedFoodAnalysis: FoodAnalysis | null;
  setFoodAnalyses: (analyses: FoodAnalysis[]) => void;
  addFoodAnalysis: (analysis: FoodAnalysis) => void;
  setSelectedFoodAnalysis: (analysis: FoodAnalysis | null) => void;

  // Daily Macros
  dailyMacros: DailyMacro[];
  setDailyMacros: (macros: DailyMacro[]) => void;
  addDailyMacro: (macro: DailyMacro) => void;
  updateDailyMacro: (id: string, updates: Partial<DailyMacro>) => void;

  // Habits
  habits: Habit[];
  setHabits: (habits: Habit[]) => void;
  addHabit: (habit: Habit) => void;
  toggleHabit: (id: string) => void;
  deleteHabit: (id: string) => void;

  // Progress Photos
  progressPhotos: ProgressPhoto[];
  setProgressPhotos: (photos: ProgressPhoto[]) => void;
  addProgressPhoto: (photo: ProgressPhoto) => void;

  // User Data
  height?: number;
  weight?: number;
  goalWeight?: number;
  bodyFatPercentage?: number;
  skinColor?: string;
  hairColor?: string;
  eyeColor?: string;
  setUserData: (data: {
    height?: number;
    weight?: number;
    goalWeight?: number;
    bodyFatPercentage?: number;
    skinColor?: string;
    hairColor?: string;
    eyeColor?: string;
  }) => void;

  // Body Analysis
  bodyAnalyses: BodyAnalysis[];
  selectedBodyAnalysis: BodyAnalysis | null;
  setBodyAnalyses: (analyses: BodyAnalysis[]) => void;
  addBodyAnalysis: (analysis: BodyAnalysis) => void;
  setSelectedBodyAnalysis: (analysis: BodyAnalysis | null) => void;

  // Skin Analysis
  skinAnalyses: SkinAnalysis[];
  selectedSkinAnalysis: SkinAnalysis | null;
  setSkinAnalyses: (analyses: SkinAnalysis[]) => void;
  addSkinAnalysis: (analysis: SkinAnalysis) => void;
  setSelectedSkinAnalysis: (analysis: SkinAnalysis | null) => void;

  // Language
  language: 'en' | 'ar';
  setLanguage: (lang: 'en' | 'ar') => void;

  // Daily Feedback
  dailyFeedback?: string;
  setDailyFeedback: (feedback: string) => void;

  // UI State
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const useFitnessStore = create<FitnessStore>((set) => ({
  // Food Analysis
  foodAnalyses: [],
  selectedFoodAnalysis: null,
  setFoodAnalyses: (analyses) => set({ foodAnalyses: analyses }),
  addFoodAnalysis: (analysis) =>
    set((state) => ({ foodAnalyses: [...state.foodAnalyses, analysis] })),
  setSelectedFoodAnalysis: (analysis) => set({ selectedFoodAnalysis: analysis }),

  // Daily Macros
  dailyMacros: [],
  setDailyMacros: (macros) => set({ dailyMacros: macros }),
  addDailyMacro: (macro) =>
    set((state) => ({ dailyMacros: [...state.dailyMacros, macro] })),
  updateDailyMacro: (id, updates) =>
    set((state) => ({
      dailyMacros: state.dailyMacros.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    })),

  // Habits
  habits: [],
  setHabits: (habits) => set({ habits }),
  addHabit: (habit) => set((state) => ({ habits: [...state.habits, habit] })),
  toggleHabit: (id) =>
    set((state) => ({
      habits: state.habits.map((h) =>
        h.id === id
          ? { ...h, completed: !h.completed, completedAt: !h.completed ? new Date() : undefined }
          : h
      ),
    })),
  deleteHabit: (id) =>
    set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),

  // Progress Photos
  progressPhotos: [],
  setProgressPhotos: (photos) => set({ progressPhotos: photos }),
  addProgressPhoto: (photo) =>
    set((state) => ({ progressPhotos: [...state.progressPhotos, photo] })),

  // User Data
  height: undefined,
  weight: undefined,
  goalWeight: undefined,
  bodyFatPercentage: undefined,
  skinColor: undefined,
  hairColor: undefined,
  eyeColor: undefined,
  setUserData: (data) => set((state) => ({ ...state, ...data })),

  // Body Analysis
  bodyAnalyses: [],
  selectedBodyAnalysis: null,
  setBodyAnalyses: (analyses) => set({ bodyAnalyses: analyses }),
  addBodyAnalysis: (analysis) =>
    set((state) => ({ bodyAnalyses: [...state.bodyAnalyses, analysis] })),
  setSelectedBodyAnalysis: (analysis) => set({ selectedBodyAnalysis: analysis }),

  // Skin Analysis
  skinAnalyses: [],
  selectedSkinAnalysis: null,
  setSkinAnalyses: (analyses) => set({ skinAnalyses: analyses }),
  addSkinAnalysis: (analysis) =>
    set((state) => ({ skinAnalyses: [...state.skinAnalyses, analysis] })),
  setSelectedSkinAnalysis: (analysis) => set({ selectedSkinAnalysis: analysis }),

  // Language
  language: 'en',
  setLanguage: (lang) => set({ language: lang }),

  // Daily Feedback
  dailyFeedback: undefined,
  setDailyFeedback: (feedback) => set({ dailyFeedback: feedback }),

  // UI State
  activeTab: 'food',
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
