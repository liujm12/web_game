import type {
  SignalRelayDifficulty,
  SignalRelayLevel,
  SignalTile,
} from "@/lib/signal-relay";

function decodeSignalTile(ch: string): SignalTile {
  switch (ch) {
    case ".":
      return { type: "empty" };
    case "#":
      return { type: "wall" };
    case "^":
      return { type: "emitter", dir: 0, color: "cyan" };
    case ">":
      return { type: "emitter", dir: 1, color: "cyan" };
    case "v":
      return { type: "emitter", dir: 2, color: "cyan" };
    case "<":
      return { type: "emitter", dir: 3, color: "cyan" };
    case "N":
      return { type: "emitter", dir: 0, color: "amber" };
    case "E":
      return { type: "emitter", dir: 1, color: "amber" };
    case "S":
      return { type: "emitter", dir: 2, color: "amber" };
    case "W":
      return { type: "emitter", dir: 3, color: "amber" };
    case "c":
      return { type: "receiver", color: "cyan" };
    case "a":
      return { type: "receiver", color: "amber" };
    case "/":
      return { type: "mirror", orientation: 0 };
    case "\\":
      return { type: "mirror", orientation: 1 };
    case "f":
      return { type: "mirror", orientation: 0, locked: true };
    case "b":
      return { type: "mirror", orientation: 1, locked: true };
    case "p":
      return { type: "splitter", orientation: 0 };
    case "q":
      return { type: "splitter", orientation: 1 };
    case "C":
      return { type: "filter", color: "cyan" };
    case "A":
      return { type: "filter", color: "amber" };
    default:
      throw new Error(`Unknown Signal Relay tile symbol: ${ch}`);
  }
}

type EncodedSignalLevel = readonly [
  size: 6 | 7,
  difficulty: SignalRelayDifficulty,
  par: number,
  title: string,
  grid: string,
];

const encodedSignalLevels: readonly EncodedSignalLevel[] = [
  // Chapter 1: First Light (Levels 1-15, Easy, 6x6, Par 2->4)
  [6, "Easy", 2, "First Spark", "......>.../...#......#...c..\\......."],
  [6, "Easy", 2, "Corner Bounce", ".............\\...<......c\\..#....##."],
  [6, "Easy", 2, "Clean Angle", "...\\./..#....c.../..........##...^#."],
  [6, "Easy", 3, "Southbound Trace", "#...v##..#........c..../..../\\.#...."],
  [6, "Easy", 3, "Inner Fold", "#.................//...././.#..c^.#."],
  [6, "Easy", 3, "Long Corridor", "v.#.#...............\\..c/.\\.....#..#"],
  [6, "Easy", 3, "North Relay", "#.#c......#......../.\\#..//.#...^..."],
  [6, "Easy", 3, "Wall Bypass", "\\./##.............../..<......c#...."],
  [6, "Easy", 3, "Lower Return", "..v#...#.#c....#........./..\\../\\..."],
  [6, "Easy", 4, "Four-Point Arc", "\\../#.//..........#....#.......^#c#."],
  [6, "Easy", 4, "Perimeter Loop", "/.../....#...#.......\\.<c#......./\\."],
  [6, "Easy", 4, "Westward Zig", "\\....<.\\..c./\\..#.........##...#...."],
  [6, "Easy", 4, "Pocket Mirror", ".\\/v.#c/.....#....../\\....#......##."],
  [6, "Easy", 4, "Glass Detour", "#..\\./\\....\\.#......#...c........^.."],
  [6, "Easy", 4, "Final Warmup", "..v......#..c..../....#...\\./.#.#./\\"],

  // Chapter 2: Prism Split (Levels 16-30, Medium, 6x6, Par 4->6)
  [6, "Medium", 4, "Twin Signal", "...#...c...#c./..../..q<...#....\\.\\."],
  [6, "Medium", 4, "Forked Line", ".#c##..\\/....//.........>.q.c#......"],
  [6, "Medium", 4, "Branching Beam", "...vc#\\..q../...\\......#...\\c......#"],
  [6, "Medium", 4, "Split Current", "#.\\.c.\\.p.........\\.../.#....#.#^.c."],
  [6, "Medium", 4, "Parallel Bus", "......c.#...\\/...#./.q.<......#c.\\.."],
  [6, "Medium", 5, "Prism Junction", "c.../#.cq..<.#..//../../##.........."],
  [6, "Medium", 5, "Crossed Arms", "c...c.//.#..>q./.#............#..\\\\."],
  [6, "Medium", 5, "South Divider", ".#.v......\\c#..p\\..#.//..........#\\c"],
  [6, "Medium", 5, "Triple Tap", ".......#.\\p<....pc....//##.c...c...\\"],
  [6, "Medium", 5, "Three-Node Bus", ".#.//......#..#./c......c.qp.#.c\\^.."],
  [6, "Medium", 6, "Cascade Prism", "..c.v#cc....../\\.#......./.pq./...\\#"],
  [6, "Medium", 6, "Mirror Web", "c......\\q..<\\\\p.c.#\\\\#...c...#...#.."],
  [6, "Medium", 6, "Crystal Array", "\\..//c//...#.q..qc.....#...c..#^...."],
  [6, "Medium", 6, "Split Matrix", ".c.#.....#\\/.....c>q..q\\...\\.\\#..c#."],
  [6, "Medium", 6, "Full Bus", "cv.\\c#..#.#..............p..pc\\\\./\\."],

  // Chapter 3: Locked Grid (Levels 31-45, Hard, 7x7, Par 6->8)
  [7, "Hard", 6, "Fixed Anchor", "....c..........c..../\\.....\\.#.#.../..q.q<##.\\fc."],
  [7, "Hard", 6, "Bolted Relay", ".c\\./.#..\\b.....\\..c../pp..#.........#.c.#...^..#"],
  [7, "Hard", 6, "Rigid Spine", "...vc/...#....\\.cpp.c.#......##b./#/...\\...#....."],
  [7, "Hard", 6, "Circuit Vault", "..##v...c.....\\.q.p.../\\......\\...cc./.f...#....#"],
  [7, "Hard", 6, "Static Prism", ".\\..../......c\\....q<./...q#..#....\\...cbc.#.#.#."],
  [7, "Hard", 7, "Locked Corner", ".\\./fcc#.#\\p\\\\...#q\\.#......#........#.....c..^.."],
  [7, "Hard", 7, "Grid Conduit", "##........#...c./.#..>.q..p\\\\....\\c.c..../b.....\\"],
  [7, "Hard", 7, "Steel Reflector", "....\\./..##....#...#.c/...#.......c./p..q<../.\\bc"],
  [7, "Hard", 7, "Dual Lock", "c#\\...//pp###.c................#......\\..f/f^/.c#"],
  [7, "Hard", 7, "Anchor Chain", "\\....c#\\bc..........#.......fp.q..<.c...../\\/\\#.#"],
  [7, "Hard", 8, "Quad Relay", "c#..v...#.#.fc......#.......b..qq..c\\.q..#//c\\/\\."],
  [7, "Hard", 8, "Fourfold Grid", "c./v..#c#...../..q.#.../...b.c/....#fpp.#.#c./..\\"],
  [7, "Hard", 8, "Optical Trunk", "......#..c.c...c.///.>..qpqbf.....\\...#.##c.\\.\\.."],
  [7, "Hard", 8, "Deep Backplane", "#..v...c...../..#.\\.\\.....#./b.pqp/cb.\\#c.....#.c"],
  [7, "Hard", 8, "Master Conduit", "c..vc./.##ppp\\b..\\...#../.\\..#...#..../..c.c..f#."],

  // Chapter 4: Dual Spectrum (Levels 46-60, Expert, 7x7, Par 8->10)
  [7, "Expert", 8, "Split Spectrum", "..C.#S....#c.a..q.\\/\\\\.....b/....c.>.q...\\.#....."],
  [7, "Expert", 8, "Cyan Gate", "#C\\.../.q\\c.#c\\p....<......./..fa/...#...#.....N."],
  [7, "Expert", 8, "Crossed Bands", "..f/v.#............#.c...../E/..pc....ap.\\#/\\.C##"],
  [7, "Expert", 8, "Amber Horizon", "a/c...b.//#...E.\\......q...\\.\\p.....C.#....c^.#.."],
  [7, "Expert", 8, "Phase Barrier", "##.f/\\c>...qqC.c.\\.........#....\\./a.....\\.#..N.."],
  [7, "Expert", 9, "Prism Crossover", ".C..#.....\\./..qp\\#..\\.\\....c..a..#E.b....#^/\\.c#"],
  [7, "Expert", 9, "Chromatic Lock", "#vf/..#......c.p.../....../\\..a.....p//../#Cc...N"],
  [7, "Expert", 9, "Twin Filters", "#...c#...#.C\\/........c....\\E../pp<..#.\\A/...b\\.a"],
  [7, "Expert", 9, "Dual Optics", "#.c.\\/#a..Ap.Wa...../...##/\\\\....q<c....C#../..f."],
  [7, "Expert", 9, "Spectrum Mesh", ".a./#c.........cC.b..Ep/./p.\\\\...../.A\\#...#a..^."],
  [7, "Expert", 10, "Harmonic Core", ".c.../.\\...//ba\\.cA.C>q....\\#\\...a##/..p.W.....#."],
  [7, "Expert", 10, "Crossfire Lens", "#..#va/a/\\..A\\./p...W#c.......\\.q....C#....b\\c\\.#"],
  [7, "Expert", 10, "Double Aperture", "...\\.c.#.cb/..Ep./.....././..A/Cp.<a....\\.a\\#...#"],
  [7, "Expert", 10, "Quantum Bus", "..\\/.a/a.\\q.A\\c.C.q.<#....#.\\.....bc....#..#.N/.\\"],
  [7, "Expert", 10, "Full Spectrum", "\\/#aS#acC\\..Af\\p/.q##..#..../....c.........^./\\.."],
];

export const signalRelayLevels: SignalRelayLevel[] = encodedSignalLevels.map(
  ([size, difficulty, par, title, grid], index) => ({
    id: index + 1,
    title,
    difficulty,
    size,
    par,
    tiles: Array.from(grid).map(decodeSignalTile),
  }),
);
