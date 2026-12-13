/**
 * Displays a conversation message from the player, Che or narrator.
 *
 * @param {{ message: object }} props - Message to display.
 * @returns {import("react").JSX.Element} Chat message.
 */
export default function ChatMessage({ message }) {
  const speakerLabels = {
    player: "You",
    che: "Che Guevara",
    narrator: "Narrator",
  };

  const speakerClasses = {
    player: "player-message",
    che: "che-message",
    narrator: "narrator-message",
  };

  const senderLabel =
    speakerLabels[message.sender] ?? "Unknown speaker";

  const messageClass =
    speakerClasses[message.sender] ?? "narrator-message";

  return (
    <div className={`message ${messageClass}`}>
      <span className="message-sender">
        {senderLabel}
      </span>

      <p>{message.text}</p>
    </div>
  );
}
