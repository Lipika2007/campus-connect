export function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatEventDate(dateStr) {
  const date = parseLocalDate(dateStr);
  if (!date) return dateStr || 'Date TBD';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getRelativeDateTag(dateStr) {
  const target = parseLocalDate(dateStr);
  if (!target) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { label: 'Past', soon: false };
  if (diffDays === 0) return { label: 'Today', soon: true };
  if (diffDays === 1) return { label: 'Tomorrow', soon: true };
  if (diffDays <= 7) return { label: `In ${diffDays}d`, soon: true };
  return null;
}
