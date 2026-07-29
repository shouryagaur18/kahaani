import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { storyService, metadataService } from '../services/api';
import StoryCard from '../components/story/StoryCard';
import { StoryCardSkeleton } from '../components/common/LoadingSkeleton';
import { Search, Filter, Compass, MapPin, SlidersHorizontal, RefreshCw } from 'lucide-react';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stories, setStories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  // Filters state
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedMood, setSelectedMood] = useState(searchParams.get('mood') || '');
  const [locationQuery, setLocationQuery] = useState(searchParams.get('country') || '');
  const [sortOption, setSortOption] = useState(searchParams.get('sort') || 'latest');

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchStories();
  }, [searchParams]);

  const fetchMetadata = async () => {
    try {
      const [catRes, moodRes] = await Promise.all([
        metadataService.getCategories(),
        metadataService.getMoods()
      ]);
      if (catRes.success) setCategories(catRes.categories || []);
      if (moodRes.success) setMoods(moodRes.moods || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStories = async () => {
    setLoading(true);
    try {
      const params = {
        search: searchParams.get('search') || undefined,
        category: searchParams.get('category') || undefined,
        mood: searchParams.get('mood') || undefined,
        country: searchParams.get('country') || undefined,
        sort: searchParams.get('sort') || 'latest',
        page: searchParams.get('page') || 1,
        limit: 9
      };

      const res = await storyService.getAllStories(params);
      if (res.success) {
        setStories(res.stories || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchTerm) newParams.set('search', searchTerm);
    else newParams.delete('search');

    if (selectedCategory) newParams.set('category', selectedCategory);
    else newParams.delete('category');

    if (selectedMood) newParams.set('mood', selectedMood);
    else newParams.delete('mood');

    if (locationQuery) newParams.set('country', locationQuery);
    else newParams.delete('country');

    newParams.set('sort', sortOption);
    newParams.set('page', '1');

    setSearchParams(newParams);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedMood('');
    setLocationQuery('');
    setSortOption('latest');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600 flex items-center gap-1.5">
          <Compass className="w-4 h-4" /> Discovery Library
        </span>
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-coffee-900 dark:text-cream-100">
          Explore Meaningful Stories
        </h1>
        <p className="text-sm text-charcoal-600 dark:text-cream-300 max-w-2xl">
          Filter through quiet mountain logs, personal epiphanies, hidden cafes, and heartwarming daily diaries.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <form onSubmit={handleSearchSubmit} className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 shadow-cozy space-y-4">
        
        <div className="flex flex-col md:flex-row gap-3">
          {/* Main Search Input */}
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title, tag, author, or keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-full bg-cream-100 dark:bg-charcoal-900 border border-sand-300 dark:border-charcoal-700 text-sm focus:outline-none focus:border-terracotta-500"
            />
          </div>

          {/* Country / Location Input */}
          <div className="w-full md:w-56 relative">
            <MapPin className="w-4 h-4 text-terracotta-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Country / City..."
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-full bg-cream-100 dark:bg-charcoal-900 border border-sand-300 dark:border-charcoal-700 text-sm focus:outline-none focus:border-terracotta-500"
            />
          </div>

          {/* Sort Selector */}
          <div className="w-full md:w-48 relative">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full px-4 py-3 rounded-full bg-cream-100 dark:bg-charcoal-900 border border-sand-300 dark:border-charcoal-700 text-sm focus:outline-none focus:border-terracotta-500 appearance-none"
            >
              <option value="latest">Latest Stories</option>
              <option value="trending">Trending & Popular</option>
              <option value="most_liked">Most Liked</option>
              <option value="oldest">Oldest Stories</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-medium text-sm shadow-cozy flex items-center justify-center gap-2 transition-all"
          >
            <span>Search</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="space-y-2 pt-2 border-t border-sand-200 dark:border-charcoal-700">
          <span className="text-xs font-semibold text-coffee-900 dark:text-cream-100 block">
            Categories:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                const p = new URLSearchParams(searchParams);
                p.delete('category');
                setSearchParams(p);
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                !selectedCategory ? 'bg-coffee-700 text-white shadow-sm' : 'bg-beige-100 dark:bg-charcoal-700 text-charcoal-700 dark:text-cream-200 hover:bg-sand-300'
              }`}
            >
              All Stories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  const p = new URLSearchParams(searchParams);
                  p.set('category', cat.slug);
                  setSearchParams(p);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === cat.slug ? 'bg-terracotta-500 text-white shadow-sm' : 'bg-beige-100 dark:bg-charcoal-700 text-charcoal-700 dark:text-cream-200 hover:bg-sand-300'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Mood Pills */}
        <div className="space-y-2 pt-2">
          <span className="text-xs font-semibold text-coffee-900 dark:text-cream-100 block">
            Filter by Story Mood:
          </span>
          <div className="flex flex-wrap gap-2">
            {moods.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  const newM = selectedMood === m.slug ? '' : m.slug;
                  setSelectedMood(newM);
                  const p = new URLSearchParams(searchParams);
                  if (newM) p.set('mood', newM);
                  else p.delete('mood');
                  setSearchParams(p);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all ${
                  selectedMood === m.slug ? 'bg-olive-500 text-white shadow-sm' : 'bg-beige-100 dark:bg-charcoal-700 text-charcoal-700 dark:text-cream-200 hover:bg-sand-300'
                }`}
              >
                <span>{m.emoji}</span>
                <span>{m.name}</span>
              </button>
            ))}

            {(selectedCategory || selectedMood || searchTerm || locationQuery) && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-1 rounded-full text-xs text-red-600 underline flex items-center gap-1 ml-auto"
              >
                <RefreshCw className="w-3 h-3" /> Reset Filters
              </button>
            )}
          </div>
        </div>

      </form>

      {/* Results Header */}
      <div className="flex justify-between items-center text-xs text-charcoal-500">
        <span>Found <strong>{pagination.total}</strong> stories matching criteria</span>
      </div>

      {/* Stories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <StoryCardSkeleton key={i} />)
        ) : stories.length === 0 ? (
          <div className="col-span-full py-16 text-center space-y-4 bg-cream-50 dark:bg-charcoal-800 rounded-3xl border border-sand-300">
            <Compass className="w-12 h-12 text-sand-400 mx-auto" />
            <h3 className="font-serif text-2xl font-bold text-coffee-900 dark:text-cream-100">
              No stories match your filter
            </h3>
            <p className="text-xs text-charcoal-500">Try adjusting your search terms or selecting a different category.</p>
            <button onClick={resetFilters} className="px-5 py-2 rounded-full bg-terracotta-500 text-white text-xs font-medium">
              Clear All Filters
            </button>
          </div>
        ) : (
          stories.map((story) => <StoryCard key={story.id} story={story} />)
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-6">
          {Array.from({ length: pagination.totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            const isCurrent = pageNum === pagination.page;
            return (
              <button
                key={pageNum}
                onClick={() => {
                  const p = new URLSearchParams(searchParams);
                  p.set('page', pageNum.toString());
                  setSearchParams(p);
                }}
                className={`w-9 h-9 rounded-full text-xs font-medium transition-all ${
                  isCurrent ? 'bg-terracotta-500 text-white shadow-cozy' : 'bg-cream-50 dark:bg-charcoal-800 border border-sand-300 text-coffee-900 dark:text-cream-100 hover:border-terracotta-400'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>
      )}

    </div>
  );
}
