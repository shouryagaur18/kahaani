import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { storyService } from '../services/api';
import StoryCard from '../components/story/StoryCard';
import { StoryCardSkeleton } from '../components/common/LoadingSkeleton';
import { 
  Coffee, Compass, Sparkles, Flame, MapPin, Feather, Heart, 
  ArrowRight, BookOpen, User, Star, Quote 
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [homeData, setHomeData] = useState({
    featuredStory: null,
    trending: [],
    latest: [],
    travelStories: [],
    cozyReads: [],
    motivationalStories: [],
    topWriters: []
  });

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      const res = await storyService.getHomeSections();
      if (res.success) {
        setHomeData(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-24 pb-20">
      
      {/* ☕ Hero Section */}
      <section className="relative pt-12 pb-16 overflow-hidden">
        
        {/* Soft Background Warm Glow Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-terracotta-100/40 via-beige-200/50 to-transparent dark:from-charcoal-800/40 blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 shadow-cozy text-xs font-semibold text-terracotta-600"
          >
            <Coffee className="w-4 h-4" /> Welcome to Kahaani • Your Cozy Storytelling Sanctuary
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-serif text-5xl md:text-7xl font-bold tracking-tight text-coffee-900 dark:text-cream-100 max-w-4xl mx-auto leading-[1.15]"
          >
            Stories brewed with warmth, memories & human connection.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-sans text-lg md:text-xl text-charcoal-600 dark:text-cream-200 max-w-2xl mx-auto leading-relaxed"
          >
            Pour a cup of coffee, settle into a quiet corner, and explore travel logs, hidden mountain cafes, intimate memoirs, and life realizations written from the heart.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-4"
          >
            <Link
              to="/explore"
              className="px-8 py-4 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-medium shadow-cozy-lg hover:shadow-warm transition-all duration-300 flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              <span>Start Reading Stories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/map"
              className="px-8 py-4 rounded-full bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 text-coffee-900 dark:text-cream-100 font-medium hover:border-terracotta-400 shadow-cozy flex items-center gap-2 transition-all"
            >
              <MapPin className="w-4 h-4 text-terracotta-500" />
              <span>Explore Story Map</span>
            </Link>
          </motion.div>

        </div>
      </section>

      {/* 🌟 Featured Story of the Week */}
      {homeData.featuredStory && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 overflow-hidden shadow-cozy-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 lg:p-10">
            
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-terracotta-100 text-terracotta-700 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-current" /> Featured Story of the Week
                </span>
                <span className="text-xs text-charcoal-400">
                  {homeData.featuredStory.category_name}
                </span>
              </div>

              <h2 className="font-serif text-3xl lg:text-4xl font-bold text-coffee-900 dark:text-cream-100 leading-tight">
                {homeData.featuredStory.title}
              </h2>

              <p className="text-sm text-charcoal-600 dark:text-cream-300 leading-relaxed font-sans line-clamp-3">
                {homeData.featuredStory.subtitle || homeData.featuredStory.content.replace(/<[^>]*>?/gm, '').substring(0, 200) + '...'}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-sand-200 dark:border-charcoal-700">
                <div className="flex items-center gap-3">
                  <img
                    src={homeData.featuredStory.author_avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${homeData.featuredStory.author_name}`}
                    alt={homeData.featuredStory.author_name}
                    className="w-10 h-10 rounded-full object-cover border border-sand-300"
                  />
                  <div>
                    <span className="text-xs font-semibold text-coffee-900 dark:text-cream-100 block">
                      {homeData.featuredStory.author_name}
                    </span>
                    <span className="text-[11px] text-charcoal-400">
                      {homeData.featuredStory.reading_time || 4} min read
                    </span>
                  </div>
                </div>

                <Link
                  to={`/story/${homeData.featuredStory.id}`}
                  className="px-6 py-2.5 rounded-full bg-coffee-700 hover:bg-coffee-900 text-white text-xs font-medium shadow-cozy transition-all flex items-center gap-2"
                >
                  <span>Read Full Story</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

            </div>

            <div className="lg:col-span-5 h-72 lg:h-96 rounded-2xl overflow-hidden shadow-md">
              <img
                src={homeData.featuredStory.cover_image || 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80'}
                alt={homeData.featuredStory.title}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>

          </div>
        </section>
      )}

      {/* 🔥 Trending Stories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex justify-between items-end border-b border-sand-300 dark:border-charcoal-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600 flex items-center gap-1.5">
              <Flame className="w-4 h-4" /> Reader Favorites
            </span>
            <h2 className="font-serif text-3xl font-bold text-coffee-900 dark:text-cream-100 mt-1">
              Trending Stories Right Now
            </h2>
          </div>
          <Link to="/explore?sort=trending" className="text-xs font-semibold text-terracotta-600 hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <StoryCardSkeleton key={i} />)
            : homeData.trending.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
        </div>
      </section>

      {/* 🌿 Category Highlight: Cozy Reads & Hidden Places */}
      <section className="bg-beige-200 dark:bg-charcoal-900 sepia:bg-sepia-card py-16 border-y border-sand-300 dark:border-charcoal-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* Cozy Reads */}
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-olive-600 flex items-center gap-1.5">
                  <Coffee className="w-4 h-4" /> Quiet Afternoons
                </span>
                <h3 className="font-serif text-2xl font-bold text-coffee-900 dark:text-cream-100">
                  Cozy Reads Over Coffee
                </h3>
              </div>
              <Link to="/explore?category=cozy-reads" className="text-xs font-semibold text-olive-600 hover:underline">
                Explore Cozy Reads →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {homeData.cozyReads.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </div>
          </div>

          {/* Travel Stories */}
          <div className="space-y-6 pt-6">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600 flex items-center gap-1.5">
                  <Compass className="w-4 h-4" /> Wanderlust & Trails
                </span>
                <h3 className="font-serif text-2xl font-bold text-coffee-900 dark:text-cream-100">
                  Travel & Hidden Places
                </h3>
              </div>
              <Link to="/explore?category=travel-stories" className="text-xs font-semibold text-terracotta-600 hover:underline">
                Explore Travel Stories →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {homeData.travelStories.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 📚 Latest Stories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex justify-between items-end border-b border-sand-300 dark:border-charcoal-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> Freshly Written
            </span>
            <h2 className="font-serif text-3xl font-bold text-coffee-900 dark:text-cream-100 mt-1">
              Latest Stories
            </h2>
          </div>
          <Link to="/explore" className="text-xs font-semibold text-terracotta-600 hover:underline flex items-center gap-1">
            Browse All Stories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <StoryCardSkeleton key={i} />)
            : homeData.latest.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
        </div>
      </section>

      {/* ✍️ Top Writers Spotlight */}
      {homeData.topWriters && homeData.topWriters.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600">
              Community Voices
            </span>
            <h2 className="font-serif text-3xl font-bold text-coffee-900 dark:text-cream-100">
              Top Writers Spotlight
            </h2>
            <p className="text-xs text-charcoal-600 dark:text-cream-300">
              Meet the storytellers who share their journeys and quiet memories with our readers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {homeData.topWriters.map((writer) => (
              <div key={writer.id} className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 shadow-cozy text-center space-y-4 flex flex-col items-center justify-between">
                <img
                  src={writer.avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${writer.username}`}
                  alt={writer.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-terracotta-400"
                />
                <div>
                  <h4 className="font-serif text-base font-bold text-coffee-900 dark:text-cream-100">
                    {writer.name}
                  </h4>
                  <span className="text-[11px] text-charcoal-400 block">@{writer.username}</span>
                </div>

                {writer.favorite_quote && (
                  <p className="text-[11px] text-charcoal-600 dark:text-cream-300 italic line-clamp-2">
                    "{writer.favorite_quote}"
                  </p>
                )}

                <div className="pt-3 border-t border-sand-200 dark:border-charcoal-700 w-full flex justify-around text-[11px] text-charcoal-500">
                  <span><strong>{writer.published_stories}</strong> stories</span>
                  <span><strong>{writer.total_likes || 0}</strong> likes</span>
                </div>

                <Link
                  to={`/user/${writer.username}`}
                  className="w-full py-2 rounded-full border border-sand-300 hover:border-terracotta-500 text-xs font-semibold text-coffee-900 dark:text-cream-100 transition-colors"
                >
                  View Profile
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
