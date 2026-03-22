import { useState } from "react";
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

const faqData = [
  {
    question: "How does the platform work?",
    answer:
      "Labour Market connects you with skilled local artisans based on your location and service needs. Just search for the service you need, browse available artisans, and contact the one that fits your needs.",
  },
  {
    question: "Is it free to use the platform?",
    answer:
      "Yes! Browsing services and artisan profiles is completely free. To access contact details or start a chat, a subscription is required.",
  },
  {
    question: "How do you verify artisans on the platform?",
    answer:
      "Every artisan undergoes a verification process before being listed. We also rely on community reviews and reports to ensure continued quality and trust.",
  },
  {
    question: "Can I leave a review after using an artisan’s service?",
    answer:
      "Absolutely! After a completed job, you’ll be prompted to leave a rating and review. Your feedback helps others and rewards great service.",
  },
  {
    question: "What if the artisan doesn't show up or delivers poor service?",
    answer:
      "We take complaints seriously. You can report issues directly through the platform. Artisans with repeated complaints may be suspended or removed.",
  },
  {
    question: "How do I pay for services?",
    answer:
      "Payments are made directly between you and the artisan. You’re free to agree on payment terms, method, and schedule that work for both parties.",
  },
  {
    question: "Is my location shared with artisans automatically?",
    answer:
      "No. Your location is used only to suggest nearby artisans. You control when and how to share your exact address during communication.",
  },
  {
    question: "I’m an artisan. How can I join Labour Market?",
    answer:
      "Click on “Join as an Artisan” and fill out your profile. Once submitted and approved, your services will be visible to potential clients.",
  },
  {
    question: "Can I cancel a booking or appointment?",
    answer:
      "Yes, you can cancel any scheduled appointment before the agreed service time. We encourage early communication to avoid inconvenience.",
  },
  {
    question: "Is customer support available?",
    answer:
      "Yes! You can reach us via the Contact Us page, in-app chat, or email. Our team is always ready to assist you.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // Split FAQ into two chunks of 5 items each
  const column1 = faqData.slice(0, 5);
  const column2 = faqData.slice(5, 10);

  return (
    <div className="lg:max-w-[100%]  lg:px-40 mx-auto px-4 py-8 lg:mb-12">
      <h2 className="text-2xl font-bold mb-6 lg:text-3xl lg:mb-8 text-center">Frequently Asked Questions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[column1, column2].map((column, colIndex) => (
          <div key={colIndex} className="space-y4">
            {column.map((item, index) => {
              const itemIndex = colIndex * 5 + index;
              const isOpen = openIndex === itemIndex;
              return (
                <div
                  key={itemIndex}
                  className=" w-full border-gray-200 rounded-lg shadow-sm overflow-hidden transition-all"
                >
                  <button
                    onClick={() => toggle(itemIndex)}
                    className="w-full text-left lg:text-xl px-4 py-3 bg-white duration-100 transition ease-in hover:bg-gray-100 hover:text-blue-500 flex justify-between items-center"
                  >
                    <span className="font- hover:text-blue-500 duration-100 transition ease-in">{item.question}</span>
                    {isOpen ? (
                      <ChevronUpIcon className="w-5 h-5 border p-1  rounded-full text-gray-600" />
                    ) : (
                      <ChevronDownIcon className="w-5 h-5 border p-1 rounded-full text-gray-600" />
                    )}
                  </button>
                  <div
                    className={`px-4 text-gray-700 lg:text-xl bg-gray-50 transition-all duration-300 ease-in-out ${isOpen ? 'max-h-40 py-3' : 'max-h-0 overflow-hidden py-0'
                      }`}
                  >
                    {item.answer}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
