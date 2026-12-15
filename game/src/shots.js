// Twin Postcards — screenshot presets (?shot=cover|greenhouse|bakery|win).
// Each preset drops the game into a real mid-hunt state: some differences
// already ringed on both postcards, several still hiding, and the REMAIN
// counter telling the story at a glance. These are the exact states the
// submitted screenshots were rendered from in a browser.

export const SHOTS = {
  // Cover: harbor, 3 found and ringed, 4 still hiding, hint ring on the apples.
  cover: { level: 0, found: [0, 3, 5], timeLeft: 128, score: 1450, streak: 3, hints: 2, hintAt: 6 },
  // Greenhouse: 4 of 9 found, the clock and the cat still to catch.
  greenhouse: { level: 1, found: [0, 3, 4, 7], timeLeft: 141, score: 3260, streak: 4, hints: 3, hintAt: -1 },
  // Bakery at dusk: 6 of 11 found on the hardest postcard.
  bakery: { level: 2, found: [0, 2, 3, 5, 8, 10], timeLeft: 156, score: 5890, streak: 6, hints: 1, hintAt: -1 },
  // Every difference ringed, the completion card up.
  win: { level: 2, found: 'all', timeLeft: 74, score: 8420, streak: 11, hints: 1, hintAt: -1, overlay: true },
};

export function shotFromUrl() {
  const name = new URLSearchParams(location.search).get('shot');
  return name && SHOTS[name] ? { name, ...SHOTS[name] } : null;
}
