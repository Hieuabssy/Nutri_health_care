"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BookOpen, Utensils, MessageSquare, User, Apple } from 'lucide-react';
import clsx from 'clsx';

export default function Sidebar() {
  const pathname = usePathname();

  const links = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Nhật ký', href: '/meal-log', icon: BookOpen },
    { name: 'Gợi ý', href: '/recommend', icon: Utensils },
    { name: 'AI Coach', href: '/coach', icon: MessageSquare },
    { name: 'Hồ sơ', href: '/profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-white border-r h-screen hidden md:flex flex-col">
      <div className="p-6 flex items-center gap-2">
        <Apple className="w-8 h-8 text-green-600" />
        <span className="text-xl font-bold">NutriHealth</span>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname.startsWith(link.href);
          return (
            <Link
              key={link.name}
              href={link.href}
              className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                isActive ? "bg-green-600 text-white" : "text-gray-700 hover:bg-gray-100"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{link.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
