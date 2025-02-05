'use client';

import { useCategories } from '@/context/CategoryContext';
import clsx from 'clsx';
import Link from 'next/link';

export function CategorySidebar() {
  const { categories, selectedCategory, loading } = useCategories();

  if (loading) {
    return <div className="animate-pulse h-screen w-64 bg-gray-100 dark:bg-gray-800" />;
  }

  return (
    <aside className="w-64 h-screen bg-white dark:bg-gray-800 border-r dark:border-gray-700 overflow-y-auto">
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Categories</h2>
        <ul className="space-y-2">
          <li>
            <Link href="/products">
              <button
                className={clsx(
                  "w-full text-left px-4 py-2 rounded",
                  selectedCategory === null
                    ? "bg-primary text-white"
                    : "hover:bg-gray-100 dark:hover:bg-gray-700"
                )}
              >
                All Products
              </button>
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <Link href={`/collections/${decodeURIComponent(category.slug)}`}>
                <button
                  className={clsx(
                    "w-full text-left px-4 py-2 rounded",
                    selectedCategory === category.slug
                      ? "bg-primary text-white"
                      : "hover:bg-gray-100 dark:hover:bg-gray-700"
                  )}
                >
                  {category.title}
                </button>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}