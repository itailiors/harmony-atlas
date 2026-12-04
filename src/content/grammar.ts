/**
 * Returns the English indefinite article ('a' or 'an') matched to how a musical symbol
 * or theory term is pronounced:
 * - Note/chord letters A, E, F ("ay", "ee", "ef") take "an" (an F♯, an E♭m7, an A major).
 * - Note/chord letters B, C, D, G ("bee", "cee", "dee", "gee") take "a" (a Cmaj7, a G♯m).
 * - Words like "Unison" (/juː/) take "a"; vowel-sound words like "Octave" / "Augmented" take "an".
 */
export function indefiniteArticle(phrase: string): 'a' | 'an' {
  const trimmed = phrase.trim();
  if (!trimmed) return 'a';

  // Check if phrase starts with a musical note/chord token (A-G optionally followed by accidental/suffix)
  const noteMatch = /^([A-G])(?:[♯♭#b]|m\b|maj|dim|aug|sus|add|\d|\b)/.exec(trimmed);
  if (noteMatch) {
    const letter = noteMatch[1]!;
    return letter === 'A' || letter === 'E' || letter === 'F' ? 'an' : 'a';
  }

  const lower = trimmed.toLowerCase();
  if (/^(uni|eu|use|one)/.test(lower)) return 'a';
  if (/^[aeiou]/.test(lower)) return 'an';
  return 'a';
}

export function withArticle(phrase: string, capitalize = false): string {
  const art = indefiniteArticle(phrase);
  const c = capitalize ? art[0]!.toUpperCase() + art.slice(1) : art;
  return `${c} ${phrase}`;
}
