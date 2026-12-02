export default function StatCard({ label, value, icon, tone = 'indigo', active = false, onClick, hint }) {
  return (
    <button
      type="button"
      className={`stat ${active ? 'active' : ''}`}
      onClick={onClick}
    >
      {icon && <span className={`stat-icon ${tone}`}>{icon}</span>}
      <div className="stat-body">
        <h2>{value}</h2>
        <p>{label}</p>
      </div>
      {hint && <span className="stat-hint">{hint}</span>}
    </button>
  );
}
