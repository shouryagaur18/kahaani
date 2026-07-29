import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storyService, metadataService } from '../services/api';
import AIRichTools from '../components/story/AIRichTools';
import { useToast } from '../context/ToastContext';
import { PenSquare, Save, Send, Image, MapPin } from 'lucide-react';

export default function EditStoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [category_id, setCategoryId] = useState('');
  const [mood_id, setMoodId] = useState('');
  const [tags, setTags] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [coverImagePreview, setCoverImagePreview] = useState('');

  useEffect(() => {
    fetchMetadataAndStory();
  }, [id]);

  const fetchMetadataAndStory = async () => {
    setLoading(true);
    try {
      const [catRes, moodRes, storyRes] = await Promise.all([
        metadataService.getCategories(),
        metadataService.getMoods(),
        storyService.getStoryById(id)
      ]);

      if (catRes.success) setCategories(catRes.categories || []);
      if (moodRes.success) setMoods(moodRes.moods || []);

      if (storyRes.success && storyRes.story) {
        const s = storyRes.story;
        setTitle(s.title || '');
        setSubtitle(s.subtitle || '');
        setContent(s.content || '');
        setCategoryId(s.category_id ? s.category_id.toString() : '');
        setMoodId(s.mood_id ? s.mood_id.toString() : '');
        setTags(s.tags || '');
        setCountry(s.country || '');
        setState(s.state || '');
        setCity(s.city || '');
        setLatitude(s.latitude ? s.latitude.toString() : '');
        setLongitude(s.longitude ? s.longitude.toString() : '');
        setCoverImagePreview(s.cover_image || '');
      }
    } catch (err) {
      console.error(err);
      addToast('Failed to load story for editing', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (statusType) => {
    if (!title || !content || !category_id) {
      addToast('Title, content, and category are required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('subtitle', subtitle);
      formData.append('content', content);
      formData.append('category_id', category_id);
      if (mood_id) formData.append('mood_id', mood_id);
      if (tags) formData.append('tags', tags);
      if (country) formData.append('country', country);
      if (state) formData.append('state', state);
      if (city) formData.append('city', city);
      if (latitude) formData.append('latitude', latitude);
      if (longitude) formData.append('longitude', longitude);
      formData.append('status', statusType);

      if (coverImageFile) {
        formData.append('cover_image', coverImageFile);
      }

      const res = await storyService.updateStory(id, formData);
      if (res.success) {
        addToast('Story updated successfully', 'success');
        navigate(`/story/${id}`);
      }
    } catch (err) {
      addToast('Failed to update story', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse">Loading story editor...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex justify-between items-center pb-6 border-b border-sand-300 dark:border-charcoal-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600 flex items-center gap-1.5">
            <PenSquare className="w-4 h-4" /> Edit Story
          </span>
          <h1 className="font-serif text-4xl font-bold text-coffee-900 dark:text-cream-100 mt-1">
            Update Story
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleUpdate('draft')}
            disabled={submitting}
            className="px-5 py-2.5 rounded-full border border-sand-300 text-xs font-semibold"
          >
            Save Draft
          </button>
          <button
            onClick={() => handleUpdate('published')}
            disabled={submitting}
            className="px-6 py-2.5 rounded-full bg-terracotta-500 text-white text-xs font-semibold shadow-cozy"
          >
            Publish Changes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <input
            type="text"
            placeholder="Story Title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-6 py-4 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 font-serif text-3xl font-bold"
          />

          <input
            type="text"
            placeholder="Subtitle..."
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full px-6 py-3 rounded-2xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 text-sm"
          />

          <textarea
            rows="14"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 font-serif text-lg leading-relaxed"
          />
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 space-y-4">
            <label className="text-xs font-semibold">Category</label>
            <select
              value={category_id}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-xs"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id.toString()}>{c.name}</option>
              ))}
            </select>
          </div>

          <AIRichTools
            title={title}
            content={content}
            onSelectTitle={(suggested) => setTitle(suggested)}
            onImproveContent={(improved) => setContent(improved)}
          />
        </div>
      </div>
    </div>
  );
}
