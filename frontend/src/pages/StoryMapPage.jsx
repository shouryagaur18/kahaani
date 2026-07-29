import React, { useState, useEffect } from 'react';
import { mapService } from '../services/api';
import StoryMap from '../components/map/StoryMap';
import { MapPin, Globe, Compass, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StoryMapPage() {
  const [mappedStories, setMappedStories] = useState([]);
  const [region, setRegion] = useState('india'); // 'india' or 'world'
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);
  const [mapZoom, setMapZoom] = useState(5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMappedStories();
  }, [region]);

  const fetchMappedStories = async () => {
    setLoading(true);
    try {
      const res = await mapService.getMappedStories(region);
      if (res.success) {
        setMappedStories(res.stories || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRegion = (newRegion) => {
    setRegion(newRegion);
    if (newRegion === 'india') {
      setMapCenter([20.5937, 78.9629]);
      setMapZoom(5);
    } else {
      setMapCenter([20.0, 0.0]);
      setMapZoom(2);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-6 border-b border-sand-300 dark:border-charcoal-800">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600 flex items-center gap-1.5">
            <MapPin className="w-4 h-4" /> Interactive Geographical Discovery
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-coffee-900 dark:text-cream-100">
            Interactive Story Map
          </h1>
          <p className="text-sm text-charcoal-600 dark:text-cream-300 max-w-xl">
            Click on pinned locations across India and around the globe to discover real personal experiences, travel memoirs, and secret cafe spots tied to specific places.
          </p>
        </div>

        {/* Region Toggle Buttons */}
        <div className="flex bg-cream-50 dark:bg-charcoal-800 p-1.5 rounded-full border border-sand-300 dark:border-charcoal-700 shadow-cozy">
          <button
            onClick={() => handleSelectRegion('india')}
            className={`px-5 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${
              region === 'india' ? 'bg-terracotta-500 text-white shadow-sm' : 'text-coffee-900 dark:text-cream-100 hover:text-terracotta-600'
            }`}
          >
            <Compass className="w-4 h-4" /> India Map
          </button>

          <button
            onClick={() => handleSelectRegion('world')}
            className={`px-5 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${
              region === 'world' ? 'bg-terracotta-500 text-white shadow-sm' : 'text-coffee-900 dark:text-cream-100 hover:text-terracotta-600'
            }`}
          >
            <Globe className="w-4 h-4" /> World Map
          </button>
        </div>
      </div>

      {/* Main Map View & Location Stories Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Leaflet Map Column */}
        <div className="lg:col-span-8">
          <StoryMap stories={mappedStories} center={mapCenter} zoom={mapZoom} />
        </div>

        {/* Sidebar Pinned Stories Column */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-coffee-900 dark:text-cream-100">
              Pinned Locations ({mappedStories.length})
            </h3>
            <span className="text-[11px] text-terracotta-600 font-medium">Click to view on map</span>
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {loading ? (
              <p className="text-xs text-charcoal-500 animate-pulse">Loading map stories...</p>
            ) : mappedStories.length === 0 ? (
              <p className="text-xs text-charcoal-500 italic">No location stories pinned for this map region yet.</p>
            ) : (
              mappedStories.map((story) => (
                <div
                  key={story.id}
                  onClick={() => {
                    if (story.latitude && story.longitude) {
                      setMapCenter([parseFloat(story.latitude), parseFloat(story.longitude)]);
                      setMapZoom(9);
                    }
                  }}
                  className="p-4 rounded-2xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 hover:border-terracotta-400 shadow-cozy transition-all cursor-pointer space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-terracotta-100 text-terracotta-700">
                      {story.category_name}
                    </span>
                    <span className="text-xs font-semibold text-terracotta-600 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {[story.city, story.country].filter(Boolean).join(', ')}
                    </span>
                  </div>

                  <h4 className="font-serif text-sm font-bold text-coffee-900 dark:text-cream-100 group-hover:text-terracotta-600 transition-colors line-clamp-1">
                    {story.title}
                  </h4>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-charcoal-500">
                    <span>By {story.author_name}</span>
                    <Link
                      to={`/story/${story.id}`}
                      className="text-terracotta-600 font-semibold hover:underline flex items-center gap-0.5"
                    >
                      Read <BookOpen className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
