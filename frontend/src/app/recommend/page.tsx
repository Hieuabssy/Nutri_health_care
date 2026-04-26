"use client";
import React, { useState, useEffect } from 'react';
import MealCard from '@/components/meal/MealCard';
import { useNutritionStore } from '@/store/nutritionStore';
import { Meal } from '@/types';
import { mlApiClient } from '@/lib/api-client';

export default function RecommendPage() {
  const { addMeal } = useNutritionStore();
  const [goal, setGoal] = useState('lose_weight');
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
    try {
      const response = await mlApiClient.recommend({
        goal,
        max_cal: maxCal,
        meal_type: mealType,
        allergies: [],
        max_cook_time: 30,
        recently_eaten: [],
        top_k: 10,
      });
      const mappedMeals: Meal[] = response.recommendations.map((item) => ({
        id: item.food_id,
        name: item.name,
        type: mealType as Meal['type'],
        date: '',
        calories: Math.round(item.calories_per_person),
        protein: Number(item.protein.toFixed(1)),
        carb: Number(item.carb.toFixed(1)),
        fat: Number(item.fat.toFixed(1)),
        imageUrl: item.image_url || undefined,
      }));
      setMeals(mappedMeals);
    } catch (error) {
      console.error(error);
      setMeals([]);
      alert('Không lấy được gợi ý từ ml_service. Kiểm tra service ở cổng 8001.');
    } finally {
      setLoading(false);
    }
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
            <option value="lose_weight">Giảm cân</option>
            <option value="gain_muscle">Tăng cơ</option>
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
