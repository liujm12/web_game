type GuideLinkTarget = {
  slug: string;
  title: string;
};

const guideLinkLabels: Record<string, string> = {
  "how-to-play-patrol-escape": "Learn the traffic puzzle rules",
  "patrol-escape-beginner-strategy": "Patrol Escape beginner strategy",
  "expert-traffic-puzzle-guide": "Expert traffic puzzle guide",
  "2048-corner-strategy": "2048 corner strategy",
  "recover-a-crowded-2048-board": "Recover a crowded 2048 board",
  "snake-build-space-before-length": "Build space before growing in Snake",
  "breakout-paddle-control": "Control the Breakout paddle",
  "number-rush-clean-rounds": "Play Number Rush without mistakes",
  "memory-mosaic-and-pattern-pulse-training": "Train memory and pattern recall",
  "minesweeper-opening-and-pattern-guide": "Read Minesweeper opening patterns",
  "sudoku-scanning-and-notes-guide": "Solve Sudoku with scanning and notes",
  "block-drop-stacking-and-line-clear-guide": "Stack cleaner boards in Block Drop",
  "checkers-center-control-and-king-endgames": "Control the board in Checkers",
  "merge-shot-2048-lane-and-combo-guide": "Chain lane combos in Merge Shot 2048",
  "color-sort-tube-planning-guide": "Plan buffer tubes in Color Sort",
  "word-hunt-and-hangman-pattern-guide": "Spot patterns in Word Hunt and Hangman",
  "signal-relay-laser-mirror-basics": "Master Signal Relay mirror angles",
  "signal-relay-splitters-and-dual-beams": "Route splitters and dual beams in Signal Relay",
  "rail-switch-junction-planning-guide": "Plan clean switch junctions in Rail Switch",
  "rail-switch-multi-train-crossings-guide": "Route multi-train diamond crossings in Rail Switch",
  "orbit-chain-long-link-strategy": "Build 6-node Nova chains in Orbit Chain",
  "orbit-chain-daily-score-mastery": "Master move economy and Daily Orbit scores",
};

export function getGuideLinkLabel(guide: GuideLinkTarget) {
  return guideLinkLabels[guide.slug] ?? guide.title;
}

