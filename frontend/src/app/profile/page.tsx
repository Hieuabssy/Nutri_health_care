"use client";
import React from 'react';
import { useForm } from 'react-hook-form';
import { useNutritionStore } from '@/store/nutritionStore';
import { apiClient } from '@/lib/api-client';

interface ProfileForm {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  height: number;
  weight: number;
  dailyCalories: number;
  dailyProtein: number;
  goalType: 'lose' | 'gain' | 'maintain';
}

export default function ProfilePage() {
  const { userGoal, setGoal, streak } = useNutritionStore();
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileForm>({
    defaultValues: {
      name: 'Nguyễn Văn A',
      age: 25,
      gender: 'male',
      height: 175,
      weight: 70,
      dailyCalories: userGoal.dailyCalories,
      dailyProtein: userGoal.dailyProtein,
      goalType: userGoal.goalType,
    }
  });

  const onSubmit = async (data: ProfileForm) => {
    try {
      await new Promise(res => setTimeout(res, 1000));
      setGoal({ 
        dailyCalories: Number(data.dailyCalories), 
        dailyProtein: Number(data.dailyProtein),
        dailyCarb: userGoal.dailyCarb,
        dailyFat: userGoal.dailyFat,
        goalType: data.goalType 
      });
      alert('Cập nhật hồ sơ thành công!');
    } catch (e) {
      alert('Lỗi cập nhật hồ sơ');
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-gray-800">Hồ sơ cá nhân</h1>

      <div className="bg-white border rounded-lg p-6 flex items-center gap-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-3xl font-bold">
          A
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">Nguyễn Văn A</h2>
          <p className="text-gray-500">Chuỗi ngày liên tục: <span className="font-bold text-orange-500">{streak} ngày 🔥</span></p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white border rounded-lg p-6 flex flex-col gap-4">
        <h3 className="font-bold text-lg border-b pb-2">Thông tin cơ bản</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Tên</label>
            <input {...register('name', { required: true })} className="w-full border rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Tuổi</label>
            <input type="number" {...register('age', { required: true, min: 1 })} className="w-full border rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Giới tính</label>
            <select {...register('gender')} className="w-full border rounded-md p-2">
              <option value="male">Nam</option>
              <option value="female">Nữ</option>
              <option value="other">Khác</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Chiều cao (cm)</label>
            <input type="number" {...register('height', { required: true })} className="w-full border rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Cân nặng (kg)</label>
            <input type="number" {...register('weight', { required: true })} className="w-full border rounded-md p-2" />
          </div>
        </div>

        <h3 className="font-bold text-lg border-b pb-2 mt-4">Mục tiêu dinh dưỡng</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
             <label className="block text-sm text-gray-600 mb-1">Mục tiêu</label>
             <select {...register('goalType')} className="w-full border rounded-md p-2">
              <option value="lose">Giảm cân</option>
              <option value="gain">Tăng cơ</option>
              <option value="maintain">Duy trì</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Calo mục tiêu (kcal)</label>
            <input type="number" {...register('dailyCalories', { required: true })} className="w-full border rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Protein mục tiêu (g)</label>
            <input type="number" {...register('dailyProtein', { required: true })} className="w-full border rounded-md p-2" />
          </div>
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="mt-4 w-full md:w-auto self-end bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-lg transition-colors disabled:bg-gray-400"
        >
          {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </form>
    </div>
  );
}
