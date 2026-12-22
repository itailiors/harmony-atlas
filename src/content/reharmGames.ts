export interface ReharmGameInfo {
  id: 'walk' | 'mend' | 'chord-trench' | 'reharm' | 'stepwise' | 'reharm-daily';
  name: string;
  emoji: string;
  liveUrl: string;
  tagline: string;
}

export const REHARM_GAMES: Record<ReharmGameInfo['id'], ReharmGameInfo> = {
  walk: {
    id: 'walk',
    name: 'WALK',
    emoji: '👣',
    liveUrl: 'https://itailiors.github.io/walk/',
    tagline: 'Four bars of changes. Walk a bass line, one note a beat, and land every approach.',
  },
  mend: {
    id: 'mend',
    name: 'MEND',
    emoji: '🩺',
    liveUrl: 'https://itailiors.github.io/mend/',
    tagline: "Today's groove has four bugs. Find them, fix them, hear it click.",
  },
  'chord-trench': {
    id: 'chord-trench',
    name: 'CHORD TRENCH',
    emoji: '🌊',
    liveUrl: 'https://itailiors.github.io/chord-trench/',
    tagline: 'Chord bulkheads sink toward you. Play each one before it hits the threshold.',
  },
  reharm: {
    id: 'reharm',
    name: 'REHARM',
    emoji: '🎛️',
    liveUrl: 'https://itailiors.github.io/reharm/',
    tagline: 'Four bars. One melody. Pick the chords; rarer harmony scores higher.',
  },
  stepwise: {
    id: 'stepwise',
    name: 'STEPWISE',
    emoji: '🪜',
    liveUrl: 'https://itailiors.github.io/stepwise/',
    tagline: 'Morph one chord into another, one voice and one step at a time. Beat Par.',
  },
  'reharm-daily': {
    id: 'reharm-daily',
    name: 'REHARM DAILY',
    emoji: '🎹',
    liveUrl: 'https://itailiors.github.io/reharm-daily/',
    tagline: 'One daily sheet for every Reharm music puzzle.',
  },
};

export type PageCategoryForGame =
  | 'chord'
  | 'scale'
  | 'progression'
  | 'interval'
  | 'tool-tonnetz'
  | 'tool-cof'
  | 'tool-finder'
  | 'guide'
  | 'home';

export function pickGameForPage(category: PageCategoryForGame, hintId?: string): ReharmGameInfo {
  if (category === 'chord') {
    if (hintId && ['major', 'minor', 'dim', 'aug', 'sus2', 'sus4'].includes(hintId)) {
      return REHARM_GAMES.stepwise;
    }
    return REHARM_GAMES['chord-trench'];
  }
  if (category === 'scale' || category === 'interval') {
    return REHARM_GAMES.mend;
  }
  if (category === 'progression') {
    if (hintId && ['12-bar-blues', '12-bar-jazz-blues', 'i-vi-ii-v', 'rhythm-changes-a', 'rhythm-changes-bridge', 'bird-blues'].includes(hintId)) {
      return REHARM_GAMES.walk;
    }
    if (hintId && ['autumn-leaves-cycle', 'pachelbel-canon'].includes(hintId)) {
      return REHARM_GAMES.stepwise;
    }
    return REHARM_GAMES.reharm;
  }
  if (category === 'tool-tonnetz') return REHARM_GAMES.stepwise;
  if (category === 'tool-cof') return REHARM_GAMES.reharm;
  if (category === 'tool-finder') return REHARM_GAMES['chord-trench'];
  if (category === 'guide') {
    if (hintId === 'what-is-voice-leading' || hintId === 'the-tonnetz-in-plain-language') return REHARM_GAMES.stepwise;
    if (hintId === 'rootless-voicings-explained' || hintId === 'reading-chord-symbols') return REHARM_GAMES['chord-trench'];
    if (hintId === 'the-modes-practically') return REHARM_GAMES.mend;
    return REHARM_GAMES.reharm;
  }
  return REHARM_GAMES['reharm-daily'];
}

/** The practice app itself. Not one of the daily games above (REHARM is a game, Reharm Lab is the app). */
export const REHARM_LAB = {
  name: 'Reharm Lab',
  emoji: '🎼',
  liveUrl: 'https://itailiors.github.io/reharm-lab/',
  tagline: 'A living lead sheet: turn the dial and hear plain chords become altered substitutions.',
} as const;

export const STUDIO_HUB_URL = 'https://itailiors.github.io/portfolio-hub/';

function renderCard(eyebrow: string, target: { name: string; emoji: string; liveUrl: string; tagline: string }, promptLine: string): string {
  return `
<aside class="practice-card" aria-label="${eyebrow}">
  <div class="practice-card__meta">
    <span class="practice-card__eyebrow">${eyebrow}</span>
    <h2 class="practice-card__title">${target.emoji} ${target.name}</h2>
    <p class="practice-card__desc">${promptLine} <span>${target.tagline}</span></p>
  </div>
  <a class="btn btn--subtle practice-card__cta" href="${target.liveUrl}" target="_blank" rel="noopener">
    Open ${target.name} <span aria-hidden="true">↗</span>
  </a>
</aside>`.trim();
}

export function renderPracticeCardHtml(game: ReharmGameInfo, promptLine: string): string {
  // Reharm Daily is the sheet that lists all the games, not one game.
  const isSheet = game === REHARM_GAMES['reharm-daily'];
  return renderCard(isSheet ? 'Practice with daily puzzles' : 'Practice this in a daily game', game, promptLine);
}

export function renderReharmLabCardHtml(promptLine: string): string {
  return renderCard('Practice this in Reharm Lab', REHARM_LAB, promptLine);
}
