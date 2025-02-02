'use client'

import React from 'react';
import Image from 'next/image';

const AffiliateLinks = () => {
  const affiliateLinks = [
    {
      href: "https://shopify.pxf.io/c/5715882/1470362/13624",
      imgSrc: "https://a.impactradius-go.com/display-ad/13624-1470362",
      alt: "Shopify POS Value Props",
      width: 120,
      height: 120,
      description: "Shopify POS: Streamline Your Retail Operations"
    },
    {
      href: "https://www.tkqlhce.com/click-101243886-5656132",
      imgSrc: "https://www.800florals.com/img/FD27Dmed.jpg",
      alt: "Fresh Flower Bouquets Online",
      width: 120,
      height: 120,
      description: "Fresh Flower Bouquets: Delivered to Your Door"
    }
  ];

  return (
    <section className="py-8 bg-gray-100">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6 text-center">Recommendations & Offers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {affiliateLinks.map((link, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-4">
              <a 
                href={link.href} 
                target="_blank" 
                rel="noopener noreferrer sponsored" 
                className="block mb-4"
              >
                <Image 
                  src={link.imgSrc} 
                  alt={link.alt} 
                  width={link.width} 
                  height={link.height}
                  className="mx-auto"
                />
              </a>
              <p className="text-center text-gray-700">{link.description}</p>
            </div>
          ))}
        </div>
        {affiliateLinks.map((link, index) => (
          <Image 
            key={`pixel-${index}`}
            src="https://imp.pxf.io/i/5715882/1470362/13624"
            width={1} 
            height={1} 
            alt="" 
            className="absolute invisible"
          />
        ))}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            This section contains affiliate links. We may earn a commission if you make a purchase through these links, at no additional cost to you. As affiliate partners, we earn from qualifying purchases. Read our <a href="/TermsOfUse" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">full disclosure</a> for more information.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AffiliateLinks;