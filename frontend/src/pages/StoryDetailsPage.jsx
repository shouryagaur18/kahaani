import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storyService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import CommentSection from '../components/story/CommentSection';
import StoryCard from '../components/story/StoryCard';
import { StoryDetailSkeleton } from '../components/common/LoadingSkeleton';
import { 
  Heart, Bookmark, Share2, Clock, MapPin, Sun, Moon, 
  ArrowLeft, Type, Twitter, MessageCircle, Copy, Sparkles 
} from 'lucide-react';

export default function StoryDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { theme, changeTheme, fontSize, changeFontSize } = useTheme();
  const { addToast } = useToast();

  const [story, setStory] = useState(null);
  const [relatedStories, setRelatedStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    fetchStoryDetails();
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setReadingProgress(Math.min(100, Math.max(0, currentProgress)));
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchStoryDetails = async () => {
    setLoading(true);
    try {
      const res = await storyService.getStoryById(id);
      if (res.success) {
        setStory(res.story);
        setRelatedStories(res.relatedStories || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      addToast('Please sign in to like stories', 'error');
      return;
    }
    try {
      const res = await storyService.toggleLike(id);
      setStory((prev) => ({
        ...prev,
        is_liked: res.liked,
        likes_count: res.likes_count
      }));
    } catch (err) {
      addToast('Failed to update like', 'error');
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      addToast('Please sign in to save stories', 'error');
      return;
    }
    try {
      const res = await storyService.toggleBookmark(id);
      setStory((prev) => ({
        ...prev,
        is_bookmarked: res.bookmarked
      }));
      addToast(res.message, 'success');
    } catch (err) {
      addToast('Failed to save bookmark', 'error');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    addToast('Story link copied to clipboard!', 'success');
  };

  if (loading) return <StoryDetailSkeleton />;
  if (!story) return <div className="text-center py-20 font-serif text-2xl">Story not found</div>;

  // Font size class mapping
  const fontSizeClass = 
    fontSize === 'small' ? 'text-base leading-relaxed' :
    fontSize === 'large' ? 'text-xl leading-loose' :
    'text-lg leading-relaxed';

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark' ? 'reader-theme-dark' : theme === 'sepia' ? 'reader-theme-sepia' : 'reader-theme-light'
    }`}>
      
      {/* 📌 Sticky Reading Progress Bar */}
      <div className="sticky top-20 z-30 w-full h-1.5 bg-sand-300/40">
        <div
          className="h-full bg-terracotta-500 transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Reader Floating Controls Toolbar */}
      <div className="max-w-4xl mx-auto px-4 pt-6 flex justify-between items-center text-xs border-b border-sand-300/40 pb-4">
        <Link to="/explore" className="flex items-center gap-1.5 font-medium hover:text-terracotta-600 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Stories
        </Link>

        {/* Custom Reader Toolbar Controls */}
        <div className="flex items-center gap-4">
          
          {/* Font Size Selector */}
          <div className="flex items-center gap-1 bg-beige-200 dark:bg-charcoal-800 p-1 rounded-full border border-sand-300">
            <Type className="w-3.5 h-3.5 ml-1 text-charcoal-500" />
            <button
              onClick={() => changeFontSize('small')}
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${fontSize === 'small' ? 'bg-cream-50 text-terracotta-600' : ''}`}
            >
              A-
            </button>
            <button
              onClick={() => changeFontSize('medium')}
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${fontSize === 'medium' ? 'bg-cream-50 text-terracotta-600' : ''}`}
            >
              A
            </button>
            <button
              onClick={() => changeFontSize('large')}
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${fontSize === 'large' ? 'bg-cream-50 text-terracotta-600' : ''}`}
            >
              A+
            </button>
          </div>

          {/* Reader Theme Switcher */}
          <div className="flex items-center bg-beige-200 dark:bg-charcoal-800 p-1 rounded-full border border-sand-300">
            <button
              onClick={() => changeTheme('light')}
              className={`p-1 rounded-full ${theme === 'light' ? 'bg-cream-50 text-terracotta-600 shadow-sm' : ''}`}
              title="Light Mode"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => changeTheme('sepia')}
              className={`px-2 py-0.5 text-[11px] font-serif font-bold ${theme === 'sepia' ? 'bg-sepia-accent text-white rounded-full' : ''}`}
              title="Sepia Mode"
            >
              Sepia
            </button>
            <button
              onClick={() => changeTheme('dark')}
              className={`p-1 rounded-full ${theme === 'dark' ? 'bg-charcoal-900 text-cream-100 shadow-sm' : ''}`}
              title="Dark Mode"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>

      {/* Main Story Reader Container */}
      <main className="max-w-3xl mx-auto px-4 py-12 space-y-10">
        
        {/* Category & Mood Badges */}
        <div className="flex items-center gap-3">
          <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-terracotta-100 text-terracotta-700">
            {story.category_name}
          </span>
          {story.mood_emoji && (
            <span className="px-3 py-1 rounded-full text-xs bg-beige-200 dark:bg-charcoal-800 flex items-center gap-1">
              <span>{story.mood_emoji}</span>
              <span>{story.mood_name}</span>
            </span>
          )}
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-4">
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.15]">
            {story.title}
          </h1>

          {story.subtitle && (
            <p className="text-xl md:text-2xl font-serif italic text-charcoal-600 dark:text-cream-300 leading-snug">
              {story.subtitle}
            </p>
          )}
        </div>

        {/* Author Header Bar */}
        <div className="flex items-center justify-between py-4 border-y border-sand-300/60 dark:border-charcoal-700/60">
          <Link to={`/user/${story.author_username}`} className="flex items-center gap-3 group">
            <img
              src={story.author_avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${story.author_name}`}
              alt={story.author_name}
              className="w-12 h-12 rounded-full object-cover border-2 border-sand-300 group-hover:border-terracotta-500 transition-colors"
            />
            <div>
              <span className="text-base font-bold group-hover:text-terracotta-600 transition-colors block leading-tight">
                {story.author_name}
              </span>
              <span className="text-xs text-charcoal-500 dark:text-cream-400">
                Published {new Date(story.created_at).toLocaleDateString()}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1 text-charcoal-500">
              <Clock className="w-4 h-4 text-terracotta-500" /> {story.reading_time || 1} min read
            </span>

            {(story.city || story.country) && (
              <span className="flex items-center gap-1 text-terracotta-600 font-semibold">
                <MapPin className="w-4 h-4" /> {[story.city, story.country].filter(Boolean).join(', ')}
              </span>
            )}
          </div>
        </div>

        {/* Cover Image */}
        {story.cover_image && (
          <div className="rounded-3xl overflow-hidden shadow-cozy-lg">
            <img
              src={story.cover_image}
              alt={story.title}
              className="w-full max-h-[500px] object-cover"
            />
          </div>
        )}

        {/* Story Body HTML Content */}
        <article 
          className={`font-serif leading-relaxed space-y-6 pt-4 ${fontSizeClass}`}
          dangerouslySetInnerHTML={{ __html: story.content }}
        />

        {/* Story Tags */}
        {story.tags && (
          <div className="pt-6 flex flex-wrap gap-2">
            {story.tags.split(',').map((tag, idx) => (
              <span key={idx} className="px-3 py-1 rounded-full text-xs font-sans bg-beige-200 dark:bg-charcoal-800 text-charcoal-600 dark:text-cream-300">
                #{tag.trim()}
              </span>
            ))}
          </div>
        )}

        {/* Actions Bar (Like, Bookmark, Share) */}
        <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 shadow-cozy flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm transition-all ${
                story.is_liked
                  ? 'bg-terracotta-500 text-white'
                  : 'bg-cream-100 dark:bg-charcoal-900 border border-sand-300 text-coffee-900 dark:text-cream-100 hover:border-terracotta-400'
              }`}
            >
              <Heart className={`w-4 h-4 ${story.is_liked ? 'fill-current' : ''}`} />
              <span>{story.likes_count || 0} Likes</span>
            </button>

            <button
              onClick={handleBookmark}
              className={`p-2.5 rounded-full border transition-all ${
                story.is_bookmarked
                  ? 'bg-olive-500 text-white border-olive-500'
                  : 'bg-cream-100 dark:bg-charcoal-900 border-sand-300 text-coffee-900 dark:text-cream-100 hover:border-olive-400'
              }`}
              title="Save to bookmarks"
            >
              <Bookmark className={`w-4 h-4 ${story.is_bookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold hidden sm:inline">Share Story:</span>
            <button
              onClick={handleCopyLink}
              className="p-2 rounded-full bg-cream-100 dark:bg-charcoal-900 border border-sand-300 hover:text-terracotta-500 transition-colors"
              title="Copy link"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Author Bio Card */}
        <div className="p-8 rounded-3xl bg-beige-200 dark:bg-charcoal-800/80 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 space-y-4">
          <div className="flex items-center gap-4">
            <img
              src={story.author_avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${story.author_name}`}
              alt={story.author_name}
              className="w-16 h-16 rounded-full object-cover border-2 border-terracotta-400"
            />
            <div>
              <h4 className="font-serif text-xl font-bold text-coffee-900 dark:text-cream-100">
                {story.author_name}
              </h4>
              <span className="text-xs text-charcoal-500">@{story.author_username}</span>
            </div>
          </div>

          {story.author_bio && (
            <p className="text-xs text-charcoal-600 dark:text-cream-200 leading-relaxed">
              {story.author_bio}
            </p>
          )}

          {story.author_quote && (
            <p className="text-xs italic text-terracotta-700 font-serif border-l-2 border-terracotta-400 pl-3">
              "{story.author_quote}"
            </p>
          )}
        </div>

        {/* Comment Section */}
        <CommentSection storyId={id} />

        {/* Related Stories */}
        {relatedStories.length > 0 && (
          <section className="pt-12 space-y-6">
            <h3 className="font-serif text-2xl font-bold text-coffee-900 dark:text-cream-100">
              More Stories You Might Love
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedStories.map((rel) => (
                <StoryCard key={rel.id} story={rel} />
              ))}
            </div>
          </section>
        )}

      </main>

    </div>
  );
}
