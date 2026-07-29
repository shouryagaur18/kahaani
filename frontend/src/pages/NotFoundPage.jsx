import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-6">
      <div className="w-16 h-16 rounded-full bg-beige-200 text-terracotta-500 flex items-center justify-center shadow-cozy">
        <Coffee className="w-8 h-8" />
      </div>

      <h1 className="font-serif text-6xl font-bold text-coffee-900 dark:text-cream-100">
        404
      </h1>

      <div className="space-y-2 max-w-md">
        <h2 className="font-serif text-2xl font-semibold text-coffee-900 dark:text-cream-100">
          This story took a quiet detour...
        </h2>
        <p className="text-xs text-charcoal-600 dark:text-cream-300">
          The page you are looking for might have been moved or does not exist. Take a sip of tea and head back home.
        </p>
      </div>

      <Link
        to="/"
        className="px-6 py-3 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-semibold shadow-cozy flex items-center gap-2 transition-all"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Kahaani Homepage
      </Link>
    </div>
  );
}
