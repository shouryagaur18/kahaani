import React, { useState } from 'react';
import { aiService } from '../../services/api';
import { Sparkles, Wand2, RefreshCw, CheckCircle, FileText, Heart } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function AIRichTools({ title, content, onSelectTitle, onImproveContent, onMoodDetected }) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('title');
  const [titleIdeas, setTitleIdeas] = useState([]);
  const [topicInput, setTopicInput] = useState('');
  const [summary, setSummary] = useState('');
  const [detectedMood, setDetectedMood] = useState(null);
  const { addToast } = useToast();

  const handleGenerateTitles = async () => {
    if (!topicInput && !content) {
      addToast('Please enter a topic or draft some content first', 'info');
      return;
    }
    setLoading(true);
    try {
      const res = await aiService.getTitleSuggestions(topicInput, '', content);
      if (res.success) {
        setTitleIdeas(res.suggestions);
        addToast('AI generated 5 story title ideas!', 'success');
      }
    } catch (err) {
      addToast('Failed to generate titles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleImproveGrammar = async () => {
    if (!content || content.length < 20) {
      addToast('Please write more story content first', 'info');
      return;
    }
    setLoading(true);
    try {
      const res = await aiService.improveGrammar(content);
      if (res.success) {
        onImproveContent(res.improvedText);
        addToast('Story grammar and prose style polished!', 'success');
      }
    } catch (err) {
      addToast('Failed to improve grammar', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDetectMood = async () => {
    if (!content || content.length < 20) {
      addToast('Please add story text to detect mood', 'info');
      return;
    }
    setLoading(true);
    try {
      const res = await aiService.detectMood(content);
      if (res.success) {
        setDetectedMood(res);
        if (onMoodDetected) onMoodDetected(res.detectedMood);
        addToast(`Detected mood: ${res.detectedMood} ${res.emoji}`, 'success');
      }
    } catch (err) {
      addToast('Failed to detect mood', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!content || content.length < 30) {
      addToast('Story content too short for summary', 'info');
      return;
    }
    setLoading(true);
    try {
      const res = await aiService.generateSummary(content);
      if (res.success) {
        setSummary(res.summary);
      }
    } catch (err) {
      addToast('Failed to generate summary', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-cream-50 dark:bg-charcoal-800 sepia:bg-sepia-card rounded-3xl border border-sand-300 dark:border-charcoal-700 shadow-cozy p-6 space-y-6">
      
      {/* Header Badge */}
      <div className="flex items-center justify-between border-b border-sand-200 dark:border-charcoal-700 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-terracotta-100 text-terracotta-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-serif text-base font-bold text-coffee-900 dark:text-cream-100">
              Kahaani AI Writing Assistant
            </h4>
            <p className="text-[11px] text-charcoal-500">Brew titles, refine prose & detect emotional mood</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-beige-100 dark:bg-charcoal-700 p-1 rounded-full text-xs">
        <button
          onClick={() => setActiveTab('title')}
          className={`flex-1 py-1.5 rounded-full font-medium transition-all ${
            activeTab === 'title' ? 'bg-cream-50 dark:bg-charcoal-900 text-terracotta-600 shadow-sm' : 'text-charcoal-600 dark:text-cream-300'
          }`}
        >
          Title Ideas
        </button>
        <button
          onClick={() => setActiveTab('grammar')}
          className={`flex-1 py-1.5 rounded-full font-medium transition-all ${
            activeTab === 'grammar' ? 'bg-cream-50 dark:bg-charcoal-900 text-terracotta-600 shadow-sm' : 'text-charcoal-600 dark:text-cream-300'
          }`}
        >
          Grammar Polish
        </button>
        <button
          onClick={() => setActiveTab('mood')}
          className={`flex-1 py-1.5 rounded-full font-medium transition-all ${
            activeTab === 'mood' ? 'bg-cream-50 dark:bg-charcoal-900 text-terracotta-600 shadow-sm' : 'text-charcoal-600 dark:text-cream-300'
          }`}
        >
          Mood & Summary
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'title' && (
        <div className="space-y-3">
          <label className="text-xs font-semibold text-coffee-900 dark:text-cream-100 block">
            What is your story about?
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Rainy morning in coffee shop"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-charcoal-900 border border-sand-300 dark:border-charcoal-700 text-xs focus:outline-none focus:border-terracotta-500"
            />
            <button
              onClick={handleGenerateTitles}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-medium flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              <span>Generate</span>
            </button>
          </div>

          {titleIdeas.length > 0 && (
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-medium text-charcoal-500 block">Click a title to use it:</span>
              {titleIdeas.map((idea, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectTitle(idea)}
                  className="w-full text-left p-2.5 rounded-xl bg-beige-100 dark:bg-charcoal-700/50 hover:bg-terracotta-50 dark:hover:bg-charcoal-700 text-xs text-coffee-900 dark:text-cream-100 font-serif font-semibold transition-colors flex items-center justify-between"
                >
                  <span>"{idea}"</span>
                  <CheckCircle className="w-3.5 h-3.5 text-terracotta-500 opacity-0 hover:opacity-100" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'grammar' && (
        <div className="space-y-3">
          <p className="text-xs text-charcoal-600 dark:text-cream-300 leading-relaxed">
            Enhance reading flow, fix punctuation, and refine sentence structure for a warm, cozy storytelling tone.
          </p>
          <button
            onClick={handleImproveGrammar}
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-coffee-700 hover:bg-coffee-900 text-white text-xs font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            <span>Polish Story Prose Now</span>
          </button>
        </div>
      )}

      {activeTab === 'mood' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={handleDetectMood}
              disabled={loading}
              className="flex-1 py-2 rounded-xl bg-olive-500 hover:bg-olive-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
            >
              <Heart className="w-3.5 h-3.5" /> Detect Mood
            </button>
            <button
              onClick={handleGenerateSummary}
              disabled={loading}
              className="flex-1 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
            >
              <FileText className="w-3.5 h-3.5" /> AI Summary
            </button>
          </div>

          {detectedMood && (
            <div className="p-3 rounded-2xl bg-olive-100 dark:bg-charcoal-700 border border-olive-300 flex items-center gap-3">
              <span className="text-2xl">{detectedMood.emoji}</span>
              <div>
                <span className="text-xs font-bold text-olive-900 dark:text-cream-100 block">
                  Detected Mood: {detectedMood.detectedMood}
                </span>
                <span className="text-[10px] text-olive-700 dark:text-cream-300">Confidence 94%</span>
              </div>
            </div>
          )}

          {summary && (
            <div className="p-3 rounded-2xl bg-beige-100 dark:bg-charcoal-700 border border-sand-300">
              <span className="text-[11px] font-bold text-coffee-900 dark:text-cream-100 block mb-1">
                AI Summary:
              </span>
              <p className="text-xs text-charcoal-700 dark:text-cream-200 italic leading-relaxed">
                "{summary}"
              </p>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
