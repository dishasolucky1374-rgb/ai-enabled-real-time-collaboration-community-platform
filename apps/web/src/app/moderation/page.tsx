import ModerationForm from '@/components/moderation-form';

export default function ModerationPage() {
  return (
    <div className="page-shell narrow-page">
      <div className="section-heading">
        <div><p className="eyebrow">HUMAN-FIRST AI</p><h1>A second perspective.</h1></div>
        <span className="count-pill">Suggestions only</span>
      </div>
      <p className="page-intro">Get an AI suggestion to help moderators review community content. A person always makes the final call.</p>
      <ModerationForm />
    </div>
  );
}
