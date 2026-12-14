const glyphs = {
  'flower-pots': (
    <>
      <path d="M11 16h10l-1.8 9.4a1.2 1.2 0 0 1-1.2 1H14a1.2 1.2 0 0 1-1.2-1L11 16Z" />
      <path d="M10 16h12" />
      <path d="M16 12V7" />
      <path d="m16 7-2.4-2M16 7l2.4-2" />
      <path d="m9 11-1.5-1.5M23 11l1.5-1.5M6 15H4m24 0h-2" />
    </>
  ),
  sparklers: (
    <>
      <path d="M9.5 26.5 21.5 9.5" />
      <circle cx="22.5" cy="8.5" r="1.4" />
      <path d="M22.5 4.5V2M27 8.5h2M25.6 5.4 27 4M19.4 5.4 18 4M18.5 8.5h-2M22.5 12.5V14" />
    </>
  ),
  'ground-chakkars': (
    <>
      <circle cx="16" cy="16" r="2.2" />
      <path d="M16 13.8c3.4 0 4.8 2 4.8 4.4 0 2.8-2.2 4.8-5.2 4.8-3.6 0-6-2.4-6-5.8 0-3.8 2.8-6.4 6.6-6.6" />
      <path d="M16 4.5v2.6M16 24.9v2.6M4.5 16h2.6M24.9 16h2.6M7.8 7.8l1.8 1.8M22.4 22.4l1.8 1.8M24.2 7.8l-1.8 1.8M9.6 22.4l-1.8 1.8" />
    </>
  ),
  rockets: (
    <>
      <path d="M16 3.5c4 4 6 8.2 6 12.4l-2.6 3.1h-6.8L10 15.9c0-4.2 2-8.4 6-12.4Z" />
      <circle cx="16" cy="12" r="2" />
      <path d="m10 16-3.2 4.2 4 1.8M22 16l3.2 4.2-4 1.8" />
      <path d="M13.6 22.2 16 28l2.4-5.8" />
      <path d="M16 25v2.5" />
    </>
  ),
  fountains: (
    <>
      <path d="M12.6 27h6.8l1.6-8.4H11L12.6 27Z" />
      <path d="M16 18.6V9.2" />
      <path d="M16 9.2c-2 3-5 3.8-7.4 3.4M16 9.2c2 3 5 3.8 7.4 3.4" />
      <path d="M16 9.2c-1.2 2.6-1.2 5.2 0 7.4M16 9.2c1.2 2.6 1.2 5.2 0 7.4" />
      <circle cx="8.2" cy="10.6" r=".9" />
      <circle cx="23.8" cy="10.6" r=".9" />
      <circle cx="16" cy="6.2" r=".9" />
    </>
  ),
  'fancy-crackers': (
    <>
      <path d="M16 3.6v5M16 23.4v5M3.6 16h5M23.4 16h5" />
      <path d="m7.2 7.2 3.4 3.4M21.4 21.4l3.4 3.4M24.8 7.2l-3.4 3.4M10.6 21.4l-3.4 3.4" />
      <circle cx="16" cy="16" r="4.4" />
      <circle cx="16" cy="16" r="1.3" />
    </>
  ),
  'gift-boxes': (
    <>
      <path d="M7.5 13.5h17V27h-17z" />
      <path d="M5 9.5h22v4H5z" />
      <path d="M16 9.5V27" />
      <path d="M16 9.5c-1.8-4.4-7.6-4.8-7.6-1.4 0 2 2.8 1.4 7.6 1.4Z" />
      <path d="M16 9.5c1.8-4.4 7.6-4.8 7.6-1.4 0 2-2.8 1.4-7.6 1.4Z" />
    </>
  ),
  'family-packs': (
    <>
      <path d="M4.5 21.5h10V28h-10zM17.5 21.5h10V28h-10z" />
      <path d="M9.5 21.5v-4.4M22.5 21.5v-4.4" />
      <path d="M16 4v7" />
      <path d="m16 4-3-1.8M16 4l3-1.8" />
      <path d="m6.5 10.5-2-2M25.5 10.5l2-2" />
      <path d="M3 14h3M26 14h3M16 1.5V3" />
    </>
  ),
};

export default function CategoryGlyph({ slug, className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {glyphs[slug] || glyphs['fancy-crackers']}
    </svg>
  );
}
