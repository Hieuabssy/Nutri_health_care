"use client";
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Apple } from 'lucide-react';

interface OnboardForm {
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  goal: string;
  allergies: string[];
}

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const router = useRouter();
  const { register, handleSubmit, formState: { isSubmitting }, trigger } = useForm<OnboardForm>({
    defaultValues: {
      allergies: []
    }
  });

  const nextStep = async () => {
    let isValid = false;
    if (step === 1) isValid = await trigger(['name', 'age', 'gender']);
    if (step === 2) isValid = await trigger(['height', 'weight', 'goal']);
    if (isValid) setStep(s => s + 1);
  };

  const prevStep = () => setStep(s => s - 1);

  const onSubmit = async (data: OnboardForm) => {
    try {
      await new Promise(res => setTimeout(res, 1500));
      router.push('/dashboard');
    } catch (e) {
      alert("Đã xảy ra lỗi khi lưu thông tin.");
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl border w-full max-w-lg shadow-sm flex flex-col overflow-hidden">
        <div className="bg-green-600 p-6 text-white text-center flex flex-col items-center">
           <Apple className="w-12 h-12 mb-2" />
           <h1 className="text-2xl font-bold">Chào mừng đến với NutriHealth</h1>
           <p className="opacity-90 mt-1 text-sm">Cùng thiết lập hồ sơ cá nhân của bạn nhé</p>
        </div>
        
        <div className="flex justify-center gap-2 p-4 border-b bg-gray-50">
          {[1,2,3].map(s => (
            <div key={s} className={`h-2 flex-1 rounded-full ${step >= s ? 'bg-green-600' : 'bg-gray-300'}`}></div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 flex flex-col gap-6">
          {step === 1 && (
            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-gray-800">Thông tin cơ bản</h2>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Tên của bạn</label>
                <input {...register('name', { required: true })} className="w-full border rounded-md p-2" placeholder="VD: Nguyễn Văn A" />
              </div>
              <div className="grid grid-cols-2 gap-4">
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
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-gray-800">Chỉ số sức khoẻ</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Chiều cao (cm)</label>
                  <input type="number" {...register('height', { required: true })} className="w-full border rounded-md p-2" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Cân nặng (kg)</label>
                  <input type="number" {...register('weight', { required: true })} className="w-full border rounded-md p-2" />
                </div>
              </div>
              <div>
                 <label className="block text-sm text-gray-600 mb-1">Mục tiêu của bạn</label>
                 <select {...register('goal', { required: true })} className="w-full border rounded-md p-2">
                  <option value="lose">Giảm cân</option>
                  <option value="gain">Tăng cơ</option>
                  <option value="maintain">Duy trì vóc dáng</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4">
              <h2 className="text-xl font-bold text-gray-800">Dị ứng & Kiêng cữ</h2>
              <p className="text-sm text-gray-500">Chọn các thành phần bạn không thể ăn:</p>
              <div className="grid grid-cols-2 gap-3">
                {['Đậu phộng', 'Hải sản', 'Sữa', 'Gluten', 'Trứng', 'Đậu nành'].map(item => (
                  <label key={item} className="flex items-center gap-2 border p-3 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input type="checkbox" value={item} {...register('allergies')} className="w-4 h-4 text-green-600 rounded" />
                    <span className="text-gray-700">{item}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between mt-4 border-t pt-4">
            <button 
              type="button" 
              onClick={prevStep}
              className={`px-4 py-2 text-gray-600 font-medium ${step === 1 ? 'invisible' : ''}`}
            >
              Quay lại
            </button>
            
            {step < 3 ? (
              <button 
                type="button" 
                onClick={nextStep}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Tiếp theo
              </button>
            ) : (
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:bg-gray-400"
              >
                {isSubmitting ? 'Đang xử lý...' : 'Hoàn tất'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
