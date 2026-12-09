import { getGameScreenshots } from "@/data/game-screenshots";

export type GameGuide = {
  slug: string;
  title: string;
  eyebrow: string;
  summary: string;
  readTime: string;
  updatedAt: string;
  verifiedAt: string;
  verificationNote: string;
  relatedGameSlugs: string[];
  relatedGuideSlugs?: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    tips?: string[];
  }[];
  images?: { src: string; alt: string; caption: string; width: number; height: number }[];
  relatedHub?: { href: string; label: string };
  caseStudies?: {
    levelId: number;
    difficulty: "Easy" | "Medium" | "Expert" | "Master";
    initialLayout: string;
    blockerRelationship: string;
    commonMistake: string;
    analysis: string;
    complexitySource?: string;
    solution: { vehicleId: string; delta: number; instruction: string }[];
  }[];
};

const GUIDE_REVIEW_DATE = "November 12, 2026";
const NEW_GUIDE_REVIEW_DATE = "November 28, 2026";

const guideVerificationNotes = {
  "how-to-play-patrol-escape":
    "Checked against the current six-by-six Patrol Escape build, its direction-locked vehicle rules, right-edge police exit, touch drag, mouse and arrow-key controls, Undo, Restart, Hint, level picker, move totals, and the published 120-level data set.",
  "patrol-escape-beginner-strategy":
    "Checked levels 18, 31, and 94 against the published Patrol Escape level records. Each listed vehicle move was replayed through the game movement engine, reaches the exit, and matches that level's stored par total.",
  "expert-traffic-puzzle-guide":
    "Checked Master levels 101, 102, and 119 against the current level data and movement engine. Each route solves its untouched starting board at par, and every selected level has a verified route of at least twenty grid steps.",
  "2048-corner-strategy":
    "Checked the four named 2048 board presets in the current four-by-four game. The corner anchor, broken order, one-move recovery, and open-space positions reproduce the tile values and movement choices described in this guide.",
  "recover-a-crowded-2048-board":
    "Checked three crowded but playable 2048 presets plus the full no-moves board in the current game. The stated merge options, empty-cell counts, order-repair move, and terminal checkerboard state match the implemented slide rules.",
  "snake-build-space-before-length":
    "Checked the current twelve-by-twelve Snake board, three-cell start, ten-point fruit scoring, direction controls, speed choices, fruit growth, wall collision, self collision, restart flow, and desktop and mobile control layouts.",
  "breakout-paddle-control":
    "Checked the current Breakout build with keyboard and on-page paddle controls. Paddle contact position changes horizontal ball velocity, missed balls reduce lives, cleared bricks increase score, and the round exposes distinct win and game-over states.",
  "number-rush-clean-rounds":
    "Checked the current shuffled one-to-nine board, ordered tap rule, elapsed-time counter, mistake counter, round-clear state, score calculation, replay action, and the desktop and mobile layouts used by the clean-round advice.",
  "memory-mosaic-and-pattern-pulse-training":
    "Checked Memory Mosaic's twelve cards and six matched pairs, including mismatch recovery and move counting, alongside Pattern Pulse's four fixed pads, growing seeded sequence, wrong-pad ending, best-round counter, and restart flow.",
  "minesweeper-opening-and-pattern-guide":
    "Checked the current Minesweeper build across Easy (8x8, 10 mines), Normal (9x9, 12 mines), and Hard (10x10, 18 mines), including safe first reveal and neighbors, flood-fill zeros, flag-cap protection, right-click or flag-mode toggling, and timer tracking.",
  "sudoku-scanning-and-notes-guide":
    "Checked the current 9x9 Sudoku Sprint build across Easy, Normal, and Hard difficulties, including unique-solution generation, real-time orange conflict highlights, pencil notes toggle (N), keyboard navigation, Undo (Ctrl/Cmd+Z), and persistent hint counting.",
  "block-drop-stacking-and-line-clear-guide":
    "Checked the current 10x20 Block Drop build, its seven-bag piece randomizer, ghost landing outline, Next piece preview, clockwise rotation, soft and hard drops, line-clear scoring multipliers (100/300/500/800 times level), ten-line level progression, and pause flow.",
  "checkers-center-control-and-king-endgames":
    "Checked the current 8x8 American-rules Checkers Lite build against both Computer (Easy, Normal, Hard) and Local 2-player modes, including Orange moving first, mandatory captures and multi-jump chains, turn-ending king promotion, and threefold or forty-move draw rules.",
  "merge-shot-2048-lane-and-combo-guide":
    "Checked the current 5-column by 7-row Merge Shot 2048 build, its repeating tile queue preview, lane aiming with Arrow/A/D and on-screen controls, adjacent orthogonal merge chains, single post-merge column compaction, 2048 win check, and top-row danger line.",
  "color-sort-tube-planning-guide":
    "Checked the current Color Sort build across numbered four-layer tubes, two-buffer empty tubes at level start, matching-top-color pour rules, verified reverse-move level generation, and Undo and Reset recovery controls.",
  "word-hunt-and-hangman-pattern-guide":
    "Checked the current 8x8 eight-direction Word Hunt build (six hidden themed words, start-to-end letter selection, three-hint 100-point tradeoff) alongside Hangman's themed clues, A-Z keyboard and tap controls, and Easy (8), Normal (6), and Hard (5) miss limits.",
  "signal-relay-laser-mirror-basics":
    "Checked the current 60-level Signal Relay build across 6x6 and 7x7 boards, verifying binary mirror reflections (/ and \\), wall absorption, minimum-click solver par ratings, Undo/Restart/Hint controls, and keyboard arrow-plus-Space rotation.",
  "signal-relay-splitters-and-dual-beams":
    "Checked Signal Relay Chapters 2 through 4 (Levels 16-60) and the Daily Circuit mode, verifying diamond prism splitter dual-ray branching, bolted fixed mirrors, cyan and amber emitters, color-selective filters, and loop-safe beam tracing.",
  "rail-switch-junction-planning-guide":
    "Checked the current 40-level Rail Switch build across 6x6 and 7x7 switchyards, verifying interactive turnout flips, live color-coded route previews, minimum-flip solver par targets, Undo/Restart/Reset trains recovery, and keyboard dispatch controls.",
  "rail-switch-multi-train-crossings-guide":
    "Checked Rail Switch Chapters 2 through 4 (Levels 11-40) and the Daily Yard mode, verifying simultaneous multi-train simulation, diamond crossing straight-through rules, staggered T+N depot delays, collision detection, and 2x speed playback.",
  "orbit-chain-long-link-strategy":
    "Checked the current 6x6 Orbit Chain build, verifying 8-direction swipe and click-to-chain controls, 2-3 (x2), 4-5 Surge (x4, +1 move), and 6+ Nova (x8, +2 moves, shockwave) evolution tiers, backtrack undoing, and terminal-cell placement.",
  "orbit-chain-daily-score-mastery":
    "Checked Orbit Chain's 20-move energy bar (25-move cap), combo multiplier scaling (1x to 5x), adaptive spawn pools at 32/128/512 peak orbs, automatic deadlock shuffle protection, Hint solver, and deterministic UTC Daily Orbit runs.",
} as const;

function verifiedGuide(
  slug: keyof typeof guideVerificationNotes,
  updatedAt = GUIDE_REVIEW_DATE,
  verifiedAt = updatedAt,
) {
  return {
    updatedAt,
    verifiedAt,
    verificationNote: guideVerificationNotes[slug],
  };
}

export const guides: GameGuide[] = [
  {
    slug: "how-to-play-patrol-escape",
    title: "How to Play Patrol Escape",
    eyebrow: "Traffic puzzle field guide",
    summary: "Learn the grid rules, read the blocked exit, and use undo, hints, and move targets to clear all 120 original Patrol Escape boards.",
    readTime: "8 min read",
    ...verifiedGuide("how-to-play-patrol-escape"),
    relatedGameSlugs: ["patrol-escape"],
    relatedGuideSlugs: ["patrol-escape-beginner-strategy"],
    relatedHub: { href: "/traffic-puzzle-games", label: "Traffic Puzzle Games" },
    images: getGameScreenshots("patrol-escape").map(({ src, alt, caption, width, height }) => ({
      src,
      alt,
      caption,
      width,
      height,
    })),
    sections: [
      { heading: "1. Read the goal and the exit", paragraphs: ["Patrol Escape is played on a six-by-six grid. Your goal is to move the marked police cruiser through the opening on the right edge. The police car starts in the third row, so the route out is horizontal; there is no alternate exit or diagonal movement.", "Before touching a vehicle, trace the police car's row to the right border. Any occupied cell in that corridor is a blocker. Vehicles elsewhere matter only when they prevent you from moving a blocker into free space."], tips: ["Scan the escape row first.", "Mark which blockers need to move, then identify where each blocker can go."] },
      { heading: "2. Follow each vehicle's orientation", paragraphs: ["A horizontal car or truck moves left and right only. A vertical vehicle moves up and down only. Vehicles cannot turn, jump over another vehicle, or overlap; a move is legal only when every newly occupied grid cell is empty and still inside the board.", "A single drag may slide a vehicle several cells, but it counts as that many grid steps in the move total. The solver and hint system reason one cell at a time, so longer drags are convenient without hiding the underlying route."], tips: ["For horizontal traffic, drag sideways; for vertical traffic, drag up or down.", "On desktop, select a vehicle and use arrow keys in its allowed axis."] },
      { heading: "3. Work backward from the blockers", paragraphs: ["The common traffic-puzzle knot is a blocker that cannot move until a crossing vehicle shifts, while that crossing vehicle is trapped by a second row. Do not move every vehicle that looks movable. Find an empty destination long enough for the immediate blocker, then ask which crossing vehicle must move to create that space.", "On level 9, the blue vertical car crosses the police row. It must move along its column before the cruiser can pass; the red truck lower on the board is not in the exit lane and need not move just to clear the route. Solve the direct blocker before spending moves elsewhere."], tips: ["Create a parking space before trying to relocate a long vehicle.", "Move blockers only far enough to clear the escape row unless their new position unlocks another lane."] },
      { heading: "4. Use the controls as recovery tools", paragraphs: ["Undo restores the previous move, which is useful when a vehicle was dragged farther than intended. Restart resets the current layout without changing your selected level. Hint highlights a solver-found next move when a route exists from the current position.", "Choose level opens the level picker, grouped in ranges so you can revisit boards. Completed boards keep a local best move total. The three-star rating compares your grid-step count with that level's par: at or below par earns three stars, up to three steps above par earns two, and a larger count still earns one."], tips: ["Try a move before asking for a hint; compare the hint with your own blocker plan.", "Undo one step at a time to learn which move opened a route.", "Use Restart when the board is tangled beyond a useful recovery, not just after one mistake."] },
      { heading: "5. What changes across difficulty", paragraphs: ["The opening levels introduce short vehicles and a small number of blockers. Medium and Hard boards add crossing dependencies: a vehicle may need to move temporarily away from the exit so another can pass. Expert layouts make the free space itself scarce.", "The final twenty Master boards are intentionally dense. Each starts with at least eight blocking vehicles and has a solver-verified shortest route of at least twenty grid steps. Their challenge comes from sequencing moves and making temporary parking room, not from reflex speed." ] },
      { heading: "6. Three practical board reads", paragraphs: ["Example A — horizontal move on level 1: select the green two-cell car in the lower-left area and press Right once. It shifts one cell into open space without changing rows.", "Example B — vertical move on level 1: select the blue car crossing the police lane and press Up once. It shifts one grid cell in its column, exposing the police row. On desktop, select a vehicle with the mouse and use the matching arrow key; mouse dragging also works. On a phone, drag the vehicle along its permitted axis.", "Example C — clear level 1: after those two setup moves, select the police cruiser and press Right four times. The run finishes in six grid steps total and earns two stars against par five. The cleared-exit screenshot shows the real result; level 9's blocked-exit screenshot shows a denser version of the same rule."], tips: ["Each drag must respect the vehicle axis and board edge.", "Count grid cells, not pointer gestures, when tracking your best route."] },
      { heading: "How the 120 boards are checked", paragraphs: ["Patrol Escape uses layouts authored for TurboArcade rather than a random board shuffle. The included solver searches legal one-cell moves, rejects blocked or out-of-bounds moves, and confirms that each published layout can reach the exit. The final Master set is additionally checked for its stated minimum route length and blocker count.", "This verification catches impossible arrangements; it does not claim that every level has only one solution. The par value is a target for efficient play, while the best-move counter records your own result locally on your device."] },
    ],
  },
  {
    slug: "patrol-escape-beginner-strategy",
    title: "Patrol Escape Beginner Strategy",
    eyebrow: "Traffic puzzle decision guide",
    summary: "Learn a repeatable blocker-chain method, then apply it to real Easy, Medium, and Expert Patrol Escape boards with solver-verified routes.",
    readTime: "10 min read",
    ...verifiedGuide("patrol-escape-beginner-strategy"),
    relatedGameSlugs: ["patrol-escape"],
    relatedGuideSlugs: ["expert-traffic-puzzle-guide"],
    relatedHub: { href: "/traffic-puzzle-games", label: "Traffic Puzzle Games" },
    sections: [
      {
        heading: "Start with the exit row, not the busiest area",
        paragraphs: [
          "Begin every board by tracing row three from the police cruiser to the cyan exit. A vehicle matters immediately only if it occupies one of those cells. This gives you a short list of direct blockers before the crowded parts of the board can distract you.",
          "Name the first occupied exit cell, then keep scanning right. Some boards have two direct blockers. The police car may also be able to advance partway before the lane is fully open; that can be efficient, but only when the new position does not remove parking space needed by another vehicle.",
        ],
        tips: ["Read the police row from left to right.", "Separate direct blockers from vehicles that merely look close to the exit."],
      },
      {
        heading: "Build the blocker chain one layer deeper",
        paragraphs: [
          "After finding a direct blocker, inspect the cells it must enter to leave the exit row. If any of those cells are occupied, the occupying vehicle is a second-layer blocker. Continue only until you find a vehicle with enough empty space to move; that is usually where the useful sequence begins.",
          "A vertical two-cell van crossing the exit row may need one or two clear cells above or below it. A three-cell truck often needs a full cell at the far end before it can shift even once. Count those destination cells exactly instead of assuming that a vehicle can move because one nearby square is empty.",
        ],
        tips: ["Direct blocker → required destination → second-layer blocker.", "Check the far end of a long truck, not only the cell beside its center."],
      },
      {
        heading: "Move only vehicles that belong to the chain",
        paragraphs: [
          "A legal move is not automatically a useful move. Sliding every available car creates more board states to remember and often consumes the space your blocker needs later. Before moving a vehicle, finish this sentence: moving it creates space for which blocker? If the answer is none, leave it alone.",
          "This rule is the fastest way to reduce invalid steps. Use the par target as feedback: if your route is several steps above par, look for a car you moved away and then restored without opening a required cell. Those round trips are usually the waste.",
        ],
        tips: ["Do not move decorative traffic outside the dependency chain.", "Prefer the smallest displacement that clears the required cell.", "Avoid moving a car out and back unless the temporary space is used."],
      },
      {
        heading: "Use Undo for one wrong assumption; restart after the plan collapses",
        paragraphs: [
          "Use Undo when the last move was based on a specific wrong assumption: you dragged one cell too far, chose the wrong direction, or occupied the parking cell needed by the next blocker. Undo preserves the useful part of your route and lets you test the corrected branch immediately.",
          "Restart when you can no longer explain the current blocker chain, when several unrelated vehicles have moved, or when recovering would require multiple reverse moves. A restart is not a penalty; it returns the original layout so you can reread the exit row and compare a cleaner plan against your previous attempt.",
        ],
        tips: ["Undo one local mistake.", "Restart after several speculative moves or when the original dependencies are no longer visible."],
      },
    ],
    caseStudies: [
      {
        levelId: 18,
        difficulty: "Easy",
        initialLayout: "The police cruiser begins on row three with the Rose right van occupying the exit lane at column five. The Amber roof car sits above the van's second destination cell.",
        blockerRelationship: "Rose right van is the direct blocker. Amber roof car is the second-layer blocker because the van must move up two cells, and the roof car occupies the upper cell needed for that second shift.",
        commonMistake: "Moving the Blue left van or Green floor car changes nothing in the exit chain. Moving the police car left is legal, but it adds a step that must be paid back later.",
        analysis: "Move the Rose van up once to expose the exact conflict. Shift the Amber roof car left one cell, then move the Rose van up again. The exit row is now clear and the cruiser needs only two rightward cells.",
        solution: [
          { vehicleId: "gate-right", delta: -1, instruction: "Move Rose right van up 1." },
          { vehicleId: "roof-car", delta: -1, instruction: "Move Amber roof car left 1." },
          { vehicleId: "gate-right", delta: -1, instruction: "Move Rose right van up 1 again." },
          { vehicleId: "police", delta: 2, instruction: "Move the police cruiser right 2 and exit." },
        ],
      },
      {
        levelId: 31,
        difficulty: "Medium",
        initialLayout: "The Blue gate truck stands vertically in column three across the police row. The Violet lower car occupies three cells on the bottom row, including the truck's required destination cell.",
        blockerRelationship: "Blue gate truck is the direct blocker. Violet lower car is the second-layer blocker at bottom-row column three. The Amber gate van is movable but unrelated to the shortest exit route.",
        commonMistake: "Moving the Violet car left keeps column three occupied. Moving the Blue truck up one cell also keeps part of the three-cell truck in the exit row, so neither move solves the dependency.",
        analysis: "The Blue truck needs one empty cell below it. Slide the Violet lower car two cells right to free bottom-row column three. The Blue truck can then move down one cell, completely clearing the police row.",
        solution: [
          { vehicleId: "lower-car", delta: 2, instruction: "Move Violet lower car right 2." },
          { vehicleId: "gate-a", delta: 1, instruction: "Move Blue gate truck down 1." },
          { vehicleId: "police", delta: 4, instruction: "Move the police cruiser right 4 and exit." },
        ],
      },
      {
        levelId: 94,
        difficulty: "Expert",
        initialLayout: "Two three-cell trucks cross the exit row: Blue at column three and Amber at column six. Green and Violet vehicles occupy the lower parking cells both trucks eventually need.",
        blockerRelationship: "Blue and Amber are direct blockers. Green blocks Blue's route to the bottom, while Violet blocks its final destination. After Blue clears, Green must return one cell left so Amber can descend through column six.",
        commonMistake: "The Rose van near the center is movable but never appears in the shortest route. Another common error is pushing Green right and forgetting that its far end then blocks Amber's downward path.",
        analysis: "This board needs staged parking. First create the bottom lane for Blue, clear Blue from the police row, and advance the cruiser only to column four. Then restore Blue upward, return Green one cell left, lower Amber into the freed column, and make the final police move.",
        solution: [
          { vehicleId: "gate-a", delta: 1, instruction: "Move Blue gate truck down 1." },
          { vehicleId: "gate-c", delta: 1, instruction: "Move Amber gate truck down 1." },
          { vehicleId: "floor-car", delta: 3, instruction: "Move Green floor truck right 3." },
          { vehicleId: "gate-a", delta: 1, instruction: "Move Blue gate truck down 1." },
          { vehicleId: "lower-car", delta: 1, instruction: "Move Violet lower car right 1." },
          { vehicleId: "gate-a", delta: 1, instruction: "Move Blue gate truck down 1 and clear the police row." },
          { vehicleId: "police", delta: 3, instruction: "Move the police cruiser right 3, stopping before Amber." },
          { vehicleId: "gate-a", delta: -2, instruction: "Move Blue gate truck up 2 to reopen lower parking space." },
          { vehicleId: "floor-car", delta: -1, instruction: "Move Green floor truck left 1." },
          { vehicleId: "gate-c", delta: 2, instruction: "Move Amber gate truck down 2 and clear the exit cell." },
          { vehicleId: "police", delta: 1, instruction: "Move the police cruiser right 1 and exit." },
        ],
      },
    ],
  },
  {
    slug: "expert-traffic-puzzle-guide",
    title: "Expert Traffic Puzzle Guide",
    eyebrow: "Master-level traffic analysis",
    summary: "Analyze 20-plus-step Patrol Escape boards through buffer management, reverse planning, temporary retreats, and three complete Master routes.",
    readTime: "14 min read",
    ...verifiedGuide("expert-traffic-puzzle-guide"),
    relatedGameSlugs: ["patrol-escape"],
    relatedGuideSlugs: ["how-to-play-patrol-escape"],
    relatedHub: { href: "/traffic-puzzle-games", label: "Traffic Puzzle Games" },
    sections: [
      {
        heading: "A 20-step board is a space-management problem",
        paragraphs: [
          "On a Master board, the police cruiser may be only four cells from the exit, yet the shortest route can exceed twenty grid steps. The extra work comes from relocating the empty cells. A blocker cannot leave the police row until another vehicle vacates its destination, and that vehicle often needs a third vehicle to create a temporary parking lane.",
          "Count useful empty cells as resources. A two-cell gap may let a car move but still be too short for a three-cell truck to pass. The important question is not how many vehicles can move now; it is where the next required empty cell must appear and which current vehicle controls it.",
        ],
        tips: ["Track empty cells as carefully as vehicles.", "Measure the full length of every destination lane before committing a truck."],
      },
      {
        heading: "Reverse-analyze the exit into a dependency graph",
        paragraphs: [
          "Start at the right-side exit and work backward through the police row. For each direct blocker, write down the row or column it must enter. Then inspect the vehicle occupying that destination and repeat. This produces a dependency graph rather than a loose list of movable traffic.",
          "When two direct blockers need the same lower buffer, order matters. Clearing the first blocker can consume the exact cells required by the second. A strong plan therefore includes both the opening sequence and the restoration sequence: which temporary move must be reversed before the next blocker can pass.",
        ],
        tips: ["Mark every direct blocker before moving any of them.", "For shared buffers, plan who enters first and who must leave before the next descent."],
      },
      {
        heading: "Preserve a buffer instead of filling every opening",
        paragraphs: [
          "Master layouts are designed around scarce staging space. An empty row segment is a buffer: a place where a long vehicle can wait while another crosses behind it. Filling that segment with an unrelated car may be legal and visually tidy, but it can force several corrective moves later.",
          "Reserve at least one working buffer until all direct blockers have a route out of the police row. If the board has only one three-cell opening, treat it as shared infrastructure. Do not park there permanently until you know no remaining truck needs it.",
        ],
        tips: ["Keep one long-vehicle buffer available.", "A filled gap is not progress unless it completes a dependency."],
      },
      {
        heading: "The correct first move may point away from the exit",
        paragraphs: [
          "A vehicle sometimes moves in the apparently wrong direction because its current position divides the board into two unusable pockets. Moving it away can join those pockets into one buffer long enough for a truck. The vehicle may later return after the blocker has crossed.",
          "Judge a retreat by the cell it releases, not by its direction. In the Master examples below, the police cruiser itself moves left, direct blockers first move deeper into congestion, and floor trucks travel right before returning left. These are productive detours because another named vehicle immediately uses the released space.",
        ],
        tips: ["A backward move is useful when it creates a specifically required cell.", "Name the beneficiary before making a temporary retreat."],
      },
      {
        heading: "Separate a productive detour from wasted steps",
        paragraphs: [
          "A productive detour changes the dependency graph: it opens a destination, joins two empty regions, or lets a direct blocker leave the police row. A wasted move merely changes appearance. If no later vehicle uses the vacated cell before the car returns, the round trip probably added avoidable steps.",
          "Audit a long attempt in pairs. Whenever a vehicle moves out and later comes back, identify what passed through during that interval. If nothing did, remove the pair from your plan. If a blocker crossed or a buffer changed ownership, keep it. This is more reliable than copying the Hint button because it explains why the sequence works and transfers to a different board.",
        ],
        tips: ["For every out-and-back pair, identify the vehicle that used the temporary space.", "Use Undo for a detour with no beneficiary; restart when several such detours have accumulated."],
      },
    ],
    caseStudies: [
      {
        levelId: 101,
        difficulty: "Master",
        initialLayout: "Terminal Lock begins with three direct blockers in the police row: Rose center truck at column four, Amber north van at column five, and Green east truck at column six. The lower half is packed by Green roof, Violet gate, and Amber middle vehicles.",
        blockerRelationship: "The Rose, Amber, and Green vertical vehicles all need lower or upper buffer cells. Blue floor truck blocks Rose's upper route, Green roof car blocks the eastern descent, and Violet gate van occupies the central staging column. The police cruiser must briefly move left so Violet can rise through column three.",
        commonMistake: "Trying to push each direct blocker down immediately consumes the lower buffer before the next truck can use it. Moving the Slate west car is also tempting, but it never appears in the par route and does not release an exit dependency.",
        analysis: "First build the west-side buffer by moving Blue tower and Amber middle. Retreat the police cruiser one cell to release Violet's column, then rearrange Blue floor, Rose, Green roof, Amber north, and Green east in a controlled rotation. The final restoration of Blue tower and Amber middle reopens the route for Rose to descend and the cruiser to leave.",
        complexitySource: "The 27 steps come from three direct blockers sharing two staging zones, plus five necessary restoration steps. Rose and Violet must change vertical positions more than once, and Green roof travels three cells to transfer the eastern buffer.",
        solution: [
          { vehicleId: "a-v1", delta: 1, instruction: "Move Blue tower truck down 1." },
          { vehicleId: "a-h3", delta: 1, instruction: "Move Amber middle truck right 1." },
          { vehicleId: "a-v1", delta: 1, instruction: "Move Blue tower truck down 1 again." },
          { vehicleId: "police", delta: -1, instruction: "Move the police cruiser left 1 to release column three." },
          { vehicleId: "a-v4", delta: -1, instruction: "Move Violet gate van up 1." },
          { vehicleId: "a-v5", delta: 1, instruction: "Move Green east truck down 1." },
          { vehicleId: "a-h4", delta: -1, instruction: "Move Blue floor truck left 1." },
          { vehicleId: "a-v3", delta: -1, instruction: "Move Rose center truck up 1." },
          { vehicleId: "a-h1", delta: -2, instruction: "Move Green roof car left 2." },
          { vehicleId: "a-v2", delta: 1, instruction: "Move Amber north van down 1." },
          { vehicleId: "a-h1", delta: -1, instruction: "Move Green roof car left 1 again." },
          { vehicleId: "a-v3", delta: 1, instruction: "Move Rose center truck down 1." },
          { vehicleId: "a-v5", delta: 2, instruction: "Move Green east truck down 2." },
          { vehicleId: "a-h4", delta: 3, instruction: "Move Blue floor truck right 3." },
          { vehicleId: "a-v4", delta: -2, instruction: "Move Violet gate van up 2." },
          { vehicleId: "police", delta: 1, instruction: "Return the police cruiser right 1." },
          { vehicleId: "a-v1", delta: -1, instruction: "Move Blue tower truck up 1." },
          { vehicleId: "a-h3", delta: -1, instruction: "Move Amber middle truck left 1." },
          { vehicleId: "a-v3", delta: 1, instruction: "Move Rose center truck down 1 and clear the row." },
          { vehicleId: "police", delta: 3, instruction: "Move the police cruiser right 3 and exit." },
        ],
      },
      {
        levelId: 102,
        difficulty: "Master",
        initialLayout: "Midnight Grid places Green east truck and Blue tower truck side by side in columns five and six across the exit row. Slate west and Amber middle vehicles seal much of the lower-right buffer.",
        blockerRelationship: "Blue can descend one cell, but its second destination is held by Amber middle. Green cannot descend until both Slate and Amber middle shift. On the left, Rose center and Amber north control the only space that allows the police cruiser and Violet gate van to reposition.",
        commonMistake: "Driving the police cruiser right attacks the visible exit but leaves both direct blockers untouched. Dropping Blue repeatedly also fails because Amber middle still owns bottom-row column six. Every useful early move must enlarge a buffer, not merely approach the exit.",
        analysis: "Open the left half first: lower Amber north, slide Green roof right, then move Rose down after the police cruiser retreats. Use that space to lift Violet and shift the lower cars. Only then can Amber middle move left far enough for Blue and Green to descend in sequence. The police cruiser exits only after both columns are cleared.",
        complexitySource: "The 32-step par includes two police retreat steps, four Amber-north steps, four Violet steps, and repeated transfers of the lower buffer between Green roof, Slate west, and Amber middle. The direct blockers account for only five of the thirty-two cells moved.",
        solution: [
          { vehicleId: "a-v1", delta: 1, instruction: "Move Blue tower truck down 1." },
          { vehicleId: "a-v2", delta: 1, instruction: "Move Amber north van down 1." },
          { vehicleId: "a-h1", delta: 2, instruction: "Move Green roof car right 2." },
          { vehicleId: "a-v2", delta: 2, instruction: "Move Amber north van down 2." },
          { vehicleId: "police", delta: -1, instruction: "Move the police cruiser left 1." },
          { vehicleId: "a-v3", delta: 3, instruction: "Move Rose center truck down 3." },
          { vehicleId: "police", delta: -1, instruction: "Move the police cruiser left 1 again." },
          { vehicleId: "a-h4", delta: -1, instruction: "Move Blue floor truck left 1." },
          { vehicleId: "a-v5", delta: -1, instruction: "Move Green east truck up 1 temporarily." },
          { vehicleId: "a-h1", delta: 1, instruction: "Move Green roof car right 1." },
          { vehicleId: "a-v4", delta: -3, instruction: "Move Violet gate van up 3." },
          { vehicleId: "a-h1", delta: -1, instruction: "Move Green roof car left 1." },
          { vehicleId: "a-h2", delta: -1, instruction: "Move Slate west car left 1." },
          { vehicleId: "a-h3", delta: -1, instruction: "Move Amber middle truck left 1." },
          { vehicleId: "a-v1", delta: 1, instruction: "Move Blue tower truck down 1." },
          { vehicleId: "a-h3", delta: -1, instruction: "Move Amber middle truck left 1 again." },
          { vehicleId: "a-v5", delta: 3, instruction: "Move Green east truck down 3 and clear column five." },
          { vehicleId: "a-h4", delta: 2, instruction: "Move Blue floor truck right 2." },
          { vehicleId: "a-v4", delta: -1, instruction: "Move Violet gate van up 1." },
          { vehicleId: "police", delta: 4, instruction: "Move the police cruiser right 4 and exit." },
        ],
      },
      {
        levelId: 119,
        difficulty: "Master",
        initialLayout: "Final Roadblock starts with Blue tower, Rose center, and Green east trucks occupying columns four, five, and six of the exit row. Blue floor truck spans the central buffer directly below them.",
        blockerRelationship: "The three direct blockers cannot descend together because Blue floor truck controls row four. Amber north and Violet gate control the floor truck's leftward parking space, while Slate west blocks Rose's final cell at the bottom of column five.",
        commonMistake: "Moving Rose down first stops at the occupied bottom cell. Moving Green east down uses the same central region Blue floor must cross. The board is solved by reserving row four as a shared corridor, not by clearing the blockers in visual order.",
        analysis: "Advance the police cruiser one cell, then create upper buffers by shifting Green roof, Amber middle, Blue tower, and Green east away from their eventual directions. Move Blue floor right while Amber north rises, clear the bottom with Slate and Violet, then walk Blue floor back left as Green, Rose, and Blue descend one after another.",
        complexitySource: "The 32-step route contains six cells of deliberate wrong-way movement and six cells of Blue-floor shuttling. Those twelve steps are not waste: they transfer the same row-four buffer among three direct blockers before the final three-cell police exit.",
        solution: [
          { vehicleId: "police", delta: 1, instruction: "Move the police cruiser right 1." },
          { vehicleId: "a-h1", delta: 1, instruction: "Move Green roof car right 1." },
          { vehicleId: "a-h3", delta: -1, instruction: "Move Amber middle truck left 1." },
          { vehicleId: "a-v1", delta: -1, instruction: "Move Blue tower truck up 1 temporarily." },
          { vehicleId: "a-v5", delta: -2, instruction: "Move Green east truck up 2 temporarily." },
          { vehicleId: "a-h4", delta: 1, instruction: "Move Blue floor truck right 1." },
          { vehicleId: "a-v2", delta: -3, instruction: "Move Amber north van up 3." },
          { vehicleId: "a-h4", delta: 2, instruction: "Move Blue floor truck right 2." },
          { vehicleId: "a-v4", delta: -1, instruction: "Move Violet gate van up 1." },
          { vehicleId: "a-h2", delta: -3, instruction: "Move Slate west car left 3." },
          { vehicleId: "a-v4", delta: 1, instruction: "Return Violet gate van down 1." },
          { vehicleId: "a-h4", delta: -1, instruction: "Move Blue floor truck left 1." },
          { vehicleId: "a-v5", delta: 3, instruction: "Move Green east truck down 3 and clear column six." },
          { vehicleId: "a-h4", delta: -1, instruction: "Move Blue floor truck left 1 again." },
          { vehicleId: "a-v3", delta: 3, instruction: "Move Rose center truck down 3 and clear column five." },
          { vehicleId: "a-h4", delta: -1, instruction: "Move Blue floor truck left 1 again." },
          { vehicleId: "a-v1", delta: 3, instruction: "Move Blue tower truck down 3 and clear column four." },
          { vehicleId: "police", delta: 3, instruction: "Move the police cruiser right 3 and exit." },
        ],
      },
    ],
  },
  {
    slug: "2048-corner-strategy",
    title: "2048 Corner Strategy",
    eyebrow: "Board control",
    summary:
      "Read four real TurboArcade boards to anchor the largest tile, diagnose a broken edge, recover the corner, and protect enough empty cells for the next spawn.",
    readTime: "8 min read",
    ...verifiedGuide("2048-corner-strategy"),
    relatedGameSlugs: ["2048", "merge-shot-2048"],
    relatedGuideSlugs: ["recover-a-crowded-2048-board"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    images: getGameScreenshots("2048")
      .filter(({ src }) => [
        "/images/gameplay/2048/desktop-corner-anchor.webp",
        "/images/gameplay/2048/desktop-broken-order.webp",
        "/images/gameplay/2048/desktop-corner-recovery.webp",
        "/images/gameplay/2048/desktop-open-space.webp",
      ].includes(src))
      .map(({ src, alt, caption, width, height }) => ({ src, alt, caption, width, height })),
    sections: [
      {
        heading: "Position 1: Lock the largest tile into one corner",
        paragraphs: [
          "In Position 1, the bottom row reads 256, 128, 64, 32 from left to right. The 256 tile is fixed in the bottom-left corner and every following value is half the one before it. That descending edge is useful because a future 32 can become 64, feed the existing 64, then continue toward the corner without crossing a larger tile.",
          "From this board, keep using Down to return loose tiles toward the bottom and Left to compress the anchor row. Right is an emergency move only when it immediately creates space that can be repaired on the next turn. Do not press Up while 256 is anchored at the bottom; Up lifts the entire chain away from its protected edge and gives the next random tile a chance to occupy the corner.",
        ],
        tips: [
          "Next move rule: prefer Down or Left when either changes the board.",
          "Decision check: make sure the bottom row still decreases away from 256 after the move.",
          "Do not chase the isolated 2 at the top if doing so requires Up.",
        ],
      },
      {
        heading: "Position 2: Recognize a broken corner chain",
        paragraphs: [
          "Position 2 has a 256 tile in the middle of the second row, 128 to its left, and another 64 below it. The numbers look valuable, but they no longer form one route toward a corner. The 256 cannot stay still while the smaller chain feeds it, and the bottom edge contains low tiles on both sides of an empty cell. This is the typical result of alternating Left and Right or using Up without a repair plan.",
          "Do not try to fix this board by making the first visible 4 merge. The priority is to rebuild one edge: use Down to collect the lower values, then choose a corner based on where the 256 settles. After that move, stop switching between opposite horizontal directions. The board is recoverable because two cells remain empty, but every move now needs to improve the ordering rather than only add points.",
        ],
        tips: [
          "Warning sign: the largest tile has smaller values on both horizontal sides.",
          "Recovery goal: move all large values toward one edge before building another 128.",
          "Do not alternate Left and Right just because both moves are legal.",
        ],
      },
      {
        heading: "Position 3: Return the largest tile before the corner fills",
        paragraphs: [
          "Position 3 shows a specific recovery window: 256 has moved one cell right, but the bottom-left corner is still empty and 128 and 64 remain beside it. Move Left now. That single move returns 256 to the corner and restores the 256–128–64 order before the game adds another tile. This is safer than making a small merge in the upper rows first.",
          "The order matters because every successful slide adds a random 2 or 4. If you choose Down or Right first, the exposed corner may be filled by that spawn, forcing several extra moves to remove a low tile from the anchor position. When the largest tile is only one move from home and the corner is open, repair it immediately; score can wait one turn.",
        ],
        tips: [
          "Concrete move: press Left before making any upper-row merge.",
          "Recovery succeeds because the corner cell is empty and the edge values are already ordered.",
          "Do not make a different valid move and assume the corner will remain open after the spawn.",
        ],
      },
      {
        heading: "Position 4: Protect empty cells before chasing points",
        paragraphs: [
          "Position 4 has a strong 512–256–128–64 bottom row and five empty cells in the upper half. Those empty cells are not unfinished work; they are the board's safety margin. They let new 2 and 4 tiles enter without separating the high-value chain and give the upper rows room to form pairs before feeding them downward.",
          "From this position, judge a move by the number and location of empty cells it leaves, not only by the score it gains. A small merge that reduces five open cells to one can make the next spawn decisive in the wrong way. Prefer Down when it keeps the high row fixed, then use Left after matching tiles are aligned. Do not fill the upper-left pocket merely to merge the visible 4 and 8 on the right; they are not equal, and compressing them early removes useful staging space.",
        ],
        tips: [
          "Keep at least two empty cells; four or five gives enough room to build a feeder chain.",
          "Prefer a move that creates two merges and two empty cells over one flashy merge that closes the board.",
          "Do not count a high score as a safe board if the next spawn has only one available cell.",
        ],
      },
    ],
  },
  {
    slug: "recover-a-crowded-2048-board",
    title: "Recover a Crowded 2048 Board",
    eyebrow: "2048 board recovery",
    summary:
      "Use four real TurboArcade boards to measure remaining mobility, delay the wrong merge, rebuild number order, and recognize a position that cannot be saved.",
    readTime: "9 min read",
    ...verifiedGuide("recover-a-crowded-2048-board"),
    relatedGameSlugs: ["2048"],
    relatedGuideSlugs: ["2048-corner-strategy"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    images: getGameScreenshots("2048")
      .filter(({ src }) => [
        "/images/gameplay/2048/desktop-crowded-mobility.webp",
        "/images/gameplay/2048/desktop-crowded-delay-merge.webp",
        "/images/gameplay/2048/desktop-crowded-order-repair.webp",
        "/images/gameplay/2048/desktop-no-moves-left.webp",
      ].includes(src))
      .map(({ src, alt, caption, width, height }) => ({ src, alt, caption, width, height })),
    sections: [
      {
        heading: "Position 1: Measure whether the board still has breathing room",
        paragraphs: [
          "A board is crowded when every move is controlled by one or two empty cells, not merely when many tiles are visible. Start by counting empty cells, then count the merges one move can complete. One empty cell is critical, but it is still recoverable when a direction creates at least two merges; those merges remove two tiles before the game adds the next 2 or 4.",
          "Position 1 begins with one empty cell. Press Right. The two 8 tiles in row three become 16, and the two 32 tiles in row four become 64. The slide briefly creates three empty cells; the automatic spawn consumes one, leaving two. That result matters more than the 80 points gained because the next turn now has two places to move through instead of one.",
        ],
        tips: [
          "Before moving, calculate: current empty cells + merges created − one new spawn.",
          "Concrete move: Right creates two merges and leaves two empty cells after the spawn.",
          "A one-cell board is not lost if one direction produces multiple merges immediately.",
        ],
      },
      {
        heading: "Position 2: Delay the smaller merge and create two exits",
        paragraphs: [
          "Position 2 also has one empty cell, but it offers competing merge directions. Up combines the two vertical 4 tiles. That move creates one new space, then the spawned tile fills one of the two available cells, so the board returns to a single empty cell. The score changes, but the mobility problem does not.",
          "Move Left instead. Row three combines 32 and 32, while row four combines 64 and 64. Two merges create two additional cells; after the spawn, two cells remain empty. Delaying the smaller 4 merge is not refusing points—it is choosing the move with the larger space return. Use the vertical 4 pair later, after the board has enough room to absorb another spawn.",
        ],
        tips: [
          "Compare directions by empty cells after the spawn, not by the first pair your eye notices.",
          "Concrete move: Left earns two merges; Up earns only one on this board.",
          "Delay a merge when completing it now leaves the board just as cramped as before.",
        ],
      },
      {
        heading: "Position 3: Spend a zero-score move to restore number order",
        paragraphs: [
          "Position 3 has two empty cells but no adjacent equal values, so no direction can score immediately. The high tiles are displaced one column to the right: 512, 256, and 128 occupy the lower row, while 32, 16, and 8 sit above them with gaps at the left. Waiting for a lucky spawn will not repair that path; the current move must organize the board first.",
          "Press Left even though it scores zero. The lower row becomes 512–256–128, and the row above becomes 8–16–32, which can be read back from right to left as 32–16–8. One new tile will occupy one of the two cells opened on the right, but the large values now form a continuous descending route. On the following turns, feed matching small tiles into the upper row instead of scattering them across all four columns.",
        ],
        tips: [
          "A zero-score move is useful when it turns scattered values into one predictable sequence.",
          "Concrete move: Left restores the 512–256–128 and 32–16–8 paths without merging.",
          "Do not demand points from every move when the board has no immediate pair available.",
        ],
      },
      {
        heading: "Position 4: Know when the board cannot be recovered",
        paragraphs: [
          "The final screenshot is not merely crowded; it is finished. All sixteen cells are occupied, and no equal values touch horizontally or vertically. With no empty cell, tiles cannot slide. With no adjacent pair, no slide can merge. Left, Right, Up, and Down all leave the board unchanged, so the game correctly reports No moves left.",
          "Use that exact test before giving up: first confirm that the board has zero empty cells, then scan every row and every column for equal neighbors. If either an empty cell or an adjacent pair exists, at least one legal move remains and recovery may still be possible. If both checks fail, restart instead of repeatedly pressing directions; the position has no route to create space.",
        ],
        tips: [
          "Unrecoverable means zero empty cells and zero equal horizontal or vertical neighbors.",
          "A full board with one adjacent pair is still alive because that pair can create space.",
          "When every direction is unchanged, restart; no sequence can repair the position.",
        ],
      },
    ],
  },
  {
    slug: "snake-build-space-before-length",
    title: "Snake: Build Space Before Length",
    eyebrow: "Route planning",
    summary:
      "Learn how to turn early, keep a safe return lane, and grow without trapping the snake against its own body.",
    readTime: "5 min read",
    ...verifiedGuide("snake-build-space-before-length"),
    relatedGameSlugs: ["snake", "meteor-sprint"],
    relatedGuideSlugs: ["breakout-paddle-control"],
    relatedHub: { href: "/categories/arcade", label: "Arcade Games" },
    sections: [
      {
        heading: "Use the outside edge as a map",
        paragraphs: [
          "At the start of a Snake run, the board feels empty enough to cross in any direction. That freedom disappears quickly. A reliable opening is to travel near the outside edge and make long, predictable turns instead of cutting through the center after every fruit. The edge gives you a clear visual reference and leaves the middle available as an emergency lane.",
          "Do not hug the wall so tightly that the next fruit forces an instant reversal. Leave one row or column between the snake and the edge when possible. That buffer creates a turning lane and prevents the head from meeting the body after a sharp corner.",
        ],
        tips: [
          "Turn one cell earlier than feels necessary.",
          "Keep the center open during the first half of the run.",
          "Avoid entering a narrow corridor unless you can see the exit.",
        ],
      },
      {
        heading: "Plan the return trip before eating",
        paragraphs: [
          "Fruit is not automatically safe just because the head can reach it. Before committing, trace the route the snake will need after the body grows. A fruit beside a wall or inside a loop can be expensive because the new tail length closes the same path you used to enter.",
          "The safest fruit is one that lets you continue in a wide arc. If the direct route creates a pocket, circle around and approach from the other side. The extra travel costs no points and often saves the run. On higher speed settings, deciding the route early is more important than reacting after the head is already close.",
        ],
        tips: [
          "Look two turns beyond the fruit.",
          "Approach wall-side fruit parallel to the wall, not head-on.",
          "Use broad loops instead of repeated tight zigzags.",
        ],
      },
      {
        heading: "Control speed with simpler routes",
        paragraphs: [
          "Hard mode does not leave much time for correction, so reduce the number of decisions you need to make. Long horizontal passes with a single turn at each side are easier to maintain than improvising around the center. The pattern also spaces the body into parallel lanes instead of a tangled knot.",
          "When the board becomes crowded, follow the tail rather than the fruit. Moving toward spaces the tail is about to clear keeps a route open. The score grows more slowly for a few seconds, but the run stays alive long enough to create another safe approach.",
        ],
        tips: [
          "On fast speed, favor repeatable lane patterns.",
          "Follow the tail when no fruit route is clearly safe.",
          "Pause your score chase mentally after every major growth step and reassess space.",
        ],
      },
    ],
  },
  {
    slug: "breakout-paddle-control",
    title: "Breakout Paddle Control Guide",
    eyebrow: "Angle control",
    summary:
      "Turn the paddle from a last-second shield into an aiming tool and clear bricks with more deliberate rebounds.",
    readTime: "6 min read",
    ...verifiedGuide("breakout-paddle-control"),
    relatedGameSlugs: ["breakout-blitz", "target-blitz"],
    relatedGuideSlugs: ["snake-build-space-before-length"],
    relatedHub: { href: "/categories/arcade", label: "Arcade Games" },
    sections: [
      {
        heading: "Meet the ball instead of chasing it",
        paragraphs: [
          "Most missed balls begin with a late reaction. Watch the downward path while the ball is still near the bricks, estimate where it will cross the paddle line, and move into that lane early. Once the paddle is under the projected path, make small corrections rather than holding a direction until the ball arrives.",
          "This matters more as the ball speeds up. A long panic movement can carry the paddle past the landing point, especially on mobile where repeated taps are easier to control than one sustained guess. Treat the middle of the paddle as your safe default and move toward an edge only when you intentionally want a sharper return.",
        ],
        tips: [
          "Track the ball's direction before looking at the paddle.",
          "Move early, then correct in short steps.",
          "Use the center of the paddle when survival matters more than angle.",
        ],
      },
      {
        heading: "Aim with the contact point",
        paragraphs: [
          "The ball does not need to leave the paddle at the same angle every time. Contact near the left or right edge creates a stronger sideways path, while contact near the center produces a straighter return. Use an edge hit when you need to reach bricks trapped on one side, and use a center hit when the ball is already moving quickly and you need a predictable recovery.",
          "Do not force extreme angles on every bounce. A nearly horizontal ball takes longer to reach the bricks and creates difficult low rebounds. Alternate between controlled center hits and selective edge hits so the ball continues making vertical progress while still reaching new columns.",
        ],
        tips: [
          "Edge contact changes direction more aggressively.",
          "Center contact is safer when lives are low.",
          "Aim for open brick columns instead of following the ball blindly.",
        ],
      },
      {
        heading: "Clear a route above the wall",
        paragraphs: [
          "A strong Breakout run changes once the ball reaches the space above the remaining bricks. From there, repeated top-wall rebounds can remove several bricks before the ball returns to the paddle. Look for a thin column or side opening and use angled paddle contact to send the ball through it.",
          "When only a few bricks remain, stop sweeping the paddle from side to side. Identify the last occupied column and create a return angle that crosses it. The final brick often takes longer than the first thirty because safe survival and precise aiming become the same problem.",
        ],
        tips: [
          "Open one side channel before spreading damage everywhere.",
          "Once the ball is above the wall, prepare for a faster return path.",
          "For the last brick, prioritize angle over speed.",
        ],
      },
    ],
  },
  {
    slug: "number-rush-clean-rounds",
    title: "Number Rush: Faster Clean Rounds",
    eyebrow: "Visual scanning",
    summary:
      "Use a repeatable scan pattern, reduce wrong taps, and improve speed without turning each board into a guessing game.",
    readTime: "5 min read",
    ...verifiedGuide("number-rush-clean-rounds"),
    relatedGameSlugs: ["number-rush", "target-blitz", "sudoku-sprint"],
    relatedGuideSlugs: ["memory-mosaic-and-pattern-pulse-training"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    sections: [
      {
        heading: "Map the first three numbers before tapping",
        paragraphs: [
          "The timer starts when the round begins, but the fastest approach is not to tap the first number immediately. Spend a brief moment locating 1, 2, and 3. That opening map prevents the common pause after the first tap, when the eyes have to search the entire board again under pressure.",
          "After tapping 1, move your eyes toward 2 before your finger leaves the screen or mouse button resets. This creates a continuous path through the board. The goal is not to memorize all nine positions at once; it is to stay one or two numbers ahead of the current tap.",
        ],
        tips: [
          "Find 1, 2, and 3 before the first tap.",
          "Keep your eyes ahead of your finger.",
          "Use peripheral vision to remember where later numbers appeared.",
        ],
      },
      {
        heading: "Scan in a fixed order",
        paragraphs: [
          "Random eye movement feels fast but often revisits the same cells. Choose a scan pattern: left to right across each row, or clockwise around the outside before checking the center. A fixed pattern makes it easier to know which cells you have already checked when the next number is not immediately visible.",
          "The three-by-three board is small enough that the pattern quickly becomes automatic. Once it does, your attention can shift from searching to planning the next movement. This is where clean rounds become faster without extra mistakes.",
        ],
        tips: [
          "Use the same scan direction every round.",
          "Check the center at a consistent point in the pattern.",
          "If a number is missed, restart the pattern instead of darting randomly.",
        ],
      },
      {
        heading: "Recover after a wrong tap",
        paragraphs: [
          "A mistake does not end the round, but frustration can add two or three more. When a wrong tap happens, stop for one beat and confirm the next required number shown above the board. Then resume the same scan pattern rather than tapping the nearest visible tile.",
          "Track two goals separately: fastest time and cleanest round. Trying to improve both every attempt makes progress hard to read. First complete several zero-mistake rounds, then push the time while keeping the same visual routine. A slower clean round provides a better foundation than a fast result built on guesses.",
        ],
        tips: [
          "Read the required number again after an error.",
          "Practice accuracy and speed in separate runs.",
          "Compare personal bests only when the mistake count is similar.",
        ],
      },
    ],
  },
  {
    slug: "memory-mosaic-and-pattern-pulse-training",
    title: "Memory Mosaic and Pattern Pulse Training",
    eyebrow: "Two kinds of recall",
    summary:
      "Practice location memory in Memory Mosaic, ordered recall in Pattern Pulse, and use the right encoding method for each game.",
    readTime: "6 min read",
    ...verifiedGuide("memory-mosaic-and-pattern-pulse-training"),
    relatedGameSlugs: ["memory-mosaic", "pattern-pulse"],
    relatedGuideSlugs: ["number-rush-clean-rounds"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    sections: [
      {
        heading: "Separate location memory from sequence memory",
        paragraphs: [
          "Memory Mosaic asks where a symbol appeared. Pattern Pulse asks when a direction appeared. Treating both games as generic memory tests makes the details harder to retain. In Mosaic, attach every revealed icon to a row and column. In Pulse, translate each flash into one short direction label and keep those labels in order.",
          "The difference changes what a good pause looks like. After a Mosaic mismatch, use the visible delay to record two positions. During Pulse playback, do not review old positions at all; listen for the growing rhythm and identify the one new direction appended to the end.",
        ],
        tips: [
          "For Mosaic, remember icon plus position.",
          "For Pulse, remember direction plus order.",
          "Use one naming system for the entire attempt.",
        ],
      },
      {
        heading: "Build a stable encoding routine",
        paragraphs: [
          "On the twelve-card Mosaic board, scan left to right and refer to cells by simple coordinates such as top-left or row two, column three. When the first card of a turn reveals a known icon, stop exploring and use the second card to close that pair. Every known pair removed reduces the number of positions the next turn must track.",
          "On the four-pad Pulse board, use N, E, S, and W instead of changing between colors and directions. Sequences longer than five pads are easier to replay as chunks: N-E-S, then W-W, rather than five unrelated flashes. The chunk boundaries can move as the sequence grows, but the labels should not.",
        ],
        tips: [
          "Close known Mosaic pairs before revealing another unknown card.",
          "Chunk Pulse sequences into groups of two or three.",
          "Keep the thumb or pointer near the center of the Pulse pad grid.",
        ],
      },
      {
        heading: "Review the mistake that actually ended the attempt",
        paragraphs: [
          "A high Mosaic move count usually comes from reopening a position that was already seen or choosing two unknown cards when one known match was available. After a board, identify the first repeated miss rather than judging only the final move total. That first lost piece of information often creates several later guesses.",
          "A Pulse run ends immediately, so the final wrong pad is easy to see but not always the root cause. Ask whether the sequence was encoded with inconsistent names, split into chunks at an awkward point, or entered before playback fully ended. Fixing that process is more useful than memorizing the fixed seed by accident.",
        ],
        tips: [
          "In Mosaic, review the earliest forgotten position.",
          "In Pulse, review the encoding step before the wrong input.",
          "Compare attempts only when using the same naming method.",
        ],
      },
    ],
  },
  {
    slug: "minesweeper-opening-and-pattern-guide",
    title: "Minesweeper Opening and Pattern Guide",
    eyebrow: "Logic grid fundamentals",
    summary:
      "Turn safe openings, border counting, and simple 1-1 and 1-2 deductions into clean Minesweeper clears on 8x8, 9x9, and 10x10 boards.",
    readTime: "6 min read",
    ...verifiedGuide("minesweeper-opening-and-pattern-guide", NEW_GUIDE_REVIEW_DATE),
    relatedGameSlugs: ["minesweeper"],
    relatedGuideSlugs: ["sudoku-scanning-and-notes-guide"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    sections: [
      {
        heading: "1. Open away from the corners to maximize the safe zone",
        paragraphs: [
          "In TurboArcade's Minesweeper, mines are placed only after your first reveal, and both the tapped tile and every adjacent neighbor are guaranteed safe. Opening on an interior tile protects up to nine squares at once and usually triggers a zero-tile cascade that exposes a wide ring of numbered clues.",
          "Opening directly in a corner protects only four squares, which often produces a cramped pocket of isolated numbers with no guaranteed second move. On Easy (8x8 with 10 mines), Normal (9x9 with 12 mines), and Hard (10x10 with 18 mines), starting one or two cells inward from the center gives the cleanest opening read.",
        ],
        tips: [
          "Click or tap near the middle third of the grid on move one.",
          "Scan the entire exposed perimeter before placing your first flag.",
          "Use the flag counter at the top to keep track of remaining mines.",
        ],
      },
      {
        heading: "2. Lock in guaranteed mines before revealing safe neighbors",
        paragraphs: [
          "Start every pass by looking for corners of the frontier where a revealed number equals the exact count of unopened tiles touching it. A 1 touching a single hidden square or a 2 touching two hidden squares leaves zero ambiguity: flag those squares immediately using right-click on desktop or Flag mode on touch screens.",
          "Once a number already touches as many flags as its value, every other hidden neighbor around that number is provably safe. Switching cleanly between Reveal mode and Flag mode prevents accidental taps, and flagged tiles stay protected when you return to Reveal mode.",
        ],
        tips: [
          "Clear obvious corner 1s first; they often unlock an entire edge.",
          "Never tap a tile just because it looks quiet; tie every reveal to a satisfied clue.",
          "Remember the flag count cannot exceed the board's total mine count.",
        ],
      },
      {
        heading: "3. Read 1-1 and 1-2 wall patterns instead of guessing",
        paragraphs: [
          "When single-square deductions pause, compare two neighboring numbers along a straight edge. In a 1-1 pattern starting against a wall or already cleared boundary, the first 1 shares all of its hidden neighbors with the second 1. That means the single mine for the first 1 must lie inside those shared squares, making the third square next to the second 1 completely safe.",
          "In a 1-2 pattern along a flat border with three hidden squares in a row, the 1 touches two of them and can hold at most one mine there. Because the adjacent 2 touches all three squares and needs two mines, the third square outside the 1's reach must be a mine. Reducing clues by subtracting already placed flags exposes hidden 1-1 and 1-2 patterns across the entire grid.",
        ],
        tips: [
          "Mentally subtract neighboring flags from each clue to spot reduced 1-1 and 1-2 pairs.",
          "Check both horizontal and vertical frontiers when progress slows.",
          "Follow each newly revealed number immediately before moving to another side of the board.",
        ],
      },
      {
        heading: "4. Use remaining mine count to close the endgame",
        paragraphs: [
          "Near the end of a 10x10 Hard board, two small pockets can appear stuck even when the remaining mine count solves them. Count how many unflagged mines are left by comparing the flag header against the board total, then check whether a frontier already accounts for all remaining mines.",
          "If every leftover mine must sit inside one cluster of clues, every isolated hidden square elsewhere on the board is automatically safe. Keeping flags accurate throughout the round turns that final count into a reliable deduction tool rather than a guess.",
        ],
        tips: [
          "Verify your flags whenever the remaining mine count feels off.",
          "Solve small enclosed islands last, when total-mine arithmetic is sharpest.",
          "Use Best time as a secondary goal only after your clear rate is consistent.",
        ],
      },
    ],
  },
  {
    slug: "sudoku-scanning-and-notes-guide",
    title: "Sudoku Scanning and Pencil Notes Guide",
    eyebrow: "Structured 9x9 solving",
    summary:
      "Build a repeatable cross-hatching routine, keep pencil notes clean, and avoid guesswork on Easy, Normal, and Hard 9x9 Sudoku boards.",
    readTime: "6 min read",
    ...verifiedGuide("sudoku-scanning-and-notes-guide", NEW_GUIDE_REVIEW_DATE),
    relatedGameSlugs: ["sudoku-sprint"],
    relatedGuideSlugs: ["minesweeper-opening-and-pattern-guide"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    sections: [
      {
        heading: "1. Cross-hatch one digit at a time before writing notes",
        paragraphs: [
          "Every Sudoku Sprint puzzle is generated with a single unique 9x9 solution, which means early progress should come from systematic scanning rather than staring at one empty square. Start with the digits that already appear most often on the board and sweep through each three-by-three box.",
          "Trace the rows and columns occupied by that digit to cross out impossible cells inside neighboring boxes. When only one empty square in a box remains open for that digit, place it right away. Completing two or three quick sweeps from 1 through 9 fills most easy singles without cluttering the grid with pencil marks.",
        ],
        tips: [
          "Sweep bands of three boxes horizontally, then stacks of three vertically.",
          "Use arrow keys and 1–9 on desktop to keep your eyes on the grid.",
          "Watch for orange conflict highlights immediately after placing a digit.",
        ],
      },
      {
        heading: "2. Check rows, columns, and boxes for hidden singles",
        paragraphs: [
          "After obvious cross-hatching slows down, look for the unit—row, column, or 3x3 box—with the fewest empty cells left. List which digits are still missing from that unit, then check each missing digit against the intersecting rows and columns.",
          "A cell may look open to three or four candidates at first glance, yet be the only legal home in its row for a specific digit like 7. Finding these hidden singles keeps Easy and Normal boards moving smoothly without needing to fill all eighty-one cells with full candidate lists.",
        ],
        tips: [
          "Prioritize any row, column, or box that already has six or more numbers filled.",
          "Use the selected-cell row and column highlight to trace intersections quickly.",
          "Never guess between two cells; move to another unit and come back with more clues.",
        ],
      },
      {
        heading: "3. Keep pencil notes selective with Snyder-style pairs",
        paragraphs: [
          "Toggle Notes mode (or press N on keyboard) only when a digit is narrowed down to two possible squares inside a 3x3 box. Marking two-cell pairs keeps the board readable and immediately reveals pointing pairs: if both candidates for a digit inside a box sit on the same row or column, that digit cannot appear anywhere else along that line outside the box.",
          "When two squares inside the same box, row, or column contain the exact same pair of candidates—such as 4 and 8—those two digits are locked into those two squares. You can safely eliminate 4 and 8 from every other cell in that unit, which frequently exposes a single answer nearby.",
        ],
        tips: [
          "Toggle Notes off before entering a confirmed answer so you do not overwrite intentionally.",
          "Erase stale candidates in the same row, column, and box right after placing a digit.",
          "Reserve full-cell candidate notes for the dense final third of Hard puzzles.",
        ],
      },
      {
        heading: "4. Recover cleanly with Undo instead of stacking conflicts",
        paragraphs: [
          "Sudoku Sprint highlights conflicting numbers in orange whenever a row, column, or 3x3 box contains a duplicate. Treat an orange highlight as an immediate stop sign rather than trying to patch around it two moves later.",
          "Press Undo (or Ctrl/Cmd+Z) to step back to the last verified state, and save Hint for positions where you genuinely want to see which cell breaks a stall. Because hints remain counted even after Undo, using them deliberately makes it easier to spot which scanning step you missed for the next puzzle.",
        ],
        tips: [
          "Fix orange conflicts immediately before placing another number.",
          "Use Undo to check whether an earlier placement caused a dead end.",
          "When you take a Hint, trace why that cell was forced before continuing.",
        ],
      },
    ],
  },
  {
    slug: "block-drop-stacking-and-line-clear-guide",
    title: "Block Drop Stacking and Line Clear Guide",
    eyebrow: "Stack control & scoring",
    summary:
      "Keep a flat stack, leave a clean well for four-line clears, and use the ghost outline and seven-bag preview to survive faster Block Drop levels.",
    readTime: "6 min read",
    ...verifiedGuide("block-drop-stacking-and-line-clear-guide", NEW_GUIDE_REVIEW_DATE),
    relatedGameSlugs: ["block-drop", "flappy-dash"],
    relatedGuideSlugs: ["breakout-paddle-control"],
    relatedHub: { href: "/categories/arcade", label: "Arcade Games" },
    sections: [
      {
        heading: "1. Keep the surface flat and avoid buried holes",
        paragraphs: [
          "Block Drop runs on a 10x20 grid where a single buried gap under an overhang can block three or four rows from clearing until you chip down to it. A low, mostly flat contour gives every falling shape—O, T, J, L, S, Z, and I—multiple safe homes without forcing awkward vertical towers.",
          "Before dropping a piece, glance at the ghost landing outline at the bottom of the board. That preview confirms exact column alignment before you commit to a hard drop with Space, preventing the one-column misses that create accidental holes at higher speeds.",
        ],
        tips: [
          "Avoid creating two-column cliffs that only an I, J, or L piece can fill.",
          "Check the ghost outline before pressing Space for a hard drop.",
          "Smooth out S and Z bumps early instead of letting them climb toward the center.",
        ],
      },
      {
        heading: "2. Leave one edge column open for four-line clears",
        paragraphs: [
          "Line-clear scoring in Block Drop rewards multi-line clears heavily: a single line awards 100 times your level, two lines award 300 times level, three lines award 500 times level, and a four-line clear pays 800 times level. Because each level increases every ten cleared lines, building for clean four-line clears scores twice as efficiently per row as single-line clears.",
          "Keep nine columns stacked neatly while leaving either the leftmost or rightmost column open as a vertical well. Because Block Drop deals pieces from a shuffled seven-bag—meaning every group of seven pieces contains one of each shape—you are guaranteed an I piece regularly rather than facing an endless drought.",
        ],
        tips: [
          "Reserve column 1 or column 10 for the vertical I piece.",
          "Count how recently the I piece appeared in the current seven-piece bag.",
          "Take a clean double or triple if the stack rises past mid-board rather than getting greedy.",
        ],
      },
      {
        heading: "3. Read the Next piece before locking the current one",
        paragraphs: [
          "The Next preview above the 10x20 board tells you which shape enters immediately after the current piece locks. Planning two pieces at a time turns tricky S and Z arrivals into smooth pairs: place a J, L, or T to create the step the upcoming S or Z needs.",
          "Do not wait until the piece reaches the bottom to decide its rotation. Rotate near the top of the board where there is open width, slide over to the target column, verify the ghost outline, and then commit with soft drop or hard drop.",
        ],
        tips: [
          "Glance at the Next box as soon as a new piece spawns.",
          "Rotate pieces high in the playfield while walls and tall stacks cannot block the turn.",
          "Use P to pause if you need a break; switching browser tabs also pauses automatically.",
        ],
      },
      {
        heading: "4. Switch to survival mode when gravity speeds up",
        paragraphs: [
          "Gravity accelerates each time you cross a ten-line level threshold, shrinking the drop interval from 900 ms on Easy, 700 ms on Normal, or 470 ms on Hard all the way down toward 85 ms. When the stack climbs into the upper half of the grid, stop chasing four-line wells and prioritize skimming single and double clears to lower the roof.",
          "Focus first on uncovering the highest buried hole rather than building on top of it. Clearing one row above a hole immediately restores access, brings the stack back below the center line, and buys time to rebuild a clean side well.",
        ],
        tips: [
          "Once the stack passes halfway up the board, switch from scoring to height reduction.",
          "Keep the center columns lower than the outer columns so newly spawned pieces never collide at the top.",
          "Practice Hard mode in short sessions to train faster early rotations.",
        ],
      },
    ],
  },
  {
    slug: "checkers-center-control-and-king-endgames",
    title: "Checkers Center Control and King Endgames",
    eyebrow: "8x8 board tactics",
    summary:
      "Use center squares, back-row defense, mandatory-capture traps, and king coordination to win more American-rules Checkers games.",
    readTime: "6 min read",
    ...verifiedGuide("checkers-center-control-and-king-endgames", NEW_GUIDE_REVIEW_DATE),
    relatedGameSlugs: ["checkers-lite", "four-in-a-row"],
    relatedGuideSlugs: ["minesweeper-opening-and-pattern-guide"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    sections: [
      {
        heading: "1. Advance in connected pairs toward the four center squares",
        paragraphs: [
          "In Checkers Lite, Orange moves first on an 8x8 American-rules board where pieces move diagonally on dark squares. Pushing a single piece too far ahead leaves an empty square behind it and invites an easy jump. Advancing pieces in diagonal pairs keeps every front piece backed up so a capture always allows an immediate recapture.",
          "Controlling the central dark squares gives your pieces two forward directions and restricts where Cyan can safely advance. Side-edge squares are safe from being jumped, yet pieces parked on the rim have half as many routes and often arrive late to the decisive flank.",
        ],
        tips: [
          "Develop your front rank in two-piece or three-piece triangular formations.",
          "Use edge squares temporarily for defense, then bring pieces back toward the center.",
          "Check every legal destination dot before moving so you do not open a double-jump lane.",
        ],
      },
      {
        heading: "2. Protect your back row to delay enemy kings",
        paragraphs: [
          "A crowned king moves and captures both forward and backward, which dramatically shifts control on an open board. Keeping at least two pieces anchored on your home back row—especially the central back-row defenders—blocks Cyan from slipping through for an early promotion.",
          "Move back-row pieces only when they are needed to complete a favorable trade, stop a forced break-in, or enter the endgame after most enemy men are cleared. Keeping a solid home rank also creates a reliable base for counterattacks down the open diagonals.",
        ],
        tips: [
          "Delay moving your central back-row pieces until the middlegame settles.",
          "If your opponent empties their back row early, look for a direct sprint to crown first.",
          "Remember that reaching the far row to crown a king immediately ends your turn.",
        ],
      },
      {
        heading: "3. Turn mandatory captures into two-for-one traps",
        paragraphs: [
          "Under American rules in Checkers Lite, captures are mandatory: whenever any jump exists, you must take a capture and continue jumping with that same piece until no further jump remains. That rule is your strongest tactical weapon because it forces your opponent onto squares you choose.",
          "Look for simple shot setups where offering one front piece pulls an enemy defender out of position, allowing your trailing piece to jump two opponents in a single chain. Because the computer on Normal and Hard also checks forced captures, verify that your own sacrifice does not trigger a longer counter-jump first.",
        ],
        tips: [
          "Before moving, ask whether your move lets the opponent force a capture next turn.",
          "Use one-for-one trades when you are already ahead in pieces to simplify into a winning endgame.",
          "Remember promotion ends a capture chain, so do not count on jumping backward on the crowning turn.",
        ],
      },
      {
        heading: "4. Coordinate kings and respect the draw rules in endgames",
        paragraphs: [
          "When both sides have only kings left, chasing a lone enemy king across the long center diagonal rarely traps it. Instead, use two kings together to cut off the center and herd the opponent toward the double corners or side walls where legal squares run out.",
          "Checkers Lite enforces threefold repetition and a 40-move-each draw limit without a capture or promotion. If you are ahead in material, advance steadily with forcing moves that restrict enemy squares rather than repeating the same diagonal shuttle.",
        ],
        tips: [
          "Keep two kings on adjacent diagonals so they protect each other while squeezing space.",
          "Track opposition: winning happens when the other side runs out of legal moves.",
          "Use Local 2 players mode or Easy computer games to practice clean two-king checkmates.",
        ],
      },
    ],
  },
  {
    slug: "merge-shot-2048-lane-and-combo-guide",
    title: "Merge Shot 2048 Lane and Combo Guide",
    eyebrow: "Cannon merge tactics",
    summary:
      "Plan two shots ahead on the 5x7 board, trigger multi-step merge chains, and keep columns clear of the top danger line in Merge Shot 2048.",
    readTime: "6 min read",
    ...verifiedGuide("merge-shot-2048-lane-and-combo-guide", "December 6, 2026", GUIDE_REVIEW_DATE),
    relatedGameSlugs: ["merge-shot-2048", "2048"],
    relatedGuideSlugs: ["2048-corner-strategy"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    sections: [
      {
        heading: "1. Build descending columns instead of burying small tiles",
        paragraphs: [
          "Merge Shot 2048 drops numbered blocks into five vertical lanes on a seven-row board. Unlike classic 2048 where the whole grid slides at once, every shot lands in the lowest open cell of your chosen lane and merges orthogonally with matching touching neighbors before each column compacts once.",
          "The fastest way to lose a lane is dropping a larger tile—such as an 8 or 16—directly on top of a 2 or 4. That buried small tile cannot merge until everything above it disappears, permanently stealing a row in that column and pushing the stack closer to the top danger line.",
        ],
        tips: [
          "Keep larger values near the bottom of each lane and smaller values on top.",
          "Use the Next tile preview to decide whether to hold a lane open for an immediate follow-up merge.",
          "Avoid filling a single center column more than four rows high early in the round.",
        ],
      },
      {
        heading: "2. Set up two-way junctions for multi-merge combos",
        paragraphs: [
          "Because merges check all four orthogonal directions (up, down, left, right) from the landing square, placing a tile between two matching neighbors triggers a chain reaction. For example, dropping a 4 onto a 4 that already touches an 8 merges into 8 and immediately chains into 16 in a single shot.",
          "Planning those side-by-side pairings across lanes 2, 3, and 4 turns routine low-value drops into rapid height reduction. Every chained merge removes multiple blocks at once while multiplying your score gain.",
        ],
        tips: [
          "Keep adjacent lanes stepped by powers of two (such as 16 next to 8 next to 4) so one merge cascades sideways.",
          "Check the lane highlight column before pressing Space or tapping Fire so a quick lane switch does not miss the junction.",
          "Remember the board compacts vertically once after the merge finishes, so plan for what settles directly underneath.",
        ],
      },
      {
        heading: "3. Dedicate one outer lane as a temporary staging column",
        paragraphs: [
          "The tile queue delivers a predictable rhythm of 2s, 4s, 8s, and 16s, but not every incoming block matches your main high-value stack immediately. Keeping lane 1 or lane 5 as a low staging lane absorbs awkward 2s and 4s until they combine into an 8 or 16 that feeds cleanly into the neighboring column.",
          "Never let all five lanes fill evenly with mismatched values. Concentrating your small blocks into one staging lane keeps the other four columns clean, short, and ready for high-value merges toward 512, 1024, and 2048.",
        ],
        tips: [
          "Keep at least two lanes three rows high or lower as breathing room.",
          "Clear small pairs in your staging lane as soon as the queue gives you a match.",
          "Do not dump a 16 into your small-tile staging lane unless it immediately merges sideways.",
        ],
      },
      {
        heading: "4. Protect the top danger row before chasing score",
        paragraphs: [
          "A run ends immediately if any settled block occupies the top row (row 1) or if you fire into a completely jammed lane. Once any column reaches row 2, switch immediately from building combos to clearing that tall lane.",
          "Look first for an adjacent horizontal merge that pulls a block out of the high column, or fire a direct matching value into that lane only if it collapses the stack downward. Staying one row below the danger line gives you room to survive unlucky sequences and reach 2048.",
        ],
        tips: [
          "Treat row 2 as your warning threshold in every column.",
          "Prioritize height reduction over maximum chain size whenever two columns climb past halfway.",
          "Review the Current and Next preview together before firing into any tall lane.",
        ],
      },
    ],
  },
  {
    slug: "color-sort-tube-planning-guide",
    title: "Color Sort Tube Planning and Undo Guide",
    eyebrow: "Buffer-tube logic",
    summary:
      "Keep buffer tubes open, clear complete four-layer colors in order, and use Undo cleanly to solve every Color Sort level.",
    readTime: "5 min read",
    ...verifiedGuide("color-sort-tube-planning-guide", "December 6, 2026", GUIDE_REVIEW_DATE),
    relatedGameSlugs: ["color-sort"],
    relatedGuideSlugs: ["minesweeper-opening-and-pattern-guide"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    sections: [
      {
        heading: "1. Treat empty tubes as working space, not storage closets",
        paragraphs: [
          "Every Color Sort level starts with filled four-layer tubes plus empty buffer tubes, and every layout is generated via verified reverse moves so a clean solution always exists. Because a pour is legal only onto an empty tube or onto the same top color/number with room remaining, empty tubes are the engine that makes rearranging possible.",
          "The most common trap is pouring two different single-layer colors into both empty tubes during the first two moves. Once no empty tube remains, every color buried beneath a mismatched top layer becomes locked until you undo back out.",
        ],
        tips: [
          "Aim to keep at least one tube completely empty while digging out buried colors.",
          "Use the numbered layers (1 through 6) alongside the colors to scan stacks quickly.",
          "Before moving a top layer into an empty tube, check whether that color already has a second exposed piece ready to join it.",
        ],
      },
      {
        heading: "2. Commit to finishing one full four-layer color at a time",
        paragraphs: [
          "Opening a fresh tube pays off most when you immediately consolidate three or four layers of the same color into it. Scan the top two layers of every tube at the start of the level and look for whichever number appears most often near the surface.",
          "When you combine matching top layers, TurboArcade pours contiguous matching blocks together in a single move. Clearing one complete four-layer color turns its old pieces into a brand-new empty buffer tube, which rapidly opens the rest of the board.",
        ],
        tips: [
          "Pick a target color with at least two pieces already exposed on top.",
          "Whenever a tube holds three matching blocks at the bottom, prioritize uncovering its fourth piece to lock that tube permanently.",
          "Never break apart a three-of-a-kind stack just to free one space unless it immediately completes another color.",
        ],
      },
      {
        heading: "3. Expose bottom layers in tall mixed tubes early",
        paragraphs: [
          "A tube containing four different colors—such as 1, 2, 3, and 4 stacked from bottom to top—is usually the bottleneck of the level. Pulling its top pieces off early reveals which colors are trapped underneath so you can decide which tubes to merge next.",
          "Avoid moving a single piece back and forth between two identical tops without uncovering a new layer underneath. Every useful pour should either merge matching pieces into a larger stack or expose a previously buried color.",
        ],
        tips: [
          "Prefer pours that empty a tube completely over pours that leave one stray block behind.",
          "Check which color sits at the very bottom of each tube before choosing a destination for your buffer tube.",
          "Tap a selected tube a second time to cancel selection cleanly without spending a move.",
        ],
      },
      {
        heading: "4. Use Undo to test branches and Reset when a sequence dead-ends",
        paragraphs: [
          "Color Sort has no countdown timer, so there is no penalty for pausing to trace two or three pours ahead. When a line of moves leaves every tube capped by mismatched colors, press Undo a few steps to return to the last position with an open buffer tube and try clearing a different top color first.",
          "If you realize the opening consolidation itself buried a key color across multiple tubes, use Reset to return to the exact initial level arrangement with a fresh move count and apply what you just learned about the hidden bottom layers.",
        ],
        tips: [
          "Undo two or three pours at the first sign of losing your last empty tube.",
          "Remember the hidden bottom layers you uncovered before clicking Reset.",
          "Advance with Next level once all tubes hold one pure color or sit empty.",
        ],
      },
    ],
  },
  {
    slug: "word-hunt-and-hangman-pattern-guide",
    title: "Word Hunt and Hangman Pattern Guide",
    eyebrow: "Word grid & deduction",
    summary:
      "Anchor rare letters to scan 8x8 Word Hunt grids faster and pair theme clues with smart letter order to protect your Hangman streak.",
    readTime: "6 min read",
    ...verifiedGuide("word-hunt-and-hangman-pattern-guide", "December 6, 2026", GUIDE_REVIEW_DATE),
    relatedGameSlugs: ["word-hunt", "hangman"],
    relatedGuideSlugs: ["memory-mosaic-and-pattern-pulse-training"],
    relatedHub: { href: "/categories/brain", label: "Brain Games" },
    sections: [
      {
        heading: "1. Hunt rare letters instead of scanning every row alphabetically",
        paragraphs: [
          "Word Hunt hides six themed words inside an 8x8 letter grid running horizontally, vertically, or diagonally in either forward or backward direction. Scanning for common starting letters like S, T, or A forces your eyes to check dozens of false leads.",
          "Instead, pick the rarest letter inside a target word—such as Z, X, Q, K, V, W, or a distinctive double letter—and scan the grid strictly for that character. Once you spot it, check the eight surrounding neighbors for the adjacent letters in the word, then select the first letter and the last letter to lock it in.",
        ],
        tips: [
          "Scan for the rarest letter in each word rather than its first letter.",
          "Check backward and diagonal lines immediately whenever a rare letter sits near the middle of the 8x8 board.",
          "Click or tap the first letter, then the last letter (or drag straight from start to end on desktop).",
        ],
      },
      {
        heading: "2. Use diagonal sweep passes and protect your hint budget",
        paragraphs: [
          "Diagonal and reversed words are the ones players usually leave for last. After clearing obvious horizontal and vertical entries, trace the four longest diagonals crossing the center of the board, reading both downward and upward.",
          "Word Hunt allows up to three hints per puzzle, highlighting the first letter of an unfound word at a cost of 100 points each against your timed score. Saving hints for the final stubborn word keeps your score high while preventing long stalls.",
        ],
        tips: [
          "Clear longer five-to-seven-letter words first; they have fewer legal placements on an 8x8 grid.",
          "Keep track of crossed-out words in the list below the grid so you never re-search a completed word.",
          "Press Escape if you clicked the wrong starting tile and want to reset your selection.",
        ],
      },
      {
        heading: "3. Read the Hangman theme clue before guessing your first letter",
        paragraphs: [
          "Every Hangman round pairs a hidden word with a short theme clue and a strict miss limit: Easy allows 8 wrong guesses, Normal allows 6, and Hard allows 5. Reading the clue and counting the exact blank slots immediately narrows the vocabulary pool before you risk a single miss.",
          "Start with high-frequency vowels (E, A, O, I) and common structural consonants (R, S, T, N, L) rather than jumping straight to rare letters from a single hunch. Revealing the vowel skeleton turns most clues into one or two obvious candidates.",
        ],
        tips: [
          "Count the word length alongside the theme clue before tapping or typing A–Z.",
          "Open with E, A, R, S, T, or N when the clue could fit several words of the same length.",
          "Switch to Easy (8 misses) when learning a new theme, then step up to Hard (5 misses) for streak challenges.",
        ],
      },
      {
        heading: "4. Protect your winning streak in tight Hangman endgames",
        paragraphs: [
          "When only one or two blanks remain—such as _ A _ E or _ O U N D—do not guess randomly if three or four candidate consonants still fit. Pause and re-read the theme clue word for word; it almost always eliminates every synonym except the exact target.",
          "Remember that skipping a word mid-round resets your active streak to zero just like a loss. Taking five extra seconds to test remaining consonants against the clue preserves long streaks and builds a higher device best.",
        ],
        tips: [
          "Re-read the clue whenever two or more words match the revealed pattern.",
          "Check already-guessed letters on the A–Z keyboard so you mentally filter impossible endings.",
          "Avoid Skip word unless you are genuinely starting a fresh streak run.",
        ],
      },
    ],
  },
  {
    slug: "signal-relay-laser-mirror-basics",
    title: "Signal Relay Laser Mirror Basics",
    eyebrow: "Optical logic guide",
    summary: "Learn how to trace Signal Relay beams backward from receivers, spot forced mirror angles, and finish Chapter 1 circuits in par clicks.",
    readTime: "6 min read",
    ...verifiedGuide("signal-relay-laser-mirror-basics", "December 7, 2026"),
    relatedGameSlugs: ["signal-relay"],
    relatedGuideSlugs: ["signal-relay-splitters-and-dual-beams"],
    relatedHub: {
      href: "/categories/brain",
      label: "Brain Games",
    },
    sections: [
      {
        heading: "1. Read the emitter ray and trace backward from the receiver",
        paragraphs: [
          "Every Signal Relay puzzle starts with at least one fixed laser emitter firing a continuous beam straight across a 6x6 or 7x7 circuit grid. Because each rotatable mirror only toggles between two 45-degree angles (/ and \\), you never have to guess among four rotations—every mirror has only one alternate state.",
          "Instead of flipping mirrors blindly from the emitter outward, glance at the target receiver first. Trace straight north, south, east, and west from that receiver until you hit a mirror or a wall. On most Chapter 1 boards, only one or two mirrors even share a row or column with the receiver, which immediately locks in the final reflection angle.",
        ],
        tips: [
          "Scan the four orthogonal lines radiating out of each unpowered receiver before your first click.",
          "Check walls around the receiver—walls eliminate impossible entry directions immediately.",
          "Remember that tapping a mirror twice returns it to its starting angle, so count deliberate flips rather than experimenting randomly.",
        ],
      },
      {
        heading: "2. Use dead-end borders to eliminate wrong mirror angles",
        paragraphs: [
          "When a laser strikes a mirror, one angle sends it cleanly toward another optical component while the opposite angle often fires straight into a dark wall block or off the edge of the board. Spot those border-exit angles quickly: any orientation that dumps the beam into an empty edge without hitting a receiver or mirror can be ruled out on sight.",
          "Working inward from both ends—the fixed emitter beam on one side and the forced receiver approach on the other—turns a four-mirror circuit into one or two clean connecting turns.",
        ],
        tips: [
          "Eliminate any mirror angle that sends the beam directly off the board edge with no target in that lane.",
          "Notice that a 6x6 board keeps distances short, so you can mentally trace two reflections ahead before tapping.",
          "On desktop, use Arrow keys to step across cells and Space or Enter to flip the highlighted mirror.",
        ],
      },
      {
        heading: "3. Protect your par click count for three-star clears",
        paragraphs: [
          "Signal Relay grades every completed circuit against an exact solver-verified par click count. Finishing at or below par awards three gold stars, finishing within two extra clicks earns two stars, and any completion still unlocks progress and records your local best.",
          "Because flipping the same mirror back and forth adds two clicks to your total, treat Undo as your planning tool rather than toggling back and forth on the board. If a branch turns out to be a dead end, click Undo or Restart to keep your final click count sharp.",
        ],
        tips: [
          "Use Undo immediately if a flip sends the laser into a wall instead of clicking the mirror a second time.",
          "Watch the Clicks and Par counters in the top bar before making speculative turns.",
          "Click Hint if you get stuck—the built-in solver highlights an exact mirror from the minimum-click solution.",
        ],
      },
      {
        heading: "4. Build habits that carry into prism splitters and 7x7 boards",
        paragraphs: [
          "Chapter 1 (Levels 1 through 15) builds visual speed with single cyan beams before Chapter 2 introduces diamond prism splitters and Chapter 3 scales up to 7x7 grids with bolted mirrors. Mastering backward receiver scanning now makes multi-branch circuits feel natural instead of overwhelming.",
          "Once you consistently clear Levels 10 through 15 at par, try the Daily Circuit button at the bottom of the board to test your pattern recognition on a shared mid-to-late circuit.",
        ],
        tips: [
          "Finish Chapter 1 at three stars before tackling multi-receiver boards.",
          "Use the level map to revisit any two-star board and shave off extra flips.",
          "Check the optical legend below the grid whenever a new component appears in a later chapter.",
        ],
      },
    ],
  },
  {
    slug: "signal-relay-splitters-and-dual-beams",
    title: "Signal Relay Splitters and Dual Beams",
    eyebrow: "Advanced circuit strategy",
    summary: "Master diamond prism splitters, bolted fixed mirrors, and cyan-amber optical filters across Chapters 2, 3, and 4 of Signal Relay.",
    readTime: "7 min read",
    ...verifiedGuide("signal-relay-splitters-and-dual-beams", "December 7, 2026"),
    relatedGameSlugs: ["signal-relay"],
    relatedGuideSlugs: ["signal-relay-laser-mirror-basics"],
    relatedHub: {
      href: "/categories/brain",
      label: "Brain Games",
    },
    sections: [
      {
        heading: "1. Orient prism splitters first so both branches stay visible",
        paragraphs: [
          "Starting on Level 16, Signal Relay introduces translucent diamond prism splitters. Unlike a solid mirror that bends 100% of incoming light, a prism splitter always sends one beam straight through while reflecting a second copy 90 degrees left or right depending on its / or \\ angle.",
          "Because the straight-through ray never changes direction when you flip a splitter, your only decision at a splitter is which side receives the reflected branch. Set splitters first—seeing both active branches illuminated across the dark board makes every downstream mirror alignment obvious.",
        ],
        tips: [
          "Verify whether the straight-through ray already points toward a useful mirror or receiver.",
          "Flip the splitter only to aim its 90-degree side branch toward the remaining unpowered sector of the board.",
          "Remember that receivers absorb beams, so two receivers in the same straight line usually need separate branches rather than one collinear ray.",
        ],
      },
      {
        heading: "2. Anchor 7x7 Hard circuits around bolted fixed mirrors",
        paragraphs: [
          "Chapter 3 (Levels 31 through 45) expands the grid to 7x7 and adds bolted mirrors marked with four metallic corner pins. These mirrors cannot be rotated, which actually narrows the puzzle's search space once you read them properly.",
          "Every bolted mirror defines a permanent 90-degree turn. If a bolted mirror shares a lane with a receiver or another fixed obstacle, trace through it first to see which direction light must enter it—then route your rotatable mirrors and splitters to feed that exact entry side.",
        ],
        tips: [
          "Inspect every bolted mirror before clicking anything on a 7x7 board.",
          "Trace both entry directions of a bolted mirror to spot which one exits into a wall and can be ignored.",
          "Use bolted mirrors as reliable landmarks when chaining two or three splitters across four receivers.",
        ],
      },
      {
        heading: "3. Separate cyan and amber lasers with color filters",
        paragraphs: [
          "Chapter 4 (Levels 46 through 60) introduces dual-spectrum circuits with both cyan and amber emitters, color-matched receivers, and dashed optical filters. A cyan filter lets cyan beams pass cleanly while blocking amber beams; an amber filter does the exact opposite.",
          "When two colored beams cross on open cells, they pass right through each other without interfering. Conflicts only occur when both beams hit the same mirror or splitter, or when a wrong-color beam strikes a filter. Solve the more constrained color first—usually the one forced through a narrow filter corridor—then weave the second spectrum around it.",
        ],
        tips: [
          "Check each filter's color and locate the matching emitter right away.",
          "Never assume a mirror belongs to only one color—on Expert boards, one diagonal mirror often reflects cyan from one side and amber from the opposite side.",
          "Watch the Relays counter in the HUD to confirm each receiver matches its own beam color.",
        ],
      },
      {
        heading: "4. Sharpen consistency with the Daily Circuit",
        paragraphs: [
          "Once you understand splitters, bolted turns, and color filters, the Daily Circuit gives you a fresh deterministic challenge every UTC day drawn from Chapters 2 through 4. Completing it builds a local streak counter and generates a clean shareable result card with your click count, par, and direct level link.",
          "Treat the Daily Circuit as a single-pass accuracy check: read all fixed landmarks, align splitters, lock in final receiver turns, and aim for three stars without relying on hints.",
        ],
        tips: [
          "Read fixed mirrors and filters before making your first click on the Daily Circuit.",
          "Use Copy result after a three-star clear to challenge friends to match your click count on the exact same level.",
          "If a dual-spectrum board gets tangled mid-solve, hit Restart rather than stacking undoable extra clicks.",
        ],
      },
    ],
  },
  {
    slug: "rail-switch-junction-planning-guide",
    title: "Rail Switch Junction Planning Guide",
    eyebrow: "Railway logic guide",
    summary: "Learn how to read switchyard turnouts, use live route previews to spot dead-end spurs, and clear Chapter 1 boards at three-star par flips.",
    readTime: "6 min read",
    ...verifiedGuide("rail-switch-junction-planning-guide", "December 8, 2026"),
    relatedGameSlugs: ["rail-switch"],
    relatedGuideSlugs: ["rail-switch-multi-train-crossings-guide"],
    relatedHub: {
      href: "/categories/brain",
      label: "Brain Games",
    },
    sections: [
      {
        heading: "1. Read the glowing trunk and active branch on every switch",
        paragraphs: [
          "Every interactive junction in Rail Switch is marked with a blue frame, a central metallic pivot hub, and a directional arrow chevron showing which branch is currently live. The inactive spur appears dimmed beneath the active steel rails, so you can tell at a glance where a locomotive will turn before pressing Dispatch.",
          "When a train enters a switch from its trunk side, it follows the lit active branch. When a train approaches from either branch side in the opposite direction, the junction acts as a spring-frog trailing merge and guides the locomotive cleanly out through the trunk without derailing.",
        ],
        tips: [
          "Look at the bright cyan chevron inside each blue-framed switch tile to confirm the active turnout direction.",
          "Check which edge is the trunk versus the two selectable branches before tapping.",
          "On desktop, use Arrow keys to step across cells, Space or Enter to flip a switch, and D to Dispatch or Reset trains.",
        ],
      },
      {
        heading: "2. Use live route previews to eliminate dead-end spurs",
        paragraphs: [
          "While the yard is in planning mode, Rail Switch draws a dashed color-coded preview line out of every depot along your currently set switches. If a route runs into an unconnected rail edge, hits the back of a platform, or enters the wrong colored station, a red dot highlights the exact failure point.",
          "Treat those red end dots as a built-in diagnostic checklist. Instead of launching trains immediately and guessing where a track broke, scan straight to the red dot, check the switch directly upstream of it, and toggle that junction until the dashed path connects cleanly into the matching station.",
        ],
        tips: [
          "Keep Preview ON while learning a switchyard; switch Preview OFF only when you want a pure mental reading challenge.",
          "Check the Aligned counter in the top HUD—when it shows 1/1 (or 3/3 on larger yards), every static path reaches its matching station.",
          "Remember that stations only accept trains entering through their open track side.",
        ],
      },
      {
        heading: "3. Protect your par flip count using Undo and Reset trains",
        paragraphs: [
          "Rail Switch checks every board against an exact minimum-flip solver. Matching par flips earns three gold stars, finishing within two extra flips awards two stars, and any safe docking clears the yard and saves your best flip count locally.",
          "Because toggling a switch twice adds two flips to your counter, use Undo whenever you want to reverse a test flip during planning. If a locomotive crashes during dispatch, press Reset trains (or tap any switch directly) to send all engines back to their depots while keeping your already-aligned junctions intact.",
        ],
        tips: [
          "Use Undo instead of double-clicking a switch when testing an alternate spur.",
          "Use Reset trains after a crash to adjust just the one junction that caused the derailment.",
          "Click Hint if a switchyard looks knotted—the built-in solver marks an exact switch from the minimum-flip solution.",
        ],
      },
      {
        heading: "4. Build backward-tracing speed before multi-train chapters",
        paragraphs: [
          "Chapter 1 (Levels 1 through 10) uses 6x6 yards with a single cyan locomotive so you can master junction geometry without worrying about collisions. Even on single-train boards, practice tracing backward from the station entrance to the depot rather than only reading forward from the depot.",
          "Backward tracing immediately reveals which branch is forced near the station, turning a three-switch Chapter 1 yard into one obvious sequence and preparing you for simultaneous multi-train routing in Chapters 2 through 4.",
        ],
        tips: [
          "Clear all ten Branch Lines levels at three stars before moving into Twin Express.",
          "Notice how dead-end spurs are often placed right beside straight mainlines to tempt hasty flips.",
          "Check your progress in the Yard Map to revisit any two-star board and shave off spare flips.",
        ],
      },
    ],
  },
  {
    slug: "rail-switch-multi-train-crossings-guide",
    title: "Rail Switch Multi-Train Crossings Guide",
    eyebrow: "Advanced dispatch strategy",
    summary: "Master simultaneous two-to-four train yards, diamond crossings, staggered T+N departures, and the Daily Yard challenge in Rail Switch.",
    readTime: "7 min read",
    ...verifiedGuide("rail-switch-multi-train-crossings-guide", "December 8, 2026"),
    relatedGameSlugs: ["rail-switch"],
    relatedGuideSlugs: ["rail-switch-junction-planning-guide"],
    relatedHub: {
      href: "/categories/brain",
      label: "Brain Games",
    },
    sections: [
      {
        heading: "1. Lock in the most constrained train first on Twin Express yards",
        paragraphs: [
          "Chapter 2 (Levels 11 through 20) puts cyan and amber locomotives on the same 6x6 switchyard at once. Both trains depart when you press Dispatch, and neither can safely enter the other's station or occupy the same tile on the same tick.",
          "Before flipping any junction, identify which locomotive has fewer legal paths to its station. Solve that constrained line first, verify its dashed preview connects cleanly to its matching platform, and then route the second train around the remaining switches.",
        ],
        tips: [
          "Check whether two lines share any switches—a switch entered from its branch side can merge cleanly without blocking another branch.",
          "Verify that both colors show aligned previews (2/2 in the HUD) before your first Dispatch.",
          "Use 2x Speed once your layout is verified to cycle cleanly through multi-train runs.",
        ],
      },
      {
        heading: "2. Read diamond crossings and watch crossing timing",
        paragraphs: [
          "Chapter 3 (Levels 21 through 30) expands the board to 7x7 and introduces metallic diamond crossings bolted with four golden pins. Trains entering a diamond crossing always continue straight across along their current axis—horizontal trains stay horizontal and vertical trains stay vertical.",
          "Because diamond crossings do not turn trains, they act as reliable structural anchors when reading dense 7x7 yards. Just keep collision timing in mind: two locomotives can safely cross the same diamond on different ticks, but if they arrive at the crossing simultaneously, dispatch halts with a collision.",
        ],
        tips: [
          "Count cells from each depot to a shared diamond crossing whenever two trains approach it from perpendicular directions.",
          "If two trains meet at the exact same tick, look for an alternate slightly longer loop or check whether one depot has a delay badge.",
          "Remember that you can also flip switches live while trains are already moving if a complex rescue requires dynamic timing.",
        ],
      },
      {
        heading: "3. Factor in T+N staggered departures on Hard and Expert boards",
        paragraphs: [
          "Several late-game switchyards in Chapters 3 and 4 print a T+1 or T+2 badge inside specific depots. A delayed locomotive waits that many ticks inside its shed after you press Dispatch before rolling onto the mainline.",
          "Staggered departures exist to open safe windows across shared tracks and diamond crossings. When planning a three- or four-train Grand Central board, trace the T+0 express lines first, then confirm that the delayed train clears the crossing safely behind them.",
        ],
        tips: [
          "Spot T+1 and T+2 badges during your initial yard scan so you know which trains launch first.",
          "Use Reset trains after any mid-yard collision so you can refine a single branch without re-flipping the entire 7x7 board.",
          "When four colors (cyan, amber, emerald, and rose) share a Grand Central grid, solve perimeter stations before inner junctions.",
        ],
      },
      {
        heading: "4. Test your consistency on the Daily Yard",
        paragraphs: [
          "Once you are comfortable with twin express lines, diamond crossings, and staggered departures, tap the Daily Yard button at the bottom of the board. Each UTC day selects one deterministic switchyard from Chapters 2 through 4 so every player faces the same dispatch puzzle.",
          "Completing the Daily Yard increments your local streak counter and unlocks a Copy result summary card with your flip count, par target, stars, and a direct link to the exact level.",
        ],
        tips: [
          "Scan all depots, T+N delay badges, and diamond crossings before making your first switch flip on the Daily Yard.",
          "Aim for a zero-crash single-dispatch clear to protect your par rating and three-star badge.",
          "Share your Daily Yard result card with Copy result to challenge friends to match your flip count.",
        ],
      },
    ],
  },
  {
    slug: "orbit-chain-long-link-strategy",
    title: "Orbit Chain Long-Link Strategy: Building 6-Node Nova Jumps",
    eyebrow: "Arcade chain guide",
    summary: "Learn how to weave 8-direction diagonals, control terminal orb placement, and consistently trigger 6-node Nova ×8 shockwaves on the 6x6 Orbit Chain core.",
    readTime: "6 min read",
    ...verifiedGuide("orbit-chain-long-link-strategy", "December 8, 2026"),
    relatedGameSlugs: ["orbit-chain"],
    relatedGuideSlugs: ["orbit-chain-daily-score-mastery"],
    relatedHub: {
      href: "/categories/arcade",
      label: "Arcade Games",
    },
    sections: [
      {
        heading: "1. Understand the three evolution jumps: ×2, ×4 Surge, and ×8 Nova",
        paragraphs: [
          "Every link in Orbit Chain converts your selected matching orbs into a single upgraded orb at the exact cell where your stroke finishes. While a quick 2- or 3-orb link only doubles that number (×2), crossing the four-orb threshold leaps straight to ×4 Surge while refunding +1 move, and reaching six or more orbs triggers a ×8 Nova leap with +2 moves refunded.",
          "That exponential jump changes how you read the 6x6 board. Linking six 4s creates a 32 immediately in one move and gains net +1 move on your energy bar, whereas breaking those same orbs into three separate pairs would cost three moves and never reach 32.",
        ],
        tips: [
          "Count matching neighbors before swiping—if you see three matching orbs, check whether clearing one divider orb first turns it into a 5- or 6-node chain.",
          "Watch the live preview banner above the grid before releasing your pointer to verify whether your stroke hits Surge ×4 or Nova ×8.",
          "Remember that dragging back over the previous orb cleanly undoes the last step mid-stroke.",
        ],
      },
      {
        heading: "2. Use 8-direction diagonals to bridge separated clusters",
        paragraphs: [
          "Unlike strict orthogonal match games, Orbit Chain connects every cell to all eight surrounding neighbors—including all four diagonals. Diagonals are the single biggest tool for turning scattered pairs into 6+ Nova chains.",
          "Whenever two small pockets of matching orbs sit separated by a high-value blocker like a 32 or 64, trace diagonally around the corner of that blocker. The circular inner-orb hitboxes are tuned specifically so diagonal swipes glide cleanly between corners without snagging orthogonal tiles.",
        ],
        tips: [
          "Trace zig-zag diagonal paths around large mid-board orbs to keep your chain alive.",
          "If a swipe feels tight on a desktop trackpad, click orbs step-by-step and press Merge chain (or click the terminal orb once more) to confirm.",
          "Use Hint when the board looks sparse—the built-in search highlights the longest available Surge or Nova path.",
        ],
      },
      {
        heading: "3. Aim the terminal orb next to its future twin",
        paragraphs: [
          "Every chain has two possible directions—you can start at either end and finish at the other. Because the evolved orb spawns on your final cell (before column gravity settles), choosing which end you finish on is just as important as chain length.",
          "Before completing a 4-orb chain of 2s (which evolves into an 8), look for existing 8s nearby. Finish your stroke adjacent to an existing 8, or one row above it if column gravity will drop your new 8 right beside it.",
        ],
        tips: [
          "Reversing the start and end of the exact same chain costs zero extra moves and often sets up an immediate follow-up merge.",
          "Account for gravity: clearing orbs underneath your terminal cell will pull the newly evolved orb downward into that column.",
          "Check the small →N evolution badge displayed on the final orb before releasing.",
        ],
      },
      {
        heading: "4. Detonate Nova shockwaves near low-value clutter",
        paragraphs: [
          "A 6+ Nova chain does more than jump by ×8 and add +2 moves—it unleashes a shockwave around the terminal orb that clears adjacent lower-tier orbs (up to half the evolved orb's value) for bonus points.",
          "Steering a 6-node chain to finish in the middle of trapped 1s and 2s clears dead weight off the core, lets matching upper orbs fall together, and keeps the 6x6 board clean for 128, 256, and 512 chases.",
        ],
        tips: [
          "Aim Nova finishes toward the center 4x4 region where the shockwave touches up to eight surrounding cells.",
          "Never worry about a Nova blast erasing a bigger landmark orb—shockwaves protect higher-value orbs above half the evolved tier.",
          "Chain a Nova finish straight into a 4+ Surge on the fresh drop to push your combo multiplier up toward 5x.",
        ],
      },
    ],
  },
  {
    slug: "orbit-chain-daily-score-mastery",
    title: "Orbit Chain Move Economy and Daily Orbit Score Mastery",
    eyebrow: "High-score arcade guide",
    summary: "Sustain your 20-move energy bar, lock in 5x combo streaks, adapt to high-tier spawn pools, and maximize seeded Daily Orbit runs.",
    readTime: "6 min read",
    ...verifiedGuide("orbit-chain-daily-score-mastery", "December 8, 2026"),
    relatedGameSlugs: ["orbit-chain"],
    relatedGuideSlugs: ["orbit-chain-long-link-strategy"],
    relatedHub: {
      href: "/categories/arcade",
      label: "Arcade Games",
    },
    sections: [
      {
        heading: "1. Treat moves as fuel and stay move-neutral with 4+ chains",
        paragraphs: [
          "Every Orbit Chain session begins with 20 moves and a hard ceiling of 25 moves. A standard 2- or 3-orb link costs 1 full move, which means playing purely short links guarantees your run ends after twenty turns with modest points.",
          "By contrast, every 4- or 5-orb Surge link refunds +1 move (net zero cost), and every 6+ Nova link refunds +2 moves (net +1 move). Think of short links purely as setup tools to clear a single blocking orb—your real goal is living off Surge and Nova refunds so a 20-move run stretches into 45 or 60 high-scoring chains.",
        ],
        tips: [
          "Watch the color of the Moves counter—once it drops below 7 moves, prioritize move-refunding 4+ chains over chasing speculative high-tier setups.",
          "Do not sit at 25/25 moves and waste a +2 Nova refund; spend one setup link to groom a bigger cluster whenever your energy bar is capped.",
          "Track your chains-linked count at the end of each run as a measure of move efficiency.",
        ],
      },
      {
        heading: "2. Protect your 5x combo multiplier during high-value merges",
        paragraphs: [
          "Every consecutive chain of 4 or more orbs raises your active combo multiplier by +1x up to a maximum of 5x. Any 2- or 3-orb link immediately resets that multiplier back to 1x.",
          "Because score scales directly with base orb value × chain length × evolution tier × combo multiplier, firing a 4-orb chain of 32s or 64s at 5x combo can score more in a single turn than ten opening moves combined. Build your 5x streak on abundant low-tier 1s, 2s, and 4s first, then cash in your big high-tier clusters while the multiplier is maxed.",
        ],
        tips: [
          "Use plentiful 1s and 2s to climb from 1x to 4x or 5x before linking your highest-value cluster.",
          "Avoid breaking a 4x or 5x combo on a low-value 2-orb link unless no 4+ chain exists anywhere on the core.",
          "Remember that Hint always prefers 6+ Nova and 4+ Surge paths, making it a quick combo-saver when the board gets dense.",
        ],
      },
      {
        heading: "3. Adapt when the spawn pool upgrades at 32, 128, and 512",
        paragraphs: [
          "Orbit Chain automatically upgrades incoming orb weights as your Peak Orb climbs. Early drops consist of 1s, 2s, and 4s; crossing Peak 32 introduces 8s; Peak 128 reduces 1s heavily; and crossing Peak 512 retires 1s completely while spawning 2s, 4s, 8s, and 16s.",
          "This adaptive curve rewards pushing your first 32 and 128 early. Once 1s stop spawning at 512, leftover stray 1s at the bottom of the grid can no longer be paired with fresh drops, so clear or Nova-blast lingering 1s before crossing that milestone.",
        ],
        tips: [
          "Sweep remaining 1s off the bottom rows once your Peak Orb reaches 256 so they do not clog the late-game board.",
          "If a dense late-game board ever runs out of adjacent matches, Orbit Chain automatically shuffles the core without costing a move.",
          "Use the higher spawn tiers after Peak 128 to build massive 8-orb and 16-orb chains rapidly.",
        ],
      },
      {
        heading: "4. Optimize seeded openings on the Daily Orbit",
        paragraphs: [
          "Switching to Daily Orbit locks the 6x6 core and every subsequent falling orb to the current UTC date seed. Every player worldwide sees the exact same opening geometry and drop sequence, turning high-score optimization into a repeatable arcade craft.",
          "You can replay the Daily Orbit as many times as you like to test different opening routes—whether clearing the left column first unlocks an early 6-node Nova or whether banking a 5x combo through the mid-game yields a higher personal best—then share your best run with Copy result.",
        ],
        tips: [
          "Finish at least one Daily Orbit run each UTC day to keep your local Daily Streak alive.",
          "On a replay, pay attention to which early 4+ chain preserves the cleanest cluster of 4s and 8s in the center rows.",
          "Use Copy result at the end of a strong Daily Orbit to share your exact score, peak orb, and longest chain.",
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string) {
  return guides.find((guide) => guide.slug === slug) ?? null;
}
