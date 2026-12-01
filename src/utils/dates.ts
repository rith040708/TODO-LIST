export function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dueLabel(date: Date) {
  const today = new Date();
  const todayKey = dateKey(today);
  const selectedKey = dateKey(date);
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);

  if (selectedKey === todayKey) return 'Today';
  if (selectedKey === dateKey(tomorrow)) return 'Tomorrow';
  if (selectedKey === dateKey(yesterday)) return 'Yesterday';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
