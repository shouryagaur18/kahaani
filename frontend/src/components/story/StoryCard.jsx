import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bookmark, Clock, MapPin, Sparkles } from 'lucide-react';
import { storyService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function StoryCard({ story, onBookmarkToggle, onLikeToggle }) {
  const { user } = useAuth();
  const { addToast } = useToast();

  const handleBookmarkClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      addToast('Please sign in to save stories', 'error');
      return;
    }

    try {
      const res = await storyService.toggleBookmark(story.id);
      addToast(res.message, 'success');
      if (onBookmarkToggle) onBookmarkToggle(story.id, res.bookmarked);
    } catch (err) {
      addToast('Failed to update bookmark', 'error');
    }
  };

  const handleLikeClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      addToast('Please sign in to like stories', 'error');
      return;
    }

    try {
      const res = await storyService.toggleLike(story.id);
      if (onLikeToggle) onLikeToggle(story.id, res.liked, res.likes_count);
    } catch (err) {
      addToast('Failed to update like', 'error');
    }
  };

  return (
    <article className="group bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card rounded-3xl border border-sand-300/70 dark:border-charcoal-700/60 sepia:border-sepia-border overflow-hidden shadow-cozy hover:shadow-cozy-lg transition-all duration-300 flex flex-col justify-between transform hover:-translate-y-1">
      <div>
        {/* Cover Image Header */}
        <div className="relative h-52 overflow-hidden bg-sand-300">
          <img
            src={story.cover_image || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'}
            alt={story.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Category Badge & Mood */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide text-white bg-terracotta-500/90 backdrop-blur-md shadow-sm">
              {story.category_name || 'Story'}
            </span>
            {story.mood_emoji && (
              <span className="px-2.5 py-1 rounded-full text-xs bg-black/40 backdrop-blur-md text-white shadow-sm" title={story.mood_name}>
                {story.mood_emoji}
              </span>
            )}
          </div>

          {/* Bookmark Button */}
          <button
            onClick={handleBookmarkClick}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/80 dark:bg-charcoal-900/80 backdrop-blur-md text-charcoal-700 dark:text-cream-100 hover:text-terracotta-500 shadow-sm transition-all"
            title="Bookmark story"
          >
            <Bookmark className={`w-4 h-4 ${story.is_bookmarked ? 'fill-terracotta-500 text-terracotta-500' : ''}`} />
          </button>

          {/* Location Pin overlay if exists */}
          {(story.city || story.country) && (
            <div className="absolute bottom-3 left-4 flex items-center gap-1.5 text-[11px] text-white/90 font-medium backdrop-blur-sm bg-black/30 px-2.5 py-0.5 rounded-full">
              <MapPin className="w-3.5 h-3.5 text-terracotta-400" />
              <span>{[story.city, story.country].filter(Boolean).join(', ')}</span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-3">
          <Link to={`/story/${story.id}`}>
            <h3 className="font-serif text-xl font-bold text-coffee-900 dark:text-cream-100 group-hover:text-terracotta-600 transition-colors line-clamp-2 leading-snug">
              {story.title}
            </h3>
          </Link>

          {story.subtitle && (
            <p className="text-xs text-charcoal-600 dark:text-cream-300 line-clamp-2 leading-relaxed font-sans">
              {story.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Card Footer Author & Stats */}
      <div className="px-6 pb-6 pt-2 border-t border-sand-200/60 dark:border-charcoal-700/60 flex items-center justify-between">
        
        {/* Author info */}
        <Link to={`/user/${story.author_username || 'user'}`} className="flex items-center gap-2.5 group/auth">
          <img
            src={story.author_avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${story.author_name || 'author'}`}
            alt={story.author_name}
            className="w-8 h-8 rounded-full object-cover border border-sand-300"
          />
          <div>
            <span className="text-xs font-medium text-coffee-900 dark:text-cream-100 group-hover/auth:text-terracotta-500 transition-colors block leading-none">
              {story.author_name}
            </span>
            <span className="text-[10px] text-charcoal-400 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" /> {story.reading_time || 1} min read
            </span>
          </div>
        </Link>

        {/* Likes action */}
        <button
          onClick={handleLikeClick}
          className="flex items-center gap-1.5 text-xs text-charcoal-600 dark:text-cream-300 hover:text-terracotta-500 transition-colors"
        >
          <Heart className={`w-4 h-4 ${story.is_liked ? 'fill-terracotta-500 text-terracotta-500' : ''}`} />
          <span>{story.likes_count || 0}</span>
        </button>

      </div>
    </article>
  );
}
