// Inline symbols keep the same silhouette even on phones without a symbol font.
const paths: Record<string, string> = {
  Ⅱ: "M8 5v14M16 5v14",
  "◫": "M2 5h20v14H2zM12 5v14",
  "◩": "M2 19l4-14h12l4 14zM2 19L18 5",
  "◎": "M12 2a10 10 0 1 0 .001 0M12 8a4 4 0 1 0 .001 0",
  "↻": "M21 11a9 9 0 1 0-2 7M21 4v7h-7",
  "↺": "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  "⛶": "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
  "◆": "M3 9l4-5h10l4 5-9 11zM3 9h18M8 9l4 11 4-11-4-5z",
  "↗": "M5 19L19 5M6 5h13v13",
  "→": "M3 12h18M14 5l7 7-7 7",
  "▶": "M5 3l15 9-15 9z",
  "▷": "M5 3l15 9-15 9z",
  "◉": "M12 2a10 10 0 1 0 .001 0M12 10a2 2 0 1 0 .001 0",
  "╱": "M3 20L20 3M5 21L20 4M16 7l1 1",
  "○": "M12 2a10 10 0 1 0 .001 0",
  "★": "M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z",
  "✧": "M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2z",
  "∞": "M12 12C0-4 0 28 12 12S24 28 12 12",
  "‹": "M15 5l-7 7 7 7",
  "›": "M9 5l7 7-7 7",
};
export function icons(s: string) {
  return s.replace(
    /[Ⅱ◫◩◎↻↺⛶◆↗→▶▷◉╱○★✧∞‹›]/g,
    (m) =>
      '<svg width="1.12em" height="1.12em" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      paths[m] +
      '"/></svg>',
  );
}
