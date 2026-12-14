export default function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-900/15 bg-cream-100/50 px-6 py-16 text-center ${className}`}
    >
      {Icon && (
        <span className="mb-5 grid h-14 w-14 place-items-center rounded-full border border-gold-500/30 bg-white text-gold-600 shadow-card">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <h3 className="text-xl">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
