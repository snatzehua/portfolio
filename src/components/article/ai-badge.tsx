/* The AI disclosure for an article whose write-up was drafted by AI (Project.aiGenerated): a panel between the cover
   and the write-up, with a spark mark, the label and one line saying what it was drafted from. */
export default function AiBadge() {
  return (
    <aside className="ai-badge" aria-label="AI-generated write-up">
      <span className="ai-badge-mark" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="20" height="20" focusable="false">
          <path d="M7 1.5c.5 3.4 2.1 5 5.5 5.5-3.4.5-5 2.1-5.5 5.5-.5-3.4-2.1-5-5.5-5.5 3.4-.5 5-2.1 5.5-5.5Z" />
          <path d="M13 10.5c.2 1.3.8 1.9 2 2-1.2.2-1.8.8-2 2-.2-1.2-.8-1.8-2-2 1.2-.1 1.8-.7 2-2Z" />
        </svg>
      </span>
      <span className="ai-badge-text">
        <strong className="ai-badge-label">AI-generated write-up</strong>
        <span className="ai-badge-note">This write-up was drafted by AI from the project’s code, README and notes.</span>
      </span>
    </aside>
  );
}
