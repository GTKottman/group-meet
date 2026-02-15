import { useState, useEffect } from 'react';
import { preferences as prefsApi } from '../api/client';
import { Card } from '../components/Card';
import { TextArea } from '../components/TextArea';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import type { Preferences } from '../types';
import { PREFERENCE_LABELS } from '../types';

const PREFERENCE_PLACEHOLDERS: Record<keyof Preferences, string> = {
  food_likes: 'Pizza, sushi, tacos, Thai food...',
  food_dislikes: 'Mushrooms, olives, spicy food...',
  dietary_restrictions: 'Vegetarian, gluten-free, nut allergy...',
  availability: 'Weekdays after 5pm, Saturday mornings...',
  work_style: 'I prefer async communication, I like pair programming...',
  communication: 'Discord, text messages, email...',
  fun_activities: 'Board games, hiking, movie nights...',
};

const PREFERENCE_ORDER: (keyof Preferences)[] = [
  'food_likes',
  'food_dislikes',
  'dietary_restrictions',
  'availability',
  'work_style',
  'communication',
  'fun_activities',
];

export function PreferencesPage() {
  const [preferences, setPreferences] = useState<Preferences>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    prefsApi.getMine()
      .then(setPreferences)
      .catch(() => setMessage({ type: 'error', text: 'Failed to load preferences' }))
      .finally(() => setIsLoading(false));
  }, []);

  const handleChange = (key: keyof Preferences, value: string) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
    setMessage(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);

    try {
      await prefsApi.updateMine(preferences);
      setMessage({ type: 'success', text: 'Preferences saved successfully!' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save preferences',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">My Preferences</h1>
        <p className="text-zinc-500 mt-1">
          Share your preferences with your team so everyone can plan better together.
        </p>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`mb-6 px-4 py-3 rounded-md text-sm ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-red-50 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Preferences Form */}
      <Card>
        <div className="space-y-6">
          {PREFERENCE_ORDER.map((key) => (
            <TextArea
              key={key}
              label={PREFERENCE_LABELS[key]}
              placeholder={PREFERENCE_PLACEHOLDERS[key]}
              value={preferences[key] || ''}
              onChange={(e) => handleChange(key, e.target.value)}
            />
          ))}

          <div className="flex justify-end pt-4 border-t border-zinc-100">
            <Button onClick={handleSave} isLoading={isSaving}>
              Save Preferences
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
