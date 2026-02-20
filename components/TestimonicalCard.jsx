// components/ui/testimonial-card.jsx
import { Quote } from "lucide-react";

export function TestimonialCard({ quote, author, role, avatar }) {
  return (
    <div className="p-6 rounded-xl bg-white dark:bg-gray-800 shadow-lg dark:shadow-gray-900/30 border border-gray-100 dark:border-gray-700">
      <Quote className="w-8 h-8 text-blue-600/20 dark:text-blue-400/20 mb-4" />
      <p className="text-gray-700 dark:text-gray-300 mb-6">{quote}</p>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400" />
        <div>
          <div className="font-semibold text-gray-900 dark:text-white">{author}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">{role}</div>
        </div>
      </div>
    </div>
  );
}