'use client';

import { useState } from 'react';

interface FaqListProps {
  items: Array<{ question: string; answer: string }>;
}

/** Accordion for the FAQ section. Receives only the current region's questions. */
export default function FaqList({ items }: FaqListProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <div className="faq__list">
      {items.map((item, index) => (
        <div
          key={index}
          className={`faq__item ${openIndex === index ? 'faq__item--open' : ''}`}
        >
          <button
            className="faq__question"
            onClick={() => toggleItem(index)}
            aria-expanded={openIndex === index}
          >
            <span className="faq__question-text">{item.question}</span>
            <span className="faq__icon">
              <span className="faq__icon-symbol">
                {openIndex === index ? '-' : '+'}
              </span>
            </span>
          </button>
          <div className={`faq__answer ${openIndex === index ? 'faq__answer--open' : ''}`}>
            <div className="faq__answer-content">{item.answer}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
