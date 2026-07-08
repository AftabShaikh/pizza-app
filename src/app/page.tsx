import { Navbar } from '@/components/layout/Navbar';
import { PizzaMenu } from '@/components/pizza/PizzaMenu';
import { Pizza, PizzaSize, Topping } from '@/types';
import pizzasData from '@/data/pizzas.json';
import sizesData from '@/data/sizes.json';
import toppingsData from '@/data/toppings.json';

export default function Home() {
  const pizzas = pizzasData as Pizza[];
  const sizes = sizesData as PizzaSize[];
  const toppings = toppingsData as Topping[];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Welcome to Pizza Palace
          </h1>
          <p className="text-xl md:text-2xl mb-8">
            Fresh, handcrafted pizzas delivered to your door
          </p>
          <div className="flex justify-center">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 inline-block">
              <p className="text-lg">
                🍕 Free delivery on orders over $25
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pizza Menu */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <PizzaMenu pizzas={pizzas} sizes={sizes} toppings={toppings} />
      </div>
    </div>
  );
}
