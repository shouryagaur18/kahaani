import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin, Clock, Heart } from 'lucide-react';

// Custom cozy terracotta map pin icon
const customIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to dynamically recenter map view
function MapRecenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function StoryMap({ stories = [], center = [20.5937, 78.9629], zoom = 5 }) {
  return (
    <div className="w-full h-[600px] rounded-3xl overflow-hidden shadow-cozy border border-sand-300 dark:border-charcoal-700 relative">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <MapRecenter center={center} zoom={zoom} />

        {/* Cozy Warm Map Tiles (CartoDB Positron theme) */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {stories.map((story) => {
          if (!story.latitude || !story.longitude) return null;
          return (
            <Marker
              key={story.id}
              position={[parseFloat(story.latitude), parseFloat(story.longitude)]}
              icon={customIcon}
            >
              <Popup className="kahaani-map-popup">
                <div className="w-64 p-1 space-y-2 font-sans">
                  {story.cover_image && (
                    <img
                      src={story.cover_image}
                      alt={story.title}
                      className="w-full h-28 object-cover rounded-xl"
                    />
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-terracotta-100 text-terracotta-700">
                      {story.category_name || 'Story'}
                    </span>
                    {story.mood_emoji && <span>{story.mood_emoji}</span>}
                  </div>
                  <h4 className="font-serif text-sm font-bold text-coffee-900 line-clamp-2 leading-tight">
                    {story.title}
                  </h4>
                  <p className="text-[11px] text-charcoal-600 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-terracotta-500" />
                    {[story.city, story.country].filter(Boolean).join(', ')}
                  </p>
                  <div className="pt-2 border-t border-sand-200 flex justify-between items-center">
                    <span className="text-[10px] text-charcoal-500">By {story.author_name}</span>
                    <Link
                      to={`/story/${story.id}`}
                      className="px-3 py-1 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white text-[11px] font-medium shadow-sm transition-colors"
                    >
                      Read Story
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
