'use client';

import { useCategories } from '@/context/CategoryContext';
import clsx from 'clsx';
import Link from 'next/link';
import { getCategories } from '@/actions/getCategories';
import { useEffect } from 'react';


export function CategorySidebar() {
  const { categories, selectedCategory, setSelectedCategory, setLoading, setCategories } = useCategories();

   useEffect(() => {
    const fetchCategories = async () => {
        setLoading(true);
      try {
       const categories = await getCategories();
          setCategories(categories)
      } catch (error) {
          console.error("Error fetching categories", error);
          setCategories([])
      } finally {
           setLoading(false)
      }
    };

    fetchCategories();
  }, [setLoading, setCategories]);

  return (
    <aside className="w-64 h-screen bg-white dark:bg-gray-800 border-r dark:border-gray-700 overflow-y-auto">
      <div className="p-4">
        <h2 className="text-lg font-semibold mb-4">Categories</h2>
        <ul className="space-y-2">
          <li>
            <Link href="/products">
              <button
                onClick={() => setSelectedCategory(null)}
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
              <Link href={`/collections/${category.slug}`}>
                <button
                  onClick={() => setSelectedCategory(category.slug)}
                  className={clsx(
                    "w-full text-left px-4 py-2 rounded",
                    selectedCategory === category.slug
                      ? "bg-primary text-white"
                      : "hover:bg-gray-100 dark:hover:bg-gray-700"
                  )}
                >
                  {category.name}
                </button>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}