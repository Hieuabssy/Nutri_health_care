"use client";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface MacroRingProps {
  protein: number;
  carb: number;
  fat: number;
}

export default function MacroRing({ protein, carb, fat }: MacroRingProps) {
  const data = [
    { name: 'Protein', value: protein, color: '#DC2626' }, // red
    { name: 'Carb', value: carb, color: '#2563EB' },    // blue
    { name: 'Fat', value: fat, color: '#EAB308' },      // yellow
  ];

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: any) => [`${value}g`, '']}
            contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB' }}
          />
          <Legend verticalAlign="bottom" height={36} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
