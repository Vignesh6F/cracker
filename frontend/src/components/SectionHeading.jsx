import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  action,
  className = '',
}) {
  const centered = align === 'center';
  return (
    <div
      className={`flex flex-col gap-5 ${
        centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
      } ${className}`}
    >
      <div className={centered ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && (
          <p className={`eyebrow ${light ? 'text-gold-300' : ''}`}>
            <span className="inline-block h-px w-6 bg-current opacity-60" />
            {eyebrow}
          </p>
        )}
        <h2
          className={`mt-3 text-3xl leading-[1.12] sm:text-4xl lg:text-[2.75rem] ${
            light ? 'text-cream-50' : ''
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-4 max-w-xl text-sm leading-relaxed sm:text-base ${
              light ? 'text-cream-200/70' : 'text-ink-500'
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          to={action.to}
          className={`link-arrow group shrink-0 ${light ? 'text-gold-300 hover:text-gold-100' : ''}`}
        >
          {action.label}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
