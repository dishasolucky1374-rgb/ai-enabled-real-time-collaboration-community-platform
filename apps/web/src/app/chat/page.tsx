import ChatRoom from '@/components/chat-room';

export default function ChatPage() {
  return (
    <div className="page-shell narrow-page">
      <div className="section-heading">
        <div><p className="eyebrow">LIVE COMMUNITY</p><h1>Room to talk.</h1></div>
        <span className="count-pill"><span className="live-dot" /> # general</span>
      </div>
      <p className="page-intro">A shared space for quick questions, friendly hellos, and ideas in progress.</p>
      <ChatRoom />
    </div>
  );
}
