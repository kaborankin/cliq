'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  {
    question: "What is your delivery timeframe?",
    answer: "We deliver within 3-7 business days across the UK. During peak periods, delivery may take up to 10 business days. We provide tracking information for all shipments to keep you informed throughout the delivery process."
  },
  {
    question: "Do you ship internationally?",
    answer: "Yes, we offer international shipping to most countries. Delivery times vary by location. Please refer to our shipping policy for specific details regarding your region."
  },
  {
    question: "What is your return policy?",
    answer: "We offer a 30-day return policy for unused items in their original packaging. Please contact our customer service team for return authorization before sending any items back."
  },
  {
    question: "What is your refund policy?",
    answer: "Refunds are processed within 5-7 business days after we receive your returned item. The refund will be issued to your original payment method. Please note that shipping costs are non-refundable, and a restocking fee may apply for certain items. For damaged or incorrect items, we provide full refunds including shipping costs."
  },
  {
    question: "Do you accept payments from different countries?",
    answer: "Yes, we accept international payments through all major credit cards and other secure payment methods. Currency conversion is handled automatically at checkout for your convenience."
  },
  {
    question: "Are your products original or reproductions?",
    answer: "Our products are high-quality reproductions, not vintage originals. Each item is carefully curated with attention to detail and manufactured using quality materials. All cartridges are thoroughly tested and verified to be in working condition before shipment."
  }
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
