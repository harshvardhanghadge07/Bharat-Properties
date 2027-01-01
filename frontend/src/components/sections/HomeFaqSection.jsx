import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export const HOME_FAQS = [
  {
    question: 'How does Bharat Properties connect buyers with owners?',
    answer:
      'Bharat Properties lists apartments, villas, plots, agricultural land, and commercial spaces directly from owners across India. Buyers can send an inquiry directly to the owner or start a WhatsApp chat from the listing page.',
  },
  {
    question: 'Is it free to list a property on Bharat Properties?',
    answer:
      'Yes. Property owners can create a free listing with up to 5 photos, property details, and an interactive map pin at /post-property.',
  },
  {
    question: 'How does the 5 km nearby property map work?',
    answer:
      'Open the Map tab to view active properties pinned within a 5 km radius of your current location. You can adjust the radius (2, 5, 10, 25 km, or All India), search any Indian city or area, or tap any pin to open the listing directly.',
  },
  {
    question: 'What is Ask Bharat AI?',
    answer:
      'Ask Bharat AI is our built-in real estate assistant available from the bottom dock. You can search live properties by city, budget, or property type in plain language and calculate home loan EMIs.',
  },
  {
    question: 'Which cities are covered on Bharat Properties?',
    answer:
      'Bharat Properties supports listings across all 28 Indian states and 8 union territories, with dedicated city pages for Mumbai, Delhi, Bengaluru, Pune, Hyderabad, Chennai, Kolkata, Ahmedabad, Jaipur, Nagpur, Noida, and Gurugram.',
  },
]

export default function HomeFaqSection() {
  const [openIdx, setOpenIdx] = useState(0)

  return (
    <section className="estate-container py-8" aria-labelledby="faq-heading">
      <div className="estate-section-heading">
        <div>
          <p className="estate-eyebrow mb-1">Quick Answers</p>
          <h2 id="faq-heading">Frequently asked questions</h2>
        </div>
      </div>

      <div className="space-y-2.5 max-w-3xl">
        {HOME_FAQS.map((item, idx) => {
          const isOpen = openIdx === idx
          return (
            <div
              key={item.question}
              className="bg-[#0e131d] border border-[#20293a] rounded-2xl overflow-hidden transition-colors hover:border-[#3b82f6]/40"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
              >
                <span className="text-sm font-bold text-[#f4f7fc] leading-snug">
                  {item.question}
                </span>
                <ChevronDown
                  size={17}
                  className={`text-[#60a5fa] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="px-5 pb-4 text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
                  {item.answer}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
