import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { userService, authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StoryCard from '../components/story/StoryCard';
import { 
  User, BookOpen, Bookmark, FileText, Heart, Calendar, 
  Globe, Twitter, Instagram, Edit3, Camera, X 
} from 'lucide-react';

export default function ProfilePage() {
  const { username } = useParams();
  const [searchParams] = useSearchParams();
  const { user: currentUser, updateUserProfile } = useAuth();
  const { addToast } = useToast();

  const [profileUser, setProfileUser] = useState(null);
  const [publishedStories, setPublishedStories] = useState([]);
  const [savedBookmarks, setSavedBookmarks] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'published');
  const [loading, setLoading] = useState(true);

  // Edit Profile Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editQuote, setEditQuote] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editTwitter, setEditTwitter] = useState('');
  const [editInstagram, setEditInstagram] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [updating, setUpdating] = useState(false);

  const isOwnProfile = currentUser && profileUser && currentUser.id === profileUser.id;

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await userService.getUserProfile(username);
      if (res.success) {
        setProfileUser(res.user);
        setPublishedStories(res.stories || []);

        // Populate edit modal defaults
        setEditName(res.user.name || '');
        setEditBio(res.user.bio || '');
        setEditQuote(res.user.favorite_quote || '');
        setEditWebsite(res.user.website_url || '');
        setEditTwitter(res.user.twitter_url || '');
        setEditInstagram(res.user.instagram_url || '');

        if (currentUser && currentUser.id === res.user.id) {
          fetchSavedAndDrafts();
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedAndDrafts = async () => {
    try {
      const [savedRes, draftRes] = await Promise.all([
        userService.getSavedBookmarks(),
        userService.getUserDrafts()
      ]);
      if (savedRes.success) setSavedBookmarks(savedRes.bookmarks || []);
      if (draftRes.success) setDrafts(draftRes.drafts || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append('name', editName);
      formData.append('bio', editBio);
      formData.append('favorite_quote', editQuote);
      formData.append('website_url', editWebsite);
      formData.append('twitter_url', editTwitter);
      formData.append('instagram_url', editInstagram);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const res = await authService.updateProfile(formData);
      if (res.success) {
        addToast('Profile updated successfully', 'success');
        updateUserProfile(res.user);
        setProfileUser(res.user);
        setShowEditModal(false);
      }
    } catch (err) {
      addToast('Failed to update profile', 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse font-serif text-xl">Loading Profile...</div>;
  if (!profileUser) return <div className="text-center py-20 font-serif text-xl">User not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* 👤 Profile Header Card */}
      <div className="p-8 rounded-3xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 shadow-cozy space-y-6">
        
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            {/* Avatar */}
            <div className="relative">
              <img
                src={profileUser.avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${profileUser.username}`}
                alt={profileUser.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-terracotta-400 shadow-md"
              />
            </div>

            {/* User Bio Details */}
            <div className="space-y-2">
              <div className="flex items-center gap-3 justify-center sm:justify-start">
                <h1 className="font-serif text-3xl font-bold text-coffee-900 dark:text-cream-100">
                  {profileUser.name}
                </h1>
                <span className="text-xs text-charcoal-400">@{profileUser.username}</span>
              </div>

              {profileUser.bio && (
                <p className="text-sm text-charcoal-700 dark:text-cream-200 max-w-xl leading-relaxed">
                  {profileUser.bio}
                </p>
              )}

              {profileUser.favorite_quote && (
                <p className="text-xs font-serif italic text-terracotta-700 dark:text-terracotta-400 border-l-2 border-terracotta-400 pl-3">
                  "{profileUser.favorite_quote}"
                </p>
              )}

              <div className="flex items-center gap-4 text-xs text-charcoal-500 pt-1 justify-center sm:justify-start">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Joined {new Date(profileUser.created_at).toLocaleDateString()}
                </span>
                {profileUser.website_url && (
                  <a href={profileUser.website_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-terracotta-500">
                    <Globe className="w-3.5 h-3.5" /> Website
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Actions Button */}
          {isOwnProfile && (
            <button
              onClick={() => setShowEditModal(true)}
              className="px-5 py-2.5 rounded-full bg-coffee-700 hover:bg-coffee-900 text-white text-xs font-semibold shadow-cozy flex items-center gap-2 transition-all"
            >
              <Edit3 className="w-4 h-4" /> Edit Profile
            </button>
          )}

        </div>

        {/* Profile Statistics Bar */}
        <div className="pt-6 border-t border-sand-200 dark:border-charcoal-700 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 rounded-2xl bg-beige-100 dark:bg-charcoal-700/50">
            <span className="text-2xl font-bold font-serif text-coffee-900 dark:text-cream-100 block">
              {profileUser.published_count || 0}
            </span>
            <span className="text-[11px] text-charcoal-500 uppercase tracking-wider">Stories Published</span>
          </div>

          <div className="p-3 rounded-2xl bg-beige-100 dark:bg-charcoal-700/50">
            <span className="text-2xl font-bold font-serif text-terracotta-600 block">
              {profileUser.total_likes || 0}
            </span>
            <span className="text-[11px] text-charcoal-500 uppercase tracking-wider">Total Likes</span>
          </div>

          {isOwnProfile && (
            <div className="p-3 rounded-2xl bg-beige-100 dark:bg-charcoal-700/50">
              <span className="text-2xl font-bold font-serif text-olive-600 block">
                {savedBookmarks.length}
              </span>
              <span className="text-[11px] text-charcoal-500 uppercase tracking-wider">Saved Bookmarks</span>
            </div>
          )}

          {isOwnProfile && (
            <div className="p-3 rounded-2xl bg-beige-100 dark:bg-charcoal-700/50">
              <span className="text-2xl font-bold font-serif text-coffee-700 block">
                {drafts.length}
              </span>
              <span className="text-[11px] text-charcoal-500 uppercase tracking-wider">Saved Drafts</span>
            </div>
          )}
        </div>

      </div>

      {/* 📂 Tabs Navigation */}
      <div className="space-y-6">
        <div className="flex border-b border-sand-300 dark:border-charcoal-700 gap-8 text-sm">
          <button
            onClick={() => setActiveTab('published')}
            className={`pb-3 font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'published' ? 'text-terracotta-600 border-b-2 border-terracotta-500' : 'text-charcoal-500 hover:text-coffee-900'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Published Stories ({publishedStories.length})
          </button>

          {isOwnProfile && (
            <button
              onClick={() => setActiveTab('saved')}
              className={`pb-3 font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'saved' ? 'text-terracotta-600 border-b-2 border-terracotta-500' : 'text-charcoal-500 hover:text-coffee-900'
              }`}
            >
              <Bookmark className="w-4 h-4" /> Saved Stories ({savedBookmarks.length})
            </button>
          )}

          {isOwnProfile && (
            <button
              onClick={() => setActiveTab('drafts')}
              className={`pb-3 font-semibold flex items-center gap-2 transition-all ${
                activeTab === 'drafts' ? 'text-terracotta-600 border-b-2 border-terracotta-500' : 'text-charcoal-500 hover:text-coffee-900'
              }`}
            >
              <FileText className="w-4 h-4" /> Drafts ({drafts.length})
            </button>
          )}
        </div>

        {/* Tab Content Display */}
        {activeTab === 'published' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {publishedStories.length === 0 ? (
              <p className="col-span-full py-12 text-center text-xs text-charcoal-500 italic">No published stories yet.</p>
            ) : (
              publishedStories.map((story) => <StoryCard key={story.id} story={story} />)
            )}
          </div>
        )}

        {activeTab === 'saved' && isOwnProfile && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {savedBookmarks.length === 0 ? (
              <p className="col-span-full py-12 text-center text-xs text-charcoal-500 italic">No saved stories in bookmarks.</p>
            ) : (
              savedBookmarks.map((story) => <StoryCard key={story.id} story={story} />)
            )}
          </div>
        )}

        {activeTab === 'drafts' && isOwnProfile && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {drafts.length === 0 ? (
              <p className="col-span-full py-12 text-center text-xs text-charcoal-500 italic">No saved drafts.</p>
            ) : (
              drafts.map((draft) => (
                <div key={draft.id} className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 space-y-3 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-terracotta-600">Draft</span>
                    <h4 className="font-serif text-lg font-bold text-coffee-900 dark:text-cream-100">{draft.title}</h4>
                    <span className="text-xs text-charcoal-400">Last updated {new Date(draft.updated_at).toLocaleDateString()}</span>
                  </div>
                  <Link to={`/edit/${draft.id}`} className="px-4 py-2 rounded-full bg-terracotta-500 text-white text-xs font-medium">
                    Continue Writing
                  </Link>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* ✏️ Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-cream-50 dark:bg-charcoal-800 rounded-3xl border border-sand-300 max-w-lg w-full p-6 space-y-6 shadow-cozy-lg relative animate-fadeIn">
            
            <div className="flex justify-between items-center border-b border-sand-200 pb-3">
              <h3 className="font-serif text-xl font-bold text-coffee-900 dark:text-cream-100">
                Edit Profile
              </h3>
              <button onClick={() => setShowEditModal(false)} className="p-1 hover:text-red-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              
              {/* Avatar Upload */}
              <div className="flex items-center gap-4">
                <img
                  src={avatarPreview || profileUser.avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${profileUser.username}`}
                  alt="Avatar Preview"
                  className="w-16 h-16 rounded-full object-cover border-2 border-terracotta-400"
                />
                <label className="cursor-pointer px-4 py-2 rounded-full border border-sand-300 hover:border-terracotta-500 font-medium flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-terracotta-500" /> Change Avatar
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>

              <div>
                <label className="font-semibold block mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sand-300"
                  required
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Bio</label>
                <textarea
                  rows="3"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sand-300"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Favorite Quote</label>
                <input
                  type="text"
                  value={editQuote}
                  onChange={(e) => setEditQuote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-sand-300"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-sand-200">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-full border border-sand-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-6 py-2 rounded-full bg-terracotta-500 text-white font-medium shadow-cozy"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
