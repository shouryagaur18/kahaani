import React from 'react';

export function StoryCardSkeleton() {
  return (
    <div className="bg-cream-50 dark:bg-charcoal-800 rounded-3xl border border-sand-200 dark:border-charcoal-700 overflow-hidden animate-pulse shadow-cozy">
      <div className="h-48 bg-beige-300 dark:bg-charcoal-700 w-full" />
      <div className="p-6 space-y-4">
        <div className="h-4 bg-sand-300 dark:bg-charcoal-700 rounded w-1/4" />
        <div className="h-6 bg-sand-300 dark:bg-charcoal-700 rounded w-3/4" />
        <div className="h-4 bg-sand-200 dark:bg-charcoal-700 rounded w-full" />
        <div className="h-4 bg-sand-200 dark:bg-charcoal-700 rounded w-2/3" />
        <div className="pt-4 border-t border-sand-200 dark:border-charcoal-700 flex justify-between items-center">
          <div className="w-8 h-8 rounded-full bg-sand-300 dark:bg-charcoal-700" />
          <div className="w-16 h-4 bg-sand-300 dark:bg-charcoal-700 rounded" />
        </div>
      </div>
    </div>
  );
}

export function StoryDetailSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse space-y-8">
      <div className="h-10 bg-sand-300 dark:bg-charcoal-700 rounded w-3/4" />
      <div className="h-6 bg-sand-200 dark:bg-charcoal-700 rounded w-1/2" />
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-sand-300 dark:bg-charcoal-700" />
        <div className="space-y-2">
          <div className="h-4 bg-sand-300 dark:bg-charcoal-700 rounded w-32" />
          <div className="h-3 bg-sand-200 dark:bg-charcoal-700 rounded w-24" />
        </div>
      </div>
      <div className="h-96 bg-sand-300 dark:bg-charcoal-700 rounded-3xl w-full" />
      <div className="space-y-4">
        <div className="h-4 bg-sand-200 dark:bg-charcoal-700 rounded w-full" />
        <div className="h-4 bg-sand-200 dark:bg-charcoal-700 rounded w-full" />
        <div className="h-4 bg-sand-200 dark:bg-charcoal-700 rounded w-4/5" />
      </div>
    </div>
  );
}
