"use client";
import React, { useEffect, useState } from 'react';
import { useNutritionStore } from '@/store/nutritionStore';
import { apiClient } from '@/lib/api-client';
import CalorieBar from '@/components/charts/CalorieBar';
import MacroRing from '@/components/charts/MacroRing';
import MealCard from '@/components/meal/MealCard';

const mockChartData = [
  { day: 'T2', cal: 1800 },
  { day: 'T3', cal: 2100 },
  { day: 'T4', cal: 1950 },
  { day: 'T5', cal: 2000 },
  { day: 'T6', cal: 2200 },
  { day: 'T7', cal: 2500 },
  { day: 'CN', cal: 1900 },
];

export default function DashboardPage() {
  const { todayMeals, userGoal, setTodayMeals } = useNutritionStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const meals = await apiClient.get<any[]>('/api/meals/today');
        setTodayMeals(meals);
      } catch (error) {
        // mock data on failure
        setTodayMeals([
          { id: '1', name: 'Phở Bò', type: 'breakfast', date: '2026-04-11', calories: 450, protein: 30, carb: 50, fat: 15 },
          { id: '2', name: 'Cơm Tấm', type: 'lunch', date: '2026-04-11', calories: 700, protein: 40, carb: 80, fat: 20 },
        ]);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [setTodayMeals]);

  if (loading) {
    return <div className="flex items-center justify-center p-8"><div className="w-8 h-8 rounded-full border-4 border-green-600 border-t-transparent animate-spin"></div></div>;
  }

  const dateStr = new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const totalCal = todayMeals.reduce((acc, m) => acc + m.calories, 0);
  const totalProtein = todayMeals.reduce((acc, m) => acc + m.protein, 0);
  const totalCarb = todayMeals.reduce((acc, m) => acc + m.carb, 0);
  const totalFat = todayMeals.reduce((acc, m) => acc + m.fat, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Xin chào, Người dùng!</h1>
        <p className="text-gray-500">{dateStr}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Calo', val: totalCal, target: userGoal.dailyCalories, unit: 'kcal' },
          { label: 'Protein', val: totalProtein, target: userGoal.dailyProtein, unit: 'g' },
          { label: 'Carb', val: totalCarb, target: userGoal.dailyCarb, unit: 'g' },
          { label: 'Fat', val: totalFat, target: userGoal.dailyFat, unit: 'g' },
        ].map(item => (
          <div key={item.label} className="bg-white p-4 rounded-lg border flex flex-col gap-1">
            <span className="text-gray-500 text-sm">{item.label} hôm nay</span>
            <span className="text-xl font-bold text-gray-800">
              {item.val.toLocaleString()} <span className="text-sm text-gray-500 font-normal">/ {item.target.toLocaleString()} {item.unit}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg border">
          <h2 className="font-bold text-gray-800 mb-4">Biểu đồ calo 7 ngày</h2>
          <CalorieBar data={mockChartData} />
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h2 className="font-bold text-gray-800 mb-4">Biểu đồ macro hôm nay</h2>
          <MacroRing protein={totalProtein} carb={totalCarb} fat={totalFat} />
        </div>
      </div>

      <div>
        <h2 className="font-bold text-gray-800 mb-4 text-xl">Danh sách bữa ăn hôm nay</h2>
        {todayMeals.length === 0 ? (
          <div className="bg-white border border-dashed rounded-lg p-8 text-center text-gray-500">
            Chưa có bữa ăn nào được ghi lại hôm nay.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todayMeals.map(meal => (
              <MealCard key={meal.id} {...meal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
