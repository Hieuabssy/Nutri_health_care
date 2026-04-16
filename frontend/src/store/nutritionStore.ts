import { create } from 'zustand';
import { Meal, NutritionGoal } from '@/types';

interface NutritionState {
  todayMeals: Meal[];
  userGoal: NutritionGoal;
  streak: number;
  addMeal: (meal: Meal) => void;
  removeMeal: (id: string) => void;
  setGoal: (goal: NutritionGoal) => void;
  setTodayMeals: (meals: Meal[]) => void;
}

export const useNutritionStore = create<NutritionState>((set) => ({
  todayMeals: [],
  userGoal: {
    dailyCalories: 2000,
    dailyProtein: 150,
    dailyCarb: 200,
    dailyFat: 65,
    goalType: 'maintain'
  },
  streak: 5,
  addMeal: (meal) => set((state) => ({ todayMeals: [...state.todayMeals, meal] })),
  removeMeal: (id) => set((state) => ({ todayMeals: state.todayMeals.filter(m => m.id !== id) })),
  setGoal: (goal) => set({ userGoal: goal }),
  setTodayMeals: (meals) => set({ todayMeals: meals }),
}));
