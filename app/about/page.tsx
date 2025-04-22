'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaLeaf, FaHeadset } from 'react-icons/fa'; // Import icons

const AboutPage = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto px-4 py-12"
    >
      <motion.h1 
        initial={{ y: -20 }}
        animate={{ y: 0 }}
        className="text-4xl font-bold mb-8 text-center"
      >
        About Primedep
      </motion.h1>
      
      <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
        <motion.div
          initial={{ x: -50 }}
          animate={{ x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-semibold mb-4">Our Story</h2>
          <p className="text-gray-600 mb-4">
            Founded in 2024, Primedep has been a passionate hub for gaming enthusiasts of all kinds. From nostalgic retro classics to the latest releases and collectible trading cards, our mission is to create the ultimate destination for gamers seeking quality products at accessible prices.
          </p>
          <p className="text-gray-600">
            We believe in sustainability, quality, and customer satisfaction. Every product in our collection is carefully selected to ensure it meets our high standards.
          </p>
        </motion.div>
        <motion.div 
          initial={{ x: 50 }}
          animate={{ x: 0 }}
          transition={{ delay: 0.3 }}
          className="relative h-[400px]"
        >
          <Image
            src="/images/retro-bg.jpg"
            alt="About CliqStore"
            fill
            className="object-cover rounded-lg"
          />
        </motion.div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-16">
        {[
          { title: 'Quality First', desc: 'Premium materials and craftsmanship in every product', icon: <FaCheckCircle className="text-green-500 text-3xl mb-2" /> },
          { title: 'Sustainable', desc: 'Committed to eco-friendly practices and materials', icon: <FaLeaf className="text-green-500 text-3xl mb-2" /> },
          { title: 'Customer Focus', desc: '24/7 support and hassle-free returns', icon: <FaHeadset className="text-green-500 text-3xl mb-2" /> }
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 + (i * 0.1) }}
            className="p-6 bg-gray-50 rounded-lg"
          >
            {item.icon}
            <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
            <p className="text-gray-600">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default AboutPage;
