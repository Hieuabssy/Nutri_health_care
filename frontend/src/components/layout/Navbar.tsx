"use client";
import { Menu, Apple } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="bg-white border-b h-16 flex items-center justify-between px-4 md:hidden">
      <div className="flex items-center gap-2">
        <Menu className="w-6 h-6 text-gray-700" />
        <Apple className="w-6 h-6 text-green-600 ml-2" />
        <span className="text-lg font-bold">NutriHealth</span>
      </div>
      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
        U
      </div>
    </header>
  );
}
