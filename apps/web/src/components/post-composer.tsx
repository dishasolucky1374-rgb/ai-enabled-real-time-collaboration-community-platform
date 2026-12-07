'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PostComposer() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const token = sessionStorage.getItem('gather-token');
    if (!token) {
      setError('Sign in before creating a post.');
      return;
    }

    setSaving(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3002/api';
      const response = await fetch(`${apiUrl}/posts`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, content }),
      });
      if (!response.ok) {
        const detail = await response.json() as { message?: string };
        throw new Error(detail.message ?? `Post could not be created (HTTP ${response.status}).`);
      }
      setTitle('');
      setContent('');
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Post could not be created.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <div className="composer-heading"><span className="avatar avatar-sun">✳</span><strong>Start a conversation</strong></div>
      <label className="sr-only" htmlFor="post-title">Post title</label>
      <input id="post-title" maxLength={180} onChange={(event) => setTitle(event.target.value)} placeholder="Give your post a clear title..." required value={title} />
      <label className="sr-only" htmlFor="post-content">Post content</label>
      <textarea id="post-content" maxLength={20000} onChange={(event) => setContent(event.target.value)} placeholder="What would you like to share with the community?" required rows={3} value={content} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="composer-footer"><span>Be kind. Stay curious.</span><button className="button button-primary" disabled={saving} type="submit">{saving ? 'Sharing...' : 'Share post'} <span aria-hidden="true">↗</span></button></div>
    </form>
  );
}
