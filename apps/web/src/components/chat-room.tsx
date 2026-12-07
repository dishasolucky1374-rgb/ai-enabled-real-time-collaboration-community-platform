'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import Link from 'next/link';

interface ChatMessage {
  id: string;
  text: string;
  createdAt: string;
  author: { id: string; name: string };
}

export default function ChatRoom() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState('');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const token = sessionStorage.getItem('gather-token');
    if (!token) {
      setError('Sign in to join the chat.');
      return;
    }

    const socketUrl = process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:3001';
    const socket = io(socketUrl, { auth: { token }, transports: ['websocket'] });
    socketRef.current = socket;
    socket.on('connect', () => {
      setConnected(true);
      setError('');
      socket.emit('room:join', 'general');
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setError('Could not connect to chat. Check that the API is running.'));
    socket.on('message:new', (message: ChatMessage) => {
      setMessages((current) => [...current, message].slice(-100));
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim() || !socketRef.current?.connected) return;
    socketRef.current.emit('message:send', { room: 'general', text });
    setText('');
  }

  return (
    <section className="chat-panel" aria-label="General chat">
      <div className="chat-status"><span className={connected ? 'live-dot' : 'status-dot'} /> {connected ? 'Connected' : 'Connecting'}<span className="chat-room-label">Everyone is welcome here</span></div>
      <div className="chat-messages" aria-live="polite">
        {messages.length === 0 && <div className="empty-state chat-empty"><span className="empty-icon">✳</span><h3>The room is open.</h3><p>Say hello and get the conversation started.</p></div>}
        {messages.map((message) => (
          <article className="chat-message" key={message.id}>
            <span className="avatar avatar-lilac">{message.author.name.slice(0, 1).toUpperCase()}</span>
            <div><strong>{message.author.name}</strong><time>{new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time><p>{message.text}</p></div>
          </article>
        ))}
      </div>
      {error && <p className="form-error chat-error" role="alert">{error}{error.includes('Sign in') && <> <Link href="/login">Join here.</Link></>}</p>}
      <form className="chat-form" onSubmit={send}>
        <label className="sr-only" htmlFor="chat-message">Message</label>
        <input id="chat-message" maxLength={4000} onChange={(event) => setText(event.target.value)} placeholder="Write something kind..." value={text} />
        <button className="button button-primary" disabled={!connected || !text.trim()} type="submit">Send <span aria-hidden="true">↗</span></button>
      </form>
    </section>
  );
}
