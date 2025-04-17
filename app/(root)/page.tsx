"use client"; // Add this directive to make it a Client Component

import HeroSection from '@/components/HeroSection';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Gamepad2, Rss, Sparkles } from 'lucide-react';
import { useState } from 'react';

export const dynamic = 'force-dynamic'; 

const retroCartridges = [
  {
    id: '1',
    title: "Pokemon  Ruby",
    description: "Classic monster-catching adventure.",
    image: "/images/cartridge-red.png",
    fallbackImage: "https://placehold.co/300x200/f87171/4a044e?text=Pixelmon+Red",
    price: "7.99",
    slug: "/products/pixelmon-red",
    color: "bg-red-500",
  },
  {
    id: '2',
    title: "Pokemon Sapphire",
    description: "Gotta catch 'em all, the blue way!",
    image: "/images/cartridge-blue.png",
    fallbackImage: "https://placehold.co/300x200/60a5fa/1e1b4b?text=Pixelmon+Blue",
    price: "7.99",
    slug: "/products/pixelmon-blue",
    color: "bg-blue-500",
  },
  {
    id: '3',
    title: "Pokemon Emerald",
    description: "An epic 8-bit journey.",
    image: "/images/cartridge-green.png",
    fallbackImage: "https://placehold.co/300x200/4ade80/064e3b?text=Zelda+Pixel",
    price: "7.99",
    slug: "/products/zelda-pixel-quest",
    color: "bg-green-500",
  },
   {
    id: '4',
    title: "Pokemon Yellow",
    description: "Jump and run in classic style.",
    image: "/images/cartridge-yellow.png",
    fallbackImage: "https://placehold.co/300x200/facc15/78350f?text=Marioland",
    price: "11.50",
    slug: "/products/super-marioland-retro",
    color: "bg-yellow-500",
  },
];

export default function Home() {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setFailedImages(prev => ({
      ...prev,
      [id]: true
    }));
  };

  return (
    <>
      <main className="bg-yellow-50 text-indigo-900">
        <HeroSection />

        <section className="py-16 px-4 container mx-auto">
          <h2 className="text-3xl md:text-4xl text-center mb-12" style={{ fontFamily: "'Press Start 2P', cursive" }}>
            Featured Games
            
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {retroCartridges.map((cartridge, index) => (
              <motion.div
                key={cartridge.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5, boxShadow: "0px 10px 20px rgba(49, 46, 129, 0.3)" }}
                className="group"
              >
                <Link href={cartridge.slug} className="block">
                  <div className={`border-4 border-indigo-900 rounded-lg overflow-hidden shadow-lg h-full flex flex-col ${cartridge.color.replace('bg-', 'bg-opacity-20')} hover:border-emerald-500 transition-colors`}>
                     <div className={`${cartridge.color} h-10 flex items-center justify-center text-white font-bold text-xs`}>
                       {cartridge.title.split(' ')[0]}
                     </div>
                     <div className="relative h-48 bg-slate-100 p-4 flex items-center justify-center">
                       <Image
                         src={failedImages[cartridge.id] ? cartridge.fallbackImage : cartridge.image}
                         alt={cartridge.title}
                         width={150}
                         height={100}
                         className="object-contain max-h-full max-w-full transition-transform duration-300 group-hover:scale-110"
                         onError={() => handleImageError(cartridge.id)}
                       />
                     </div>
                     <div className="p-4 flex flex-col flex-grow bg-white">
                       <h3 className="text-sm mb-2 uppercase text-center text-indigo-900" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                         {cartridge.title}
                       </h3>
                       <p className="text-xs text-slate-600 mb-3 flex-grow text-center" style={{ fontFamily: "'VT323', monospace" }}>
                         {cartridge.description}
                       </p>
                       <p className="text-lg text-emerald-600 font-bold text-center" style={{ fontFamily: "'VT323', monospace" }}>
                         £{cartridge.price}
                       </p>
                     </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
           <div className="text-center mt-12">
              <Link
                href="/collections"
                className="btn-pixel bg-primary text-primary-foreground hover:bg-emerald-700"
              >
                View All Collections
              </Link>
            </div>
        </section>

        <section className="py-16 bg-indigo-900 text-yellow-100 px-4">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl md:text-4xl mb-4 text-emerald-400" style={{ fontFamily: "'Press Start 2P', cursive" }}>
              Why Go Retro?
            </h2>
            <p className="text-xl mb-12 max-w-3xl mx-auto" style={{ fontFamily: "'VT323', monospace" }}>
              Rediscover the magic of classic gaming. Simple, challenging, and endlessly fun. It&apos;s nostalgia you can hold in your hand.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { title: 'Pure Gameplay', desc: 'No distractions, just pure pixel-perfect fun.', icon: <Gamepad2 size={48} className="mx-auto mb-4 text-emerald-400" /> },
                { title: 'Collectible Treasures', desc: 'Own a piece of gaming history.', icon: <Sparkles size={48} className="mx-auto mb-4 text-emerald-400" /> },
                { title: 'Techy Nostalgia', desc: 'The iconic designs that started it all.', icon: <Rss size={48} className="mx-auto mb-4 text-emerald-400" /> },
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ delay: i * 0.15 }}
                  className="p-6 border-2 border-emerald-400 rounded-md bg-indigo-800 hover:bg-indigo-700 transition-colors"
                >
                  {feature.icon}
                  <h3 className="text-lg mb-2 text-yellow-100" style={{ fontFamily: "'Press Start 2P', cursive" }}>{feature.title}</h3>
                  <p className="text-md text-yellow-200" style={{ fontFamily: "'VT323', monospace" }}>{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 my-16">
          <div className="bg-white border-4 border-indigo-900 rounded-lg shadow-xl overflow-hidden p-8 md:p-12 text-center">
            <h2 className="text-3xl text-emerald-600 mb-4" style={{ fontFamily: "'Press Start 2P', cursive" }}>
              Stay in the Loop, Playa!
            </h2>
            <p className="text-lg text-indigo-800 mb-8 max-w-xl mx-auto" style={{ fontFamily: "'VT323', monospace" }}>
              Get updates on new arrivals, exclusive retro drops, and special offers delivered straight to your inbox.
            </p>
            <form className="flex flex-col sm:flex-row max-w-lg mx-auto gap-2">
              <input
                type="email"
                placeholder="Enter your email..."
                className="input-pixel flex-grow"
                required
              />
              <button
                type="submit"
                className="btn-pixel bg-accent text-accent-foreground hover:bg-pink-700"
              >
                Subscribe
              </button>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}