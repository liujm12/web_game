import type { PatrolEscapeLevel, PatrolEscapeVehicle } from "@/lib/patrol-escape";

const police: PatrolEscapeVehicle = {
  id: "police",
  label: "Police escape car",
  row: 2,
  col: 0,
  length: 2,
  orientation: "horizontal",
  color: "police",
};

function level(
  id: number,
  title: string,
  difficulty: PatrolEscapeLevel["difficulty"],
  par: number,
  vehicles: PatrolEscapeVehicle[],
): PatrolEscapeLevel {
  return { id, title, difficulty, par, vehicles: [{ ...police }, ...vehicles] };
}

function masterLevel(title: string, vehicles: PatrolEscapeVehicle[]): PatrolEscapeLevel {
  return {
    id: 0,
    title,
    difficulty: "Master",
    par: 0,
    vehicles: [{ ...police, col: 4 }, ...vehicles],
  };
}

const patrolEscapeLevelTemplates: PatrolEscapeLevel[] = [
  level(1, "First Call", "Easy", 5, [
    { id: "gate-van", label: "Blue gate van", row: 1, col: 2, length: 2, orientation: "vertical", color: "blue" },
    { id: "taxi-a", label: "Amber taxi", row: 0, col: 3, length: 2, orientation: "horizontal", color: "amber" },
    { id: "sedan-a", label: "Green sedan", row: 4, col: 0, length: 2, orientation: "horizontal", color: "green" },
  ]),
  level(2, "Lower Deck", "Easy", 5, [
    { id: "gate-van", label: "Blue gate van", row: 2, col: 3, length: 2, orientation: "vertical", color: "blue" },
    { id: "taxi-a", label: "Amber taxi", row: 0, col: 0, length: 2, orientation: "horizontal", color: "amber" },
    { id: "truck-a", label: "Slate truck", row: 5, col: 1, length: 3, orientation: "horizontal", color: "slate" },
  ]),
  level(3, "Twin Barriers", "Easy", 7, [
    { id: "gate-van", label: "Blue gate van", row: 1, col: 2, length: 2, orientation: "vertical", color: "blue" },
    { id: "gate-taxi", label: "Amber gate taxi", row: 2, col: 4, length: 2, orientation: "vertical", color: "amber" },
    { id: "sedan-a", label: "Green sedan", row: 5, col: 0, length: 2, orientation: "horizontal", color: "green" },
  ]),
  level(4, "Long Shift", "Medium", 8, [
    { id: "gate-truck", label: "Blue gate truck", row: 0, col: 2, length: 3, orientation: "vertical", color: "blue" },
    { id: "gate-van", label: "Rose gate van", row: 1, col: 5, length: 2, orientation: "vertical", color: "rose" },
    { id: "sedan-a", label: "Green sedan", row: 4, col: 3, length: 2, orientation: "horizontal", color: "green" },
  ]),
  level(5, "Roof Block", "Medium", 7, [
    { id: "gate-van", label: "Blue gate van", row: 1, col: 2, length: 2, orientation: "vertical", color: "blue" },
    { id: "roof-car", label: "Amber roof car", row: 0, col: 1, length: 2, orientation: "horizontal", color: "amber" },
    { id: "sedan-a", label: "Green sedan", row: 4, col: 1, length: 2, orientation: "horizontal", color: "green" },
  ]),
  level(6, "Basement Block", "Medium", 8, [
    { id: "gate-van", label: "Blue gate van", row: 2, col: 3, length: 2, orientation: "vertical", color: "blue" },
    { id: "floor-car", label: "Violet floor car", row: 4, col: 2, length: 2, orientation: "horizontal", color: "violet" },
    { id: "taxi-a", label: "Amber taxi", row: 0, col: 3, length: 2, orientation: "horizontal", color: "amber" },
  ]),
  level(7, "Split Detail", "Hard", 10, [
    { id: "gate-left", label: "Blue left van", row: 1, col: 2, length: 2, orientation: "vertical", color: "blue" },
    { id: "gate-right", label: "Rose right van", row: 2, col: 4, length: 2, orientation: "vertical", color: "rose" },
    { id: "roof-car", label: "Amber roof car", row: 0, col: 1, length: 2, orientation: "horizontal", color: "amber" },
    { id: "floor-car", label: "Green floor car", row: 4, col: 3, length: 2, orientation: "horizontal", color: "green" },
  ]),
  level(8, "Three Lanes", "Hard", 10, [
    { id: "gate-a", label: "Blue gate van", row: 1, col: 2, length: 2, orientation: "vertical", color: "blue" },
    { id: "gate-b", label: "Amber gate van", row: 2, col: 3, length: 2, orientation: "vertical", color: "amber" },
    { id: "gate-c", label: "Green gate van", row: 1, col: 5, length: 2, orientation: "vertical", color: "green" },
    { id: "floor-car", label: "Violet floor car", row: 4, col: 2, length: 2, orientation: "horizontal", color: "violet" },
  ]),
  level(9, "Boxed In", "Hard", 12, [
    { id: "gate-a", label: "Blue gate van", row: 1, col: 2, length: 2, orientation: "vertical", color: "blue" },
    { id: "gate-b", label: "Rose gate truck", row: 0, col: 4, length: 3, orientation: "vertical", color: "rose" },
    { id: "roof-car", label: "Amber roof car", row: 0, col: 1, length: 2, orientation: "horizontal", color: "amber" },
    { id: "floor-car", label: "Green floor truck", row: 4, col: 1, length: 3, orientation: "horizontal", color: "green" },
  ]),
  level(10, "Cross Traffic", "Expert", 14, [
    { id: "gate-a", label: "Blue gate truck", row: 0, col: 2, length: 3, orientation: "vertical", color: "blue" },
    { id: "gate-b", label: "Amber gate van", row: 2, col: 4, length: 2, orientation: "vertical", color: "amber" },
    { id: "floor-car", label: "Green floor car", row: 4, col: 3, length: 2, orientation: "horizontal", color: "green" },
    { id: "lower-car", label: "Violet lower car", row: 5, col: 0, length: 3, orientation: "horizontal", color: "violet" },
  ]),
  level(11, "Night Convoy", "Expert", 15, [
    { id: "gate-a", label: "Blue gate van", row: 1, col: 2, length: 2, orientation: "vertical", color: "blue" },
    { id: "gate-b", label: "Rose gate van", row: 2, col: 3, length: 2, orientation: "vertical", color: "rose" },
    { id: "gate-c", label: "Amber gate van", row: 1, col: 5, length: 2, orientation: "vertical", color: "amber" },
    { id: "roof-car", label: "Slate roof car", row: 0, col: 1, length: 2, orientation: "horizontal", color: "slate" },
    { id: "floor-car", label: "Green floor car", row: 4, col: 2, length: 2, orientation: "horizontal", color: "green" },
  ]),
  level(12, "Final Dispatch", "Expert", 18, [
    { id: "gate-a", label: "Blue gate truck", row: 0, col: 2, length: 3, orientation: "vertical", color: "blue" },
    { id: "gate-b", label: "Rose gate van", row: 2, col: 3, length: 2, orientation: "vertical", color: "rose" },
    { id: "gate-c", label: "Amber gate truck", row: 0, col: 5, length: 3, orientation: "vertical", color: "amber" },
    { id: "floor-car", label: "Green floor truck", row: 4, col: 2, length: 3, orientation: "horizontal", color: "green" },
    { id: "lower-car", label: "Violet lower car", row: 5, col: 0, length: 2, orientation: "horizontal", color: "violet" },
  ]),
  masterLevel("Dense Alpha", [
    { id: "a-v1", label: "Blue tower truck", row: 0, col: 0, length: 3, orientation: "vertical", color: "blue" },
    { id: "a-v2", label: "Amber north van", row: 0, col: 1, length: 2, orientation: "vertical", color: "amber" },
    { id: "a-h1", label: "Green roof car", row: 0, col: 2, length: 2, orientation: "horizontal", color: "green" },
    { id: "a-v3", label: "Rose center truck", row: 1, col: 2, length: 3, orientation: "vertical", color: "rose" },
    { id: "a-v4", label: "Violet gate van", row: 1, col: 3, length: 2, orientation: "vertical", color: "violet" },
    { id: "a-h2", label: "Slate west car", row: 3, col: 0, length: 2, orientation: "horizontal", color: "slate" },
    { id: "a-h3", label: "Amber middle truck", row: 4, col: 1, length: 3, orientation: "horizontal", color: "amber" },
    { id: "a-v5", label: "Green east truck", row: 3, col: 5, length: 3, orientation: "vertical", color: "green" },
    { id: "a-h4", label: "Blue floor truck", row: 5, col: 0, length: 3, orientation: "horizontal", color: "blue" },
  ]),
  masterLevel("Crossroad Vault", [
    { id: "b-v1", label: "Rose west truck", row: 0, col: 0, length: 3, orientation: "vertical", color: "rose" },
    { id: "b-h1", label: "Amber north car", row: 0, col: 1, length: 2, orientation: "horizontal", color: "amber" },
    { id: "b-h2", label: "Blue roof car", row: 0, col: 3, length: 2, orientation: "horizontal", color: "blue" },
    { id: "b-v2", label: "Green center van", row: 1, col: 2, length: 2, orientation: "vertical", color: "green" },
    { id: "b-v3", label: "Violet east truck", row: 0, col: 5, length: 3, orientation: "vertical", color: "violet" },
    { id: "b-h3", label: "Slate mid car", row: 3, col: 0, length: 2, orientation: "horizontal", color: "slate" },
    { id: "b-v4", label: "Amber south van", row: 3, col: 3, length: 2, orientation: "vertical", color: "amber" },
    { id: "b-h4", label: "Rose floor truck", row: 5, col: 1, length: 3, orientation: "horizontal", color: "rose" },
    { id: "b-h5", label: "Green lower car", row: 4, col: 4, length: 2, orientation: "horizontal", color: "green" },
  ]),
  masterLevel("Convoy Spire", [
    { id: "c-h1", label: "Blue north car", row: 0, col: 0, length: 2, orientation: "horizontal", color: "blue" },
    { id: "c-v1", label: "Amber mid van", row: 0, col: 2, length: 2, orientation: "vertical", color: "amber" },
    { id: "c-h2", label: "Rose roof car", row: 0, col: 3, length: 2, orientation: "horizontal", color: "rose" },
    { id: "c-v2", label: "Violet east truck", row: 0, col: 5, length: 3, orientation: "vertical", color: "violet" },
    { id: "c-v3", label: "Green west van", row: 3, col: 0, length: 2, orientation: "vertical", color: "green" },
    { id: "c-h3", label: "Slate cross car", row: 3, col: 1, length: 2, orientation: "horizontal", color: "slate" },
    { id: "c-v4", label: "Blue lane van", row: 3, col: 3, length: 2, orientation: "vertical", color: "blue" },
    { id: "c-v5", label: "Rose gate van", row: 3, col: 4, length: 2, orientation: "vertical", color: "rose" },
    { id: "c-h4", label: "Amber floor truck", row: 5, col: 0, length: 3, orientation: "horizontal", color: "amber" },
    { id: "c-h5", label: "Green curb car", row: 5, col: 3, length: 2, orientation: "horizontal", color: "green" },
  ]),
  masterLevel("Freight Yard", [
    { id: "d-v1", label: "Slate west truck", row: 0, col: 0, length: 3, orientation: "vertical", color: "slate" },
    { id: "d-h1", label: "Blue roof truck", row: 0, col: 1, length: 3, orientation: "horizontal", color: "blue" },
    { id: "d-v2", label: "Amber center truck", row: 1, col: 3, length: 3, orientation: "vertical", color: "amber" },
    { id: "d-v3", label: "Rose east truck", row: 0, col: 5, length: 3, orientation: "vertical", color: "rose" },
    { id: "d-v4", label: "Violet west van", row: 3, col: 1, length: 2, orientation: "vertical", color: "violet" },
    { id: "d-h2", label: "Green mid car", row: 3, col: 4, length: 2, orientation: "horizontal", color: "green" },
    { id: "d-h3", label: "Blue floor truck", row: 5, col: 0, length: 3, orientation: "horizontal", color: "blue" },
    { id: "d-h4", label: "Amber curb car", row: 4, col: 3, length: 2, orientation: "horizontal", color: "amber" },
  ]),
  level(17, "Midtown Loop", "Medium", 9, [
    { id: "m-v1", label: "Blue west truck", row: 0, col: 2, length: 3, orientation: "vertical", color: "blue" },
    { id: "m-h1", label: "Amber roof car", row: 0, col: 3, length: 2, orientation: "horizontal", color: "amber" },
    { id: "m-v2", label: "Rose east van", row: 1, col: 4, length: 2, orientation: "vertical", color: "rose" },
    { id: "m-v3", label: "Green curb van", row: 2, col: 5, length: 2, orientation: "vertical", color: "green" },
    { id: "m-h2", label: "Violet cross truck", row: 4, col: 1, length: 3, orientation: "horizontal", color: "violet" },
    { id: "m-h3", label: "Slate lower car", row: 5, col: 3, length: 2, orientation: "horizontal", color: "slate" },
  ]),
  level(18, "Uptown Grid", "Hard", 12, [
    { id: "u-v1", label: "Amber west van", row: 0, col: 0, length: 2, orientation: "vertical", color: "amber" },
    { id: "u-h1", label: "Green roof car", row: 0, col: 1, length: 2, orientation: "horizontal", color: "green" },
    { id: "u-v2", label: "Blue center truck", row: 0, col: 3, length: 3, orientation: "vertical", color: "blue" },
    { id: "u-v3", label: "Rose east truck", row: 1, col: 5, length: 3, orientation: "vertical", color: "rose" },
    { id: "u-h2", label: "Slate mid car", row: 3, col: 1, length: 2, orientation: "horizontal", color: "slate" },
    { id: "u-v4", label: "Violet south van", row: 3, col: 4, length: 2, orientation: "vertical", color: "violet" },
    { id: "u-h3", label: "Amber floor truck", row: 5, col: 0, length: 3, orientation: "horizontal", color: "amber" },
  ]),
];

const districtNames = [
  "Harbor",
  "Midtown",
  "Riverside",
  "Market",
  "Station",
  "Parkside",
  "Old Town",
  "Airport",
  "Hillcrest",
  "West End",
];

const missionNames = [
  "Dispatch",
  "Detour",
  "Gridlock",
  "Crossing",
  "Night Shift",
  "Roadblock",
  "Rush Hour",
  "Convoy",
  "Clearance",
  "Breakout",
];

const masterTitles = [
  "Terminal Lock",
  "Midnight Grid",
  "Command Block",
  "Harbor Siege",
  "Downtown Knot",
  "Convoy Trap",
  "Station Maze",
  "Eastside Lock",
  "Airport Standstill",
  "Market Deadlock",
  "Bridge Closure",
  "Tunnel Tangle",
  "Central Jam",
  "Nightwatch Grid",
  "Cross-Town Lock",
  "Dispatch Maze",
  "Patrol Deadlock",
  "Metro Standstill",
  "Final Roadblock",
  "Master Clearance",
];

function difficultyForLevel(id: number): PatrolEscapeLevel["difficulty"] {
  if (id <= 20) return "Easy";
  if (id <= 45) return "Medium";
  if (id <= 75) return "Hard";
  if (id <= 100) return "Expert";
  return "Master";
}

type EncodedLevel = readonly [templateIndex: number, positions: string, par: number];

const encodedLevels: readonly EncodedLevel[] = [
  [0,"20120340",5],[2,"20420453",4],[10,"203233450340",4],[2,"20320450",4],[7,"2002330541",4],[1,"20130153",5],[7,"2102132541",5],[1,"21130253",5],[9,"2022044353",5],[6,"2114410301",5],
  [8,"2012340240",6],[10,"201213050042",6],[0,"20120142",6],[6,"2022340441",6],[10,"202223050144",6],[7,"2042132543",6],[9,"2012044052",7],[6,"2242240344",5],[7,"2022234541",7],[6,"2012140340",7],
  [16,"22044431201002",7],[10,"200012325101",7],[16,"20235225014031",7],[11,"221415204302",7],[16,"21053000230152",7],[11,"203324120330",7],[17,"2040323105110401",7],[11,"201533315303",7],[16,"20245430330350",7],[11,"201514310043",7],
  [9,"2022044051",7],[16,"20140213413111",8],[17,"2124322005544101",8],[16,"20243042405304",8],[11,"212310255331",8],[17,"2130410433101301",8],[16,"21131014250143",9],[17,"2022512423041510",9],[16,"22045441201044",9],[15,"212311153034310054",9],
  [17,"2015103224131201",10],[16,"20034324041054",10],[17,"2022501305024410",10],[16,"20140122054212",11],[15,"212310143042015303",11],[16,"21035230103242",11],[13,"21304352351354010341",11],[17,"2105320310441453",11],[13,"20300043140533325154",11],[15,"211452250332011040",11],
  [17,"2025310423021250",11],[13,"20300110232551054212",12],[17,"2243540430011131",12],[16,"20034215143201",12],[17,"2025023012520542",12],[16,"20221024045344",12],[15,"212043320524110150",12],[13,"21314253150301141032",13],[17,"2033041214544101",13],[13,"20150011223153244304",13],
  [15,"203253053103443300",13],[13,"21053253310451401043",13],[14,"2011005231140430330144",13],[15,"200502221324531000",14],[17,"2141543004520142",14],[14,"2134135320143202414304",14],[13,"21151344333000245341",14],[17,"2113533204003510",14],[13,"20323444330510310250",14],[15,"200411053322024050",15],
  [14,"2040135004225200153344",15],[17,"2042433114042510",15],[14,"2054224114403015331003",15],[15,"201352151401034330",15],[17,"2231441500324301",15],[15,"203110140523025243",15],[14,"2004310012433315145044",15],[17,"2015130235430150",15],[13,"21150400400344245211",15],[15,"211401153133541044",15],
  [14,"2150244415000420433112",16],[17,"2002520305333042",16],[14,"2211425415331340000344",16],[15,"210442032015335101",16],[14,"2034450402414323155210",16],[15,"211450103532120243",16],[14,"2054335104251140000144",17],[13,"22054244000412405234",17],[15,"201353250412410031",17],[14,"2000451403425340123243",17],
  [15,"213311050430500144",17],[13,"21103143350311415300",17],[14,"2131453304411210404253",17],[11,"200203054052",17],[14,"2032423405120130004354",18],[13,"20050334402213235143",18],[15,"210453051041113343",18],[12,"20152202042312513043",19],[15,"211051051340340142",19],[12,"20304102141242312553",19],
  [12,"21102444233200500511",27],[12,"22150130004243531402",32],[13,"20155344322303141101",20],[14,"2004405315221223140141",23],[15,"202453052340033011",22],
  [12,"20134053240102300541",22],[13,"22040111412034324353",22],[14,"2033451312014231440251",24],[15,"202551023044314100",24],[12,"20053253134044101400",25],
  [13,"20301432350342415204",28],[14,"2032024215240331445013",24],[15,"212351200532340013",27],[13,"22114353250450320033",28],[14,"2002255013124342143004",28],
  [15,"210053042542113201",27],[13,"20330450341241300013",28],[14,"2112055304203400320144",28],[12,"20134010044253012530",32],[15,"202430231542541200",32],
];

function decodeLevel([templateIndex, positions, par]: EncodedLevel, index: number): PatrolEscapeLevel {
  const id = index + 1;
  const template = patrolEscapeLevelTemplates[templateIndex];
  const vehicles = template.vehicles.map((vehicle, vehicleIndex) => ({
    ...vehicle,
    row: Number(positions[vehicleIndex * 2]),
    col: Number(positions[vehicleIndex * 2 + 1]),
  }));

  return {
    id,
    title: id === 1
      ? "First Call"
      : id > 100
        ? masterTitles[id - 101]
        : `${districtNames[(id - 1) % districtNames.length]} ${missionNames[Math.floor((id - 1) / districtNames.length)]}`,
    difficulty: difficultyForLevel(id),
    par,
    vehicles,
  };
}

export const patrolEscapeLevels: PatrolEscapeLevel[] = encodedLevels.map(decodeLevel);
