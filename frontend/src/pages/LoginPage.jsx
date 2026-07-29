import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Coffee, Mail, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailOrUsername || !password) {
      addToast('Please enter your email/username and password', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await login({ emailOrUsername, password });
      if (res.success) {
        addToast('Welcome back to Kahaani!', 'success');
        navigate(from, { replace: true });
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Invalid login credentials', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full p-8 rounded-3xl bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card border border-sand-300 dark:border-charcoal-700 shadow-cozy-lg space-y-6">
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-terracotta-500 text-white flex items-center justify-center mx-auto shadow-cozy">
            <Coffee className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-3xl font-bold text-coffee-900 dark:text-cream-100">
            Welcome Back to Kahaani
          </h2>
          <p className="text-xs text-charcoal-500">Sign in to continue reading and writing cozy stories.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-coffee-900 dark:text-cream-100">Email or Username</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="email@example.com or username"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream-100 dark:bg-charcoal-900 border border-sand-300 dark:border-charcoal-700 text-xs focus:outline-none focus:border-terracotta-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-coffee-900 dark:text-cream-100">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-cream-100 dark:bg-charcoal-900 border border-sand-300 dark:border-charcoal-700 text-xs focus:outline-none focus:border-terracotta-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-semibold text-xs shadow-cozy flex items-center justify-center gap-2 transition-all"
          >
            <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-charcoal-500 border-t border-sand-200">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-semibold text-terracotta-600 hover:underline">
            Join Kahaani Now
          </Link>
        </div>

      </div>
    </div>
  );
}
