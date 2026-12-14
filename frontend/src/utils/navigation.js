/**
 * Returns a safe internal redirect path. Only same-site paths are allowed so a
 * crafted `?redirect=` value cannot send users to another origin.
 */
export function safeRedirect(value, fallback = '/account') {
  if (typeof value !== 'string') return fallback;
  const target = value.trim();
  if (!target.startsWith('/')) return fallback;
  if (target.startsWith('//') || target.includes('\\') || target.includes('://')) {
    return fallback;
  }
  if (/[\u0000-\u001f\u007f]/.test(target)) return fallback;
  return target;
}
