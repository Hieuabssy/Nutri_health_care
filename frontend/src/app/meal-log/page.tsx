"use client";
import React, { useState } from 'react';
import { useNutritionStore } from '@/store/nutritionStore';
import { apiClient } from '@/lib/api-client';
import ImageUploader from '@/components/meal/ImageUploader';
import { Trash2 } from 'lucide-react';
import { Meal } from '@/types';

export default function MealLogPage() {
  const { todayMeals, removeMeal, addMeal } = useNutritionStore();
  const [loading, setLoading] = useState(false);

  const handleUpload = async (file: File) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const mockAnalyzedMeal: Meal = {
        id: Math.random().toString(),
        name: 'Món ăn từ ảnh (Phân tích AI)',
        type: 'lunch',
        date: new Date().toISOString(),
        calories: 500,
        protein: 25,
        carb: 55,
        fat: 18,
      };
      addMeal(mockAnalyzedMeal);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleScan = () => {
    alert("Chức năng quét mã vạch đang được phát triển.");
  };

  const totalCal = todayMeals.reduce((acc, m) => acc + m.calories, 0);
  const totalProtein = todayMeals.reduce((acc, m) => acc + m.protein, 0);
  const totalCarb = todayMeals.reduce((acc, m) => acc + m.carb, 0);
  const totalFat = todayMeals.reduce((acc, m) => acc + m.fat, 0);

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Nhật ký bữa ăn</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Calo tổng', val: totalCal, unit: 'kcal' },
          { label: 'Protein', val: totalProtein, unit: 'g' },
          { label: 'Carb', val: totalCarb, unit: 'g' },
          { label: 'Fat', val: totalFat, unit: 'g' },
        ].map(item => (
          <div key={item.label} className="bg-white p-3 rounded-lg border flex flex-col items-center">
            <span className="text-gray-500 text-sm">{item.label}</span>
            <span className="text-lg font-bold text-gray-800">{item.val.toLocaleString()}{item.unit}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border p-6 flex flex-col gap-4">
        <h2 className="text-lg font-bold text-gray-800">Thêm bữa ăn</h2>
        {loading ? (
          <div className="h-48 flex items-center justify-center border-2 border-dashed rounded-lg bg-gray-50">
             <div className="w-8 h-8 rounded-full border-4 border-green-600 border-t-transparent animate-spin"></div>
          </div>
        ) : (
          <ImageUploader onUpload={handleUpload} />
        )}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-gray-400 text-sm font-medium">HOẶC</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
            Nhập thủ công
          </button>
          <button onClick={handleScan} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors">
            Quét Barcode
          </button>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-4">Hôm nay</h2>
        {todayMeals.length === 0 ? (
          <p className="text-gray-500 italic">Chưa có dữ liệu.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {todayMeals.map(meal => (
              <div key={meal.id} className="bg-white border rounded-lg p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800">{meal.name}</h3>
                  <p className="text-sm text-gray-500">{meal.calories.toLocaleString()} kcal • P: {meal.protein}g • C: {meal.carb}g • F: {meal.fat}g</p>
                </div>
                <button 
                  onClick={() => removeMeal(meal.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
