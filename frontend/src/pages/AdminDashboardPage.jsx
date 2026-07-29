import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Shield, Users, BookOpen, Heart, MessageSquare, 
  Star, Trash2, CheckCircle, AlertCircle, Sparkles 
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { addToast } = useToast();

  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers()
      ]);
      if (statsRes.success) setStats(statsRes);
      if (usersRes.success) setUsersList(usersRes.users || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFeature = async (storyId) => {
    try {
      const res = await adminService.toggleFeatureStory(storyId);
      if (res.success) {
        addToast(res.message, 'success');
        fetchAdminData();
      }
    } catch (err) {
      addToast('Failed to update featured story status', 'error');
    }
  };

  const handleToggleUserRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await adminService.updateUserRole(userId, newRole);
      if (res.success) {
        addToast(res.message, 'success');
        fetchAdminData();
      }
    } catch (err) {
      addToast('Failed to update role', 'error');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? All their stories will be removed.')) return;
    try {
      const res = await adminService.deleteUser(userId);
      if (res.success) {
        addToast(res.message, 'success');
        fetchAdminData();
      }
    } catch (err) {
      addToast('Failed to delete user', 'error');
    }
  };

  if (loading) return <div className="text-center py-20 font-serif text-xl animate-pulse">Loading Admin Dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header Banner */}
      <div className="flex items-center gap-4 pb-6 border-b border-sand-300 dark:border-charcoal-800">
        <div className="w-12 h-12 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center shadow-cozy">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-terracotta-600">Platform Command</span>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-coffee-900 dark:text-cream-100">
            Admin Management Dashboard
          </h1>
        </div>
      </div>

      {/* Metrics Overview Cards */}
      {stats && stats.stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 shadow-cozy flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-beige-200 text-coffee-900 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-bold font-serif text-coffee-900 dark:text-cream-100 block">
                {stats.stats.totalUsers}
              </span>
              <span className="text-xs text-charcoal-500 uppercase">Registered Users</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 shadow-cozy flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-terracotta-100 text-terracotta-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-bold font-serif text-terracotta-600 block">
                {stats.stats.totalStories}
              </span>
              <span className="text-xs text-charcoal-500 uppercase">Published Stories</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 shadow-cozy flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-olive-100 text-olive-600 flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-bold font-serif text-olive-600 block">
                {stats.stats.totalLikes}
              </span>
              <span className="text-xs text-charcoal-500 uppercase">Total Likes</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 shadow-cozy flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-sand-200 text-coffee-900 flex items-center justify-center">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-bold font-serif text-coffee-900 dark:text-cream-100 block">
                {stats.stats.totalComments}
              </span>
              <span className="text-xs text-charcoal-500 uppercase">Comments Posted</span>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-sand-300 dark:border-charcoal-700 gap-8 text-sm">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 font-semibold transition-all ${
            activeTab === 'overview' ? 'text-terracotta-600 border-b-2 border-terracotta-500' : 'text-charcoal-500'
          }`}
        >
          Recent Activity & Featured Stories
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 font-semibold transition-all ${
            activeTab === 'users' ? 'text-terracotta-600 border-b-2 border-terracotta-500' : 'text-charcoal-500'
          }`}
        >
          User Management ({usersList.length})
        </button>
      </div>

      {/* Tab: Overview & Feature Stories */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 shadow-cozy space-y-4">
            <h3 className="font-serif text-xl font-bold text-coffee-900 dark:text-cream-100">
              Manage Featured Stories
            </h3>
            <div className="divide-y divide-sand-200 dark:divide-charcoal-700">
              {stats.recentStories.map((story) => (
                <div key={story.id} className="py-4 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-coffee-900 dark:text-cream-100 text-sm block">{story.title}</span>
                    <span className="text-charcoal-500">By {story.author_name} • Category: {story.category_name}</span>
                  </div>
                  <button
                    onClick={() => handleToggleFeature(story.id)}
                    className={`px-4 py-1.5 rounded-full font-medium flex items-center gap-1.5 transition-all ${
                      story.is_featured ? 'bg-terracotta-500 text-white' : 'bg-beige-100 border text-coffee-900'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${story.is_featured ? 'fill-current' : ''}`} />
                    <span>{story.is_featured ? 'Featured' : 'Feature Story'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: User Management Table */}
      {activeTab === 'users' && (
        <div className="p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-800 border border-sand-300 shadow-cozy overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sand-300 text-xs font-semibold text-charcoal-500">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Stories</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 text-xs">
              {usersList.map((usr) => (
                <tr key={usr.id} className="hover:bg-beige-100 dark:hover:bg-charcoal-700/50">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={usr.avatar || `https://api.dicebear.com/7.x/open-peeps/svg?seed=${usr.username}`}
                      alt={usr.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <span className="font-bold text-coffee-900 dark:text-cream-100 block">{usr.name}</span>
                      <span className="text-charcoal-400">@{usr.username}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      usr.role === 'admin' ? 'bg-terracotta-100 text-terracotta-700' : 'bg-beige-200 text-coffee-900'
                    }`}>
                      {usr.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold">{usr.stories_count || 0}</td>
                  <td className="py-3 px-4 text-charcoal-400">{new Date(usr.created_at).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleToggleUserRole(usr.id, usr.role)}
                      className="px-3 py-1 rounded-full border border-sand-300 hover:border-terracotta-500 font-semibold"
                    >
                      Toggle Role
                    </button>
                    <button
                      onClick={() => handleDeleteUser(usr.id)}
                      className="p-1.5 rounded-full text-red-600 hover:bg-red-50"
                      title="Delete User"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
