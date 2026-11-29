/** Rounded square with initials, coloured consistently from `seed`. */
export function Avatar({ text, seed = text }: { text: string; seed?: string }) {
  return (
    <span className={`avatar tone-${colourIndex(seed)}`} aria-hidden="true">
      {initials(text)}
    </span>
  );
}

function initials(text: string): string {
  const words = (text || '?')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}

/** The same text always gets the same of the 6 tones. */
function colourIndex(seed: string): number {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 6;
}
