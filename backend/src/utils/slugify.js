/**
 * Creates a URL-safe slug. Kept intentionally simple and deterministic so
 * seeded slugs and admin-entered names stay in sync.
 */
function slugify(value = '') {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

module.exports = slugify;
