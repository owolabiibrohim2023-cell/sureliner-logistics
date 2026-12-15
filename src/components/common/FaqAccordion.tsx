import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { FaqItem } from '@/config/faq';

interface FaqAccordionProps {
  items: FaqItem[];
  defaultOpen?: number;
}

export function FaqAccordion({ items, defaultOpen = 0 }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpen);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={item.question}
            className={cn(
              'rounded-2xl border bg-white transition-colors',
              isOpen ? 'border-gold/30 shadow-sm' : 'border-line',
            )}
          >
            <button
              type="button"
              className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left sm:px-6"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${index}`}
              id={`faq-button-${index}`}
            >
              <span className="text-sm font-semibold text-ink sm:text-base">{item.question}</span>
              <ChevronDown
                className={cn(
                  'mt-0.5 h-5 w-5 shrink-0 text-muted transition-transform duration-200',
                  isOpen && 'rotate-180 text-gold-dark',
                )}
              />
            </button>
            {isOpen && (
              <div
                id={`faq-panel-${index}`}
                role="region"
                aria-labelledby={`faq-button-${index}`}
                className="px-5 pb-5 sm:px-6 sm:pb-6"
              >
                <p className="text-sm leading-relaxed text-muted sm:text-[0.94rem]">{item.answer}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
