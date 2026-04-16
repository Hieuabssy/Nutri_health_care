"use client";
import React, { useState, useEffect } from 'react';
import MealCard from '@/components/meal/MealCard';
import { useNutritionStore } from '@/store/nutritionStore';
import { Meal } from '@/types';

// Mock recommendations
const MOCK_RECOMMENDATIONS: Meal[] = [
  { id: 'r1', name: 'Salad Ức Gà', type: 'lunch', date: '', calories: 350, protein: 40, carb: 15, fat: 12, imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80' },
  { id: 'r2', name: 'Cá Hồi Áp Chảo', type: 'dinner', date: '', calories: 420, protein: 35, carb: 0, fat: 28, imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&q=80' },
  { id: 'r3', name: 'Sinh Tố Bơ Chuối', type: 'snack', date: '', calories: 280, protein: 5, carb: 35, fat: 15, imageUrl: 'https://images.unsplash.com/photo-1623065422900-058e0a30b4da?w=400&q=80' },
  { id: 'r4', name: 'Bò Bít Tết & Khoai Tây', type: 'dinner', date: '', calories: 650, protein: 50, carb: 45, fat: 30, imageUrl: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&q=80' },
  { id: 'r5', name: 'Bánh Mì Trứng Ngải Cứu', type: 'breakfast', date: '', calories: 300, protein: 15, carb: 30, fat: 12, imageUrl: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400&q=80' },
  { id: 'r6', name: 'Yến Mạch Sữa Chua', type: 'breakfast', date: '', calories: 250, protein: 12, carb: 35, fat: 5, imageUrl: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400&q=80' },
];

export default function RecommendPage() {
  const { addMeal } = useNutritionStore();
  const [goal, setGoal] = useState('lose');
  const [mealType, setMealType] = useState('lunch');
  const [maxCal, setMaxCal] = useState(500);
  const [loading, setLoading] = useState(false);
  const [meals, setMeals] = useState<Meal[]>([]);

  useEffect(() => {
    fetchRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal, mealType]);

  const fetchRecommendations = async () => {
    setLoading(true);
    // Simulate API delay
    await new Promise(res => setTimeout(res, 800));
    const filtered = MOCK_RECOMMENDATIONS.filter(m => {
      if (m.type && m.type !== mealType) return false;
      if (m.calories > maxCal) return false;
      return true;
    });
    setMeals(filtered.length > 0 ? filtered : MOCK_RECOMMENDATIONS.slice(0, 4));
    setLoading(false);
  };

  const handleAdd = (meal: Meal) => {
    addMeal({ ...meal, id: Math.random().toString(), date: new Date().toISOString() });
    alert(`Đã thêm ${meal.name} vào nhật ký hôm nay!`);
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Gợi ý bữa ăn</h1>
        <p className="text-gray-500">Tìm kiếm các món ăn phù hợp với mục tiêu của bạn.</p>
      </div>

      <div className="bg-white p-4 rounded-lg border flex flex-col md:flex-row gap-4">
        <div className="flex-1 shrink-0">
          <label className="block text-sm text-gray-600 mb-1">Mục tiêu</label>
          <select className="w-full border rounded-md p-2" value={goal} onChange={(e) => setGoal(e.target.value)}>
            <option value="lose">Giảm cân</option>
            <option value="gain">Tăng cơ</option>
            <option value="maintain">Duy trì</option>
          </select>
        </div>
        <div className="flex-1 shrink-0">
          <label className="block text-sm text-gray-600 mb-1">Bữa ăn</label>
          <select className="w-full border rounded-md p-2" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option value="breakfast">Bữa sáng</option>
            <option value="lunch">Bữa trưa</option>
            <option value="dinner">Bữa tối</option>
            <option value="snack">Ăn vặt</option>
          </select>
        </div>
        <div className="flex-[2] shrink-0">
          <label className="block text-sm text-gray-600 mb-1">Max Calo: {maxCal} kcal</label>
          <input
            type="range"
            min="100" max="1500" step="50"
            className="w-full mt-2"
            value={maxCal}
            onChange={(e) => setMaxCal(Number(e.target.value))}
            onMouseUp={fetchRecommendations}
            onTouchEnd={fetchRecommendations}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-lg bg-white border"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {meals.map(meal => (
            <MealCard key={meal.id} {...meal} onAdd={() => handleAdd(meal)} />
          ))}
          {meals.length === 0 && (
            <p className="text-gray-500 col-span-full">Không tìm thấy món nào thoả mãn.</p>
          )}
        </div>
      )}
    </div>
  );
}
