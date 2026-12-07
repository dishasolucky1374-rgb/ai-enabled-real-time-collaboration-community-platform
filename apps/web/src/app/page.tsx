import PostComposer from '@/components/post-composer';

interface Post {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string };
}

interface PostPage {
  items: Post[];
  nextCursor: string | null;
}

export const dynamic = 'force-dynamic';

async function getPosts(): Promise<PostPage> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:3002/api';
  const response = await fetch(`${apiUrl}/posts?take=20`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Could not load community posts (HTTP ${response.status}).`);
  }
  return response.json() as Promise<PostPage>;
}

export default async function HomePage() {
  const { items } = await getPosts();

  return (
    <div className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="pulse" /> YOUR COMMUNITY, LIVE</p>
          <h1>Better ideas happen <em>together.</em></h1>
          <p className="hero-subtitle">
            Share what you&apos;re working on, ask for a fresh perspective, and
            keep the conversation going in real time.
          </p>
          <a className="button button-primary" href="#conversation">Join the conversation <span aria-hidden="true">↗</span></a>
        </div>
        <div className="hero-card" aria-label="Community activity preview">
          <div className="hero-card-top"><span className="live-dot" /> COMMUNITY IS LIVE <span className="hero-online">+ 128 online</span></div>
          <div className="hero-message">
            <span className="avatar avatar-peach">M</span>
            <div><strong>Maya Chen</strong><p>Just shipped our first community sprint. What should we build next?</p><small>2 min ago · Product builders</small></div>
          </div>
          <div className="hero-message reply">
            <span className="avatar avatar-lilac">J</span>
            <div><strong>Jordan Lee</strong><p>A place to share quick wins! The little things add up ✨</p><small>1 min ago · replying to Maya</small></div>
          </div>
          <div className="hero-input"><span>Drop a thought...</span><span className="send-pill">↗</span></div>
        </div>
        <div className="hero-orb" aria-hidden="true" />
      </section>

      <section className="content-grid" id="conversation">
        <div className="feed-column">
          <div className="section-heading">
            <div><p className="eyebrow">THE COMMUNITY</p><h2>Latest conversations</h2></div>
            <span className="count-pill">{items.length} {items.length === 1 ? 'post' : 'posts'}</span>
          </div>
          <PostComposer />
          <div className="post-list">
            {items.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">✳</span>
                <h3>Start the first conversation</h3>
                <p>Share a question, a useful resource, or a small win with the community.</p>
              </div>
            ) : items.map((post) => (
              <article className="post-card" key={post.id}>
                <div className="post-author">
                  <span className="avatar avatar-mint">{post.author.name.slice(0, 1).toUpperCase()}</span>
                  <div><strong>{post.author.name}</strong><time>{new Date(post.createdAt).toLocaleString()}</time></div>
                  <span className="post-menu" aria-hidden="true">···</span>
                </div>
                <h3>{post.title}</h3>
                <p className="post-body">{post.content}</p>
                <div className="post-actions"><span>♡ &nbsp; Appreciate</span><span>↩ &nbsp; Reply</span><span>↗ &nbsp; Share</span></div>
              </article>
            ))}
          </div>
        </div>

        <aside className="sidebar">
          <div className="side-card welcome-card">
            <p className="eyebrow">A LITTLE ABOUT US</p>
            <h3>Good things grow in good company.</h3>
            <p>Gather is a thoughtful corner of the internet for curious people to connect, collaborate, and make things happen.</p>
            <a href="/login">Find your people <span aria-hidden="true">→</span></a>
          </div>
          <div className="side-card">
            <p className="eyebrow">COMMUNITY GUIDELINES</p>
            <ul className="guidelines">
              <li><span>01</span> Assume good intent</li>
              <li><span>02</span> Make space for everyone</li>
              <li><span>03</span> Share generously</li>
            </ul>
          </div>
          <div className="side-note"><span className="sparkle">✳</span><p>Thoughtful spaces make <strong>better ideas possible.</strong></p></div>
        </aside>
      </section>
    </div>
  );
}
