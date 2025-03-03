"use client"

import React from 'react';
import Image from 'next/image';
import { useRouter } from "next/navigation";

interface Category {
  id:number
  title: string;
  imageUrl: string | null | undefined;
  slug: string;
  parent_id?:number | null
}

interface CategorySectionProps {
  categories: Category[];
}

const CategorySection: React.FC<CategorySectionProps> = ({categories}) => {
    const router = useRouter();
    return (
        <section className="container mx-auto px-4 my-16">
            <h2 className="text-3xl font-bold mb-8 text-center">Shop By Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {categories.map((category) => (
                   <button
                     key={category.id}
                     onClick={() => router.push("/collections")}
                     className="relative group h-64 overflow-hidden rounded-lg shadow-md"
                   >
                        {category.imageUrl ? (
                          <Image
                                    src={category.imageUrl}
                              alt={category.title}
                              fill
                              className="object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                        ) : null}
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                           <h3 className="text-2xl font-semibold text-white relative px-6 py-3 bg-black bg-opacity-40 rounded-md">
                                 {category.title}
                            </h3>
                        </div>
                    </button>
                ))}
            </div>
        </section>
    );
};

export default CategorySection;