import { Plus } from 'lucide-react';

interface MealCardProps {
  id?: string;
  name: string;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  imageUrl?: string;
  onAdd?: () => void;
}

export default function MealCard({ name, calories, protein, carb, fat, imageUrl, onAdd }: MealCardProps) {
  return (
    <div className="bg-white border rounded-lg p-4 flex flex-col gap-3">
      {imageUrl ? (
        <div className="relative w-full h-40 rounded-md overflow-hidden bg-gray-100">
           <img src={imageUrl} alt={name} className="object-cover w-full h-full" />
        </div>
      ) : (
        <div className="w-full h-40 rounded-md bg-gray-100 flex items-center justify-center text-gray-400">
          No Image
        </div>
      )}
      <div>
        <h3 className="font-bold text-gray-800">{name}</h3>
        <p className="text-sm text-gray-500">{calories.toLocaleString()} kcal</p>
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs text-center border-t pt-3">
        <div>
          <p className="text-gray-500">Protein</p>
          <p className="font-semibold text-gray-800">{protein}g</p>
        </div>
        <div>
          <p className="text-gray-500">Carb</p>
          <p className="font-semibold text-gray-800">{carb}g</p>
        </div>
        <div>
          <p className="text-gray-500">Fat</p>
          <p className="font-semibold text-gray-800">{fat}g</p>
        </div>
      </div>
      {onAdd && (
        <button 
          onClick={onAdd}
          className="mt-2 w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-green-600 hover:text-white text-gray-800 py-2 rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" /> Thêm
        </button>
      )}
    </div>
  );
}
