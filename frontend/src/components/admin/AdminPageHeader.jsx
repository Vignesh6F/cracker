import { Link } from 'react-router-dom';

export default function AdminPageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-700">{eyebrow}</p>
        )}
        <h1 className="mt-1 text-2xl sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-ink-500">{description}</p>}
      </div>
      {action &&
        (action.to ? (
          <Link to={action.to} className="btn-dark btn-sm shrink-0">
            {action.icon}
            {action.label}
          </Link>
        ) : (
          <button type="button" onClick={action.onClick} className="btn-dark btn-sm shrink-0">
            {action.icon}
            {action.label}
          </button>
        ))}
    </div>
  );
}
