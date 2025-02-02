// components/product/Accordion.tsx
'use client';

import React, { useState } from 'react';
import { BiChevronDown, BiChevronUp } from 'react-icons/bi';

interface AccordionProps {
    title: string;
    content: string;
}

const Accordion: React.FC<AccordionProps> = ({ title, content }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="mt-4 border border-gray-300 rounded-md overflow-hidden">
            <button
                className="w-full flex items-center justify-between p-4 text-left font-semibold"
                onClick={() => setIsOpen(!isOpen)}
            >
                {title}
                 <span>{isOpen ? <BiChevronUp size={24} /> : <BiChevronDown size={24} />}</span>
            </button>
            {isOpen && (
                <div className="p-4 whitespace-pre-line">
                   {content}
                 </div>
            )}
        </div>
    );
};

export default Accordion;