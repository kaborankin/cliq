'use client';

import { useCategories } from '@/context/CategoryContext';
import clsx from 'clsx';

export function CategorySidebar() {
    const { categories, selectedCategory, loading } = useCategories(); // removed setSelectedCategory

    const handleCategoryClick = () => {
        // Disabled action on click.
    };

  if (loading) {
    return <div className="animate-pulse h-screen w-64 bg-gray-100 dark:bg-gray-800" />;
  }

  return (
    <aside className="w-64 h-screen bg-white dark:bg-gray-800 border-r dark:border-gray-700 overflow-y-auto">
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Categories</h2>
        <ul className="space-y-2">
          <li>
              <button
                  onClick={() => handleCategoryClick()}
                  className={clsx(
                      "w-full text-left px-4 py-2 rounded",
                      selectedCategory === null
                          ? "bg-primary text-white"
                          : "hover:bg-gray-100 dark:hover:bg-gray-700"
                  )}
              >
                  All Products
              </button>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <button
                onClick={() => handleCategoryClick()}
                  className={clsx(
                      "w-full text-left px-4 py-2 rounded",
                      selectedCategory === category.slug
                          ? "bg-primary text-white"
                          : "hover:bg-gray-100 dark:hover:bg-gray-700"
                  )}
              >
                  {category.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}