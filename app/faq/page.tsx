'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  {
    question: "What is your delivery timeframe?",
    answer: "We typically deliver within 3-5 working days within the UK."
  },
  {
    question: "Do you ship internationally?",
    answer: "Yes, we ship to most countries. International delivery times vary by location."
  },
  {
    question: "What is your return policy?",
    answer: "We offer a 30-day return policy for unworn items in original packaging."
  },
  {
    question: "Do you accept payments from different countries?",
    answer: "Yes, we accept international payments through all major credit cards, and other secure payment methods. Currency conversion is handled automatically at checkout."
  }
  // Add more FAQs as needed
];

export default function FAQPage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-center">Frequently Asked Questions</h1>
      
      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div key={index} className="border rounded-lg">
            <button
              className="w-full p-4 text-left font-semibold flex justify-between items-center"
              onClick={() => setActiveIndex(activeIndex === index ? null : index)}
            >
              {faq.question}
              <span>{activeIndex === index ? '-' : '+'}</span>
            </button>
            <AnimatePresence>
              {activeIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="p-4 text-gray-600 border-t">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
