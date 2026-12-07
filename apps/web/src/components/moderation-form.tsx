'use client';

import { FormEvent, useState } from 'react';

interface Suggestion {
  action: 'allow' | 'review' | 'remove';
  confidence: number;
  rationale: string;
}

export default function ModerationForm() {
  const [content, setContent] = useState('');
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuggestion(null);
    setError('');
    const token = sessionStorage.getItem('gather-token');
    if (!token) {
      setError('Sign in before requesting a review.');
      return;
    }

    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
      const response = await fetch(`${apiUrl}/moderation/suggest`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const result = await response.json() as Suggestion | { message?: string };
      if (!response.ok || !('action' in result)) {
        const message = 'message' in result ? result.message : undefined;
        throw new Error(message ?? `Could not get a suggestion (HTTP ${response.status}).`);
      }
      setSuggestion(result);
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : 'Could not get a suggestion.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="moderation-panel">
      <form className="moderation-form" onSubmit={submit}>
        <label htmlFor="review-content">Content to review</label>
        <textarea id="review-content" maxLength={20000} onChange={(event) => setContent(event.target.value)} placeholder="Paste content for a moderation suggestion..." required rows={8} value={content} />
        <p className="privacy-note">Only submit content you are permitted to share. When enabled, this text is sent to your configured AI provider.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" disabled={loading} type="submit">{loading ? 'Reviewing...' : 'Get a suggestion'} <span aria-hidden="true">✳</span></button>
      </form>
      {suggestion && <div className={`suggestion suggestion-${suggestion.action}`} role="status">
        <p className="eyebrow">AI SUGGESTION · HUMAN REVIEW REQUIRED</p>
        <h2>{suggestion.action.charAt(0).toUpperCase() + suggestion.action.slice(1)}</h2>
        <p>{suggestion.rationale}</p>
        <span>Confidence: {Math.round(suggestion.confidence * 100)}%</span>
      </div>}
    </section>
  );
}
