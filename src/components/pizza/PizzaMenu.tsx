'use client';

import { useState } from 'react';
import { PizzaCard } from '@/components/pizza/PizzaCard';
import { Pizza, PizzaSize, Topping } from '@/types';

interface PizzaMenuProps {
  pizzas: Pizza[];
  sizes: PizzaSize[];
  toppings: Topping[];
}

export function PizzaMenu({ pizzas, sizes, toppings }: PizzaMenuProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', ...Array.from(new Set(pizzas.map(pizza => pizza.category)))];
  const filteredPizzas = selectedCategory === 'all'
    ? pizzas
    : pizzas.filter(pizza => pizza.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-4 justify-center mb-8">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-700 hover:bg-orange-100 border border-gray-300'
            }`}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      {/* Pizza Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredPizzas.map((pizza) => (
          <PizzaCard
            key={pizza.id}
            pizza={pizza}
            sizes={sizes}
            toppings={toppings}
          />
        ))}
      </div>

      {filteredPizzas.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No pizzas available in this category.
          </p>
        </div>
      )}
    </div>
  );
}
