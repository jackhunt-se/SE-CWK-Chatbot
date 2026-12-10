import "./OnlineStatus.css";

/**
 * Shows that Che is present in the conversation.
 *
 * The dot is decorative, so it is hidden from screen readers and the
 * text label carries the meaning.
 *
 * @returns {import("react").JSX.Element} Online status indicator.
 */
function OnlineStatus() {
  return (
    <div className="online-status" role="status">
      <span className="online-status__dot" aria-hidden="true" />
      <span className="online-status__label">Che is online</span>
    </div>
  );
}

export default OnlineStatus;
