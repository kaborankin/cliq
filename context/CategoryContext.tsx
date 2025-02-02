'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getCategories } from '@/actions/getCategories';
import { Category } from '@/types/Category';

interface CategoryContextType {
  categories: Category[];
  selectedCategory: string | null;
  setSelectedCategory: (slug: string | null) => void;
  setLoading: (loading: boolean) => void;
  loading: boolean;
  setCategories: (categories: Category[]) => void;
}

const CategoryContext = createContext<CategoryContextType>({
  categories: [],
  selectedCategory: null,
  setSelectedCategory: () => {},
  setLoading: () => {},
  loading: false,
  setCategories: () => {},
});

export function CategoryProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategoryState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const fetchedCategories = await getCategories();
        setCategories(fetchedCategories);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleSetSelectedCategory = (slug: string | null) => {
    setSelectedCategoryState(slug);
  };

  return (
    <CategoryContext.Provider value={{
      categories,
      selectedCategory,
      setSelectedCategory: handleSetSelectedCategory,
      loading,
      setLoading,
      setCategories
    }}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  return useContext(CategoryContext);
}