import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storyService, metadataService } from '../services/api';
import AIRichTools from '../components/story/AIRichTools';
import { useToast } from '../context/ToastContext';
import { 
  PenSquare, Image, MapPin, Sparkles, Save, Send, 
  Bold, Italic, List, Quote, Heading2, Link2 
} from 'lucide-react';

export default function CreateStoryPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [moods, setMoods] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Form State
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
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    try {
      const [catRes, moodRes] = await Promise.all([
        metadataService.getCategories(),
        metadataService.getMoods()
      ]);
      if (catRes.success && catRes.categories.length > 0) {
        setCategories(catRes.categories);
        setCategoryId(catRes.categories[0].id.toString());
      }
      if (moodRes.success) setMoods(moodRes.moods || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImageFile(file);
      setCoverImagePreview(URL.createObjectURL(file));
    }
  };

  const handleInsertFormat = (formatTag) => {
    if (formatTag === 'h2') setContent((prev) => prev + '<h2>Heading</h2>');
    else if (formatTag === 'b') setContent((prev) => prev + '<strong>Bold Text</strong>');
    else if (formatTag === 'i') setContent((prev) => prev + '<em>Italic Text</em>');
    else if (formatTag === 'quote') setContent((prev) => prev + '<blockquote>"Warm quote here..."</blockquote>');
    else if (formatTag === 'ul') setContent((prev) => prev + '<ul><li>List item</li></ul>');
  };

  const handleSubmit = async (statusType) => {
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

      const res = await storyService.createStory(formData);
      if (res.success) {
        addToast(res.message, 'success');
        navigate(`/story/${res.storyId}`);
      }
    } catch (err) {
      addToast('Failed to save story', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex justify-between items-center pb-6 border-b border-sand-300 dark:border-charcoal-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600 flex items-center gap-1.5">
            <PenSquare className="w-4 h-4" /> Story Editor
          </span>
          <h1 className="font-serif text-4xl font-bold text-coffee-900 dark:text-cream-100 mt-1">
            Craft a New Story
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleSubmit('draft')}
            disabled={submitting}
            className="px-5 py-2.5 rounded-full border border-sand-300 text-coffee-900 dark:text-cream-100 hover:border-terracotta-500 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Save className="w-4 h-4" /> Save Draft
          </button>
          <button
            onClick={() => handleSubmit('published')}
            disabled={submitting}
            className="px-6 py-2.5 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-semibold shadow-cozy flex items-center gap-1.5 transition-all"
          >
            <Send className="w-4 h-4" /> Publish Story
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Editor Form */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Title Input */}
          <input
            type="text"
            placeholder="Story Title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-6 py-4 rounded-3xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 font-serif text-3xl font-bold text-coffee-900 dark:text-cream-100 focus:outline-none focus:border-terracotta-500"
          />

          {/* Subtitle Input */}
          <input
            type="text"
            placeholder="Add a captivating subtitle..."
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full px-6 py-3 rounded-2xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 dark:border-charcoal-700 text-sm text-charcoal-700 dark:text-cream-200 focus:outline-none focus:border-terracotta-500"
          />

          {/* Cover Image Upload Area */}
          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-dashed border-sand-300 dark:border-charcoal-700 text-center space-y-3">
            {coverImagePreview ? (
              <div className="relative h-64 rounded-2xl overflow-hidden">
                <img src={coverImagePreview} alt="Cover Preview" className="w-full h-full object-cover" />
                <button
                  onClick={() => { setCoverImageFile(null); setCoverImagePreview(''); }}
                  className="absolute top-3 right-3 px-3 py-1 bg-black/60 text-white rounded-full text-xs font-semibold"
                >
                  Remove Cover
                </button>
              </div>
            ) : (
              <label className="cursor-pointer block space-y-2 py-4">
                <Image className="w-10 h-10 text-terracotta-500 mx-auto" />
                <span className="text-xs font-semibold text-coffee-900 dark:text-cream-100 block">
                  Upload Cover Image (Max 5MB)
                </span>
                <span className="text-[11px] text-charcoal-400 block">JPG, PNG, GIF or WebP format</span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            )}
          </div>

          {/* Editor Formatting Toolbar */}
          <div className="flex items-center gap-2 p-2 rounded-2xl bg-beige-100 dark:bg-charcoal-700 border border-sand-300">
            <span className="text-xs font-semibold px-2 text-charcoal-500">Formatting:</span>
            <button onClick={() => handleInsertFormat('h2')} className="p-1.5 rounded-lg hover:bg-cream-50" title="Heading">
              <Heading2 className="w-4 h-4" />
            </button>
            <button onClick={() => handleInsertFormat('b')} className="p-1.5 rounded-lg hover:bg-cream-50" title="Bold">
              <Bold className="w-4 h-4" />
            </button>
            <button onClick={() => handleInsertFormat('i')} className="p-1.5 rounded-lg hover:bg-cream-50" title="Italic">
              <Italic className="w-4 h-4" />
            </button>
            <button onClick={() => handleInsertFormat('quote')} className="p-1.5 rounded-lg hover:bg-cream-50" title="Quote">
              <Quote className="w-4 h-4" />
            </button>
            <button onClick={() => handleInsertFormat('ul')} className="p-1.5 rounded-lg hover:bg-cream-50" title="List">
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Rich Content Textarea */}
          <textarea
            rows="14"
            placeholder="Write your story here... Feel free to embed HTML tags like <p>, <h2>, <blockquote>."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 font-serif text-lg leading-relaxed text-coffee-900 dark:text-cream-100 focus:outline-none focus:border-terracotta-500"
          />

          {/* Story Location Settings for Interactive Map */}
          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 space-y-4">
            <h4 className="font-serif text-base font-bold text-coffee-900 dark:text-cream-100 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-terracotta-500" /> Story Location (Add to Story Map)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Country (e.g. India)"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-sand-300 text-xs"
              />
              <input
                type="text"
                placeholder="State (e.g. Uttarakhand)"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-sand-300 text-xs"
              />
              <input
                type="text"
                placeholder="City (e.g. Landour)"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-sand-300 text-xs"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="number"
                step="any"
                placeholder="Latitude (e.g. 30.4598)"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-sand-300 text-xs"
              />
              <input
                type="number"
                step="any"
                placeholder="Longitude (e.g. 78.0934)"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-sand-300 text-xs"
              />
            </div>
          </div>

        </div>

        {/* Sidebar Metadata & AI Assistant Panel */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Metadata Controls */}
          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 space-y-4">
            <h4 className="font-serif text-base font-bold text-coffee-900 dark:text-cream-100">
              Category & Mood
            </h4>

            {/* Category Select */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-charcoal-600">Category *</label>
              <select
                value={category_id}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-sand-300 text-xs font-medium"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id.toString()}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Mood Select */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-charcoal-600">Story Mood</label>
              <select
                value={mood_id}
                onChange={(e) => setMoodId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-sand-300 text-xs font-medium"
              >
                <option value="">Select Mood...</option>
                {moods.map((m) => (
                  <option key={m.id} value={m.id.toString()}>{m.emoji} {m.name}</option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-charcoal-600">Tags (comma separated)</label>
              <input
                type="text"
                placeholder="Mountains, Solitude, Chai"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-sand-300 text-xs"
              />
            </div>
          </div>

          {/* AI Helper Component */}
          <AIRichTools
            title={title}
            content={content}
            onSelectTitle={(suggestedTitle) => setTitle(suggestedTitle)}
            onImproveContent={(polishedText) => setContent(polishedText)}
            onMoodDetected={(mName) => {
              const matched = moods.find((m) => m.name.toLowerCase() === mName.toLowerCase());
              if (matched) setMoodId(matched.id.toString());
            }}
          />

        </div>

      </div>

    </div>
  );
}
