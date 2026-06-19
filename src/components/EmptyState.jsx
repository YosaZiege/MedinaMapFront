import Logo from "./Logo";

export default function EmptyState({ message }) {
  return (
    <div className="empty-state">
      <Logo variant="icon" height={56} />
      <p>{message}</p>
    </div>
  );
}
