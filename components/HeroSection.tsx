"use client";
import Image from "next/image";
import { motion } from "framer-motion";

export default function HeroSection() {
  return (
    <section className="relative h-screen">
      <Image
        src="/img1..jpg"
        fill
        style={{ objectFit: "cover" }}
        quality={100}
        priority
        alt="Hero image showing premium gym gear and essentials"
      />
      <div className="absolute inset-0 bg-black/30" /> {/* Overlay */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 p-8 pt-32 text-left max-w-4xl mx-auto"
      >
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          Shop Premium <br /> Gym Gear and <br /> Essentials
        </h1>
        <p className="text-white/90 text-xl mb-8 max-w-lg">
          Discover our collection of high-quality fitness equipment and accessories
        </p>
        <motion.a
          href="/collections"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="inline-block bg-white text-black font-semibold py-3 px-8 rounded-full hover:bg-gray-100 transition duration-300"
        >
          Browse Collections
        </motion.a>
      </motion.div>
    </section>
  );
}
