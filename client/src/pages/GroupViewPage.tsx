import { useState, useEffect } from 'react';
import { preferences as prefsApi } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { Card } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import type { UserWithPreferences, Preferences } from '../types';
import { PREFERENCE_LABELS } from '../types';

const PREFERENCE_ORDER: (keyof Preferences)[] = [
  'food_likes',
  'food_dislikes',
  'dietary_restrictions',
  'availability',
  'work_style',
  'communication',
  'fun_activities',
];

export function GroupViewPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<UserWithPreferences[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<keyof Preferences | 'all'>('all');

  useEffect(() => {
    prefsApi.getAll()
      .then(setMembers)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">Group Overview</h1>
        <p className="text-zinc-500 mt-1">
          See what everyone on your team prefers.
        </p>
      </div>

      {/* Category Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            selectedCategory === 'all'
              ? 'bg-accent-600 text-white'
              : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
          }`}
        >
          All Categories
        </button>
        {PREFERENCE_ORDER.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              selectedCategory === cat
                ? 'bg-accent-600 text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            {PREFERENCE_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Members Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {members.map((member) => (
          <Card key={member.id}>
            {/* Member Header */}
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-zinc-100">
              <Avatar
                name={member.displayName}
                color={member.avatarColor}
                size="lg"
              />
              <div>
                <h3 className="font-semibold text-zinc-900">{member.displayName}</h3>
                {member.id === user?.id && (
                  <span className="text-xs bg-accent-100 text-accent-700 px-2 py-0.5 rounded-full">
                    You
                  </span>
                )}
              </div>
            </div>

            {/* Preferences */}
            <div className="space-y-4">
              {(selectedCategory === 'all' ? PREFERENCE_ORDER : [selectedCategory]).map((cat) => {
                const value = member.preferences[cat];
                return (
                  <div key={cat}>
                    <p className="text-sm font-medium text-zinc-700 mb-1">
                      {PREFERENCE_LABELS[cat]}
                    </p>
                    {value ? (
                      <p className="text-sm text-zinc-600 bg-zinc-50 px-3 py-2 rounded-md">
                        {value}
                      </p>
                    ) : (
                      <p className="text-sm text-zinc-400 italic">Not specified</p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
