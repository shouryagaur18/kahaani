import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Heart, Feather, Send, Mail, Instagram, Twitter } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { addToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    addToast('Thank you for joining our cozy newsletter family! ☕', 'success');
    setEmail('');
  };

  return (
    <footer className="bg-beige-200 dark:bg-charcoal-900 sepia:bg-sepia-card border-t border-sand-300 dark:border-charcoal-800 transition-colors duration-300 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-sand-300/60 dark:border-charcoal-800">
          
          {/* Brand Vision */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-terracotta-500 text-white flex items-center justify-center">
                <Coffee className="w-5 h-5" />
              </div>
              <span className="font-serif text-2xl font-bold text-coffee-900 dark:text-cream-100">
                Kahaani
              </span>
            </div>
            <p className="text-sm text-charcoal-600 dark:text-cream-300 leading-relaxed pr-4">
              A peaceful, warm, and cozy corner of the internet. Here, stories are brewed slowly—focusing on personal journeys, quiet memories, travel logs, and human warmth.
            </p>
            <div className="flex items-center gap-4 text-terracotta-600 dark:text-terracotta-400 pt-2">
              <a href="#" className="hover:text-terracotta-800 transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="hover:text-terracotta-800 transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-terracotta-800 transition-colors"><Feather className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Story Categories */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-serif text-base font-semibold text-coffee-900 dark:text-cream-100">
              Cozy Categories
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-600 dark:text-cream-300">
              <li><Link to="/explore?category=travel-stories" className="hover:text-terracotta-600 transition-colors">Travel Stories</Link></li>
              <li><Link to="/explore?category=hidden-places" className="hover:text-terracotta-600 transition-colors">Hidden Places & Cafes</Link></li>
              <li><Link to="/explore?category=cozy-reads" className="hover:text-terracotta-600 transition-colors">Cozy Afternoon Reads</Link></li>
              <li><Link to="/explore?category=life-lessons" className="hover:text-terracotta-600 transition-colors">Life Lessons & Wisdom</Link></li>
              <li><Link to="/explore?category=motivational" className="hover:text-terracotta-600 transition-colors">Motivational Sparks</Link></li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="font-serif text-base font-semibold text-coffee-900 dark:text-cream-100 flex items-center gap-2">
              <Mail className="w-4 h-4 text-terracotta-500" /> Morning Coffee Dispatch
            </h4>
            <p className="text-xs text-charcoal-600 dark:text-cream-300">
              Receive one beautiful, heartwarming story delivered to your inbox every Sunday morning.
            </p>

            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 px-4 py-2.5 rounded-full bg-cream-50 dark:bg-charcoal-800 border border-sand-300 dark:border-charcoal-700 text-xs focus:outline-none focus:border-terracotta-500"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-medium shadow-cozy flex items-center gap-1.5 transition-all"
              >
                <span>Subscribe</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

        </div>

        {/* Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-charcoal-500 dark:text-cream-400 gap-4">
          <p>© {new Date().getFullYear()} Kahaani Platform. Built with care, warmth, and coffee.</p>
          <div className="flex items-center gap-1">
            <span>Crafted for human connection</span>
            <Heart className="w-3.5 h-3.5 text-terracotta-500 fill-current ml-1" />
          </div>
        </div>

      </div>
    </footer>
  );
}
