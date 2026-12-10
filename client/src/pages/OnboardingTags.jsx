import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import useAuth from '../hooks/useAuth';
import api from '../lib/api';
import { CATEGORIES } from '../lib/categories';
import { getErrorMessage } from '../lib/errors';

const OnboardingTags = () => {
  const { user, token, setAuth } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(user?.onboardingTags ?? []);
  const [saving, setSaving] = useState(false);

  const toggleTag = (value) => {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((tag) => tag !== value) : [...prev, value]
    );
  };

  const handleSave = async () => {
    if (!selected.length) return;

    setSaving(true);
    try {
      const { data } = await api.put('/users/onboarding-tags', { tags: selected });
      setAuth(data.user, token);
      toast.success('Your recommendations are ready');
      navigate('/dashboard');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not save your interests'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="onboarding container">
        <header className="onboarding__head">
          <span className="hero__eyebrow">Personalise your feed</span>
          <h1 className="onboarding__title">What interests you?</h1>
          <p className="onboarding__subtitle">
            Pick the categories you care about. We use them to recommend local vendors you would
            actually buy from — you can change this later.
          </p>
        </header>

        <div className="tag-grid">
          {CATEGORIES.map((category, index) => {
            const active = selected.includes(category.value);
            return (
              <button
                key={category.value}
                type="button"
                className={`tag-card ${active ? 'tag-card--active' : ''}`.trim()}
                aria-pressed={active}
                onClick={() => toggleTag(category.value)}
              >
                <span className="tag-card__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="tag-card__label">{category.label}</span>
              </button>
            );
          })}
        </div>

        <div className="onboarding__actions">
          <Button size="lg" loading={saving} disabled={!selected.length} onClick={handleSave}>
            Save interests
          </Button>
          <Button variant="ghost" size="lg" onClick={() => navigate('/dashboard')}>
            Skip for now
          </Button>
        </div>

        <p className="onboarding__note">
          {selected.length
            ? `${selected.length} categor${selected.length === 1 ? 'y' : 'ies'} selected`
            : 'Select at least one category to save, or skip and decide later.'}
        </p>
      </div>
    </Layout>
  );
};

export default OnboardingTags;