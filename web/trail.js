// The short path and the full journal use the same equipment and illustrations.
const english = {
  atlas: "Atlas",
  startGear: "Starter",
  sampleAttack: "Suggested",
  trial: "First drill",
  moveNames: {"charge": "Charge", "swing": "Strike", "advance": "Move & strike", "roll": "Roll away", "cut": "Slash", "follow": "Follow up", "demon": "Demon Mode", "flurry": "Quick hits", "step": "Dodge", "guard": "Block", "thrust": "Thrust", "shell": "Fire a shell", "axe": "Axe strike", "morph": "Switch mode", "note": "Play a note", "song": "Perform", "aim": "Aim", "arrow": "Shoot arrow", "shot": "Fire"},
  benefits: {
    "Focus": "Shortens charge time or helps fill your weapon gauge faster.",
    "Guard": "You lose less stamina and get pushed back less when blocking.",
    "Stamina Thief": "Some of your hits tire the monster faster.",
    "Charge Up": "Charged hammer hits deal more damage and build up more stun.",
    "Power Prolonger": "Your weapon stays powered up for longer.",
    "Opening Shot": "Reload faster and hit harder with a full magazine."
},
  need: "What do you need today?",
  findPath: "Help me choose a weapon",
  shieldPath: "I take too much damage",
  clockPath: "My hunts take too long",
  beastPath: "I’m stuck on a monster",
  forgePath: "What should I upgrade?",
  nextMove: "Continue",
  restart: "Start over",
  restartTitle: "Start Camp over?",
  restartInfo: "Choose your weapon, story milestone and monster again. Your settings and Hunter Journal will stay as they are.",
  cancelReset: "Cancel",
  practicePath: "I know my weapon · Start training",
  progressPath: "Review my last hunt",
  now: "Try this first",
  after: "On your next hunt",
  holdOn: "Keep your gear if the story is going smoothly. If hunts drag, check the weapon below before replacing armor.",
  keepFirst: "If you are progressing comfortably, keep your gear. Otherwise choose your weapon type to see one upgrade goal.",
  oneGoal: "One weapon to work toward",
  compareStart: "Weapon attack at the Smithy",
  notDamage: "This number rates the weapon, not a single hit. Damage depends on the move and where it lands.",
  gain: "The suggested weapon has {n} more Attack than the starter.",
  loss: "The suggested weapon has {n} less Attack than the starter.",
  equalPower: "Both weapons have the same Attack.",
  whyAttack: "How does Attack display work?",
  coefficient: "The game multiplies base Attack by a number specific to each weapon type for display. Compare weapons of the same type.",
  displayPath: "To match the game, check Options › Game Settings › Weapon Attack Power Display. Without coefficient shows base Attack. Neither setting changes damage.",
  attackHelp: "Capcom: Attack display",
  buildIt: "How do I craft it?",
  atForge: "At the Smithy, follow this branch. Skip any steps you have already made.",
  from: "Upgrade from",
  forgeNow: "Forge",
  zenny: "z",
  haveIt: "Already in your imported equipment. Try equipping it before crafting another.",
  locked: "Recipe locked? Keep playing with your current gear or check the temporary option.",
  drillGuide: "Follow the buttons",
  drillNext: "Next move",
  drillEnd: "End practice",
  drillHint: "Try the highlighted move in the game, then advance here.",
  seeMap: "Show the parts diagram",
  backGear: "Back to the Smithy",
  backHunt: "Back to the hunt",
  backStep: "Back to my last step",
  quick: "3 questions · No weapon names needed",
  simple: "Camp",
  full: "Hunter’s Journal",
  view: "Guide view",
  badge: "Windward Plains  /  Base Camp",
  ask: "How’s the story going?",
  sub: "Pick what happened on your last hunt. One step is enough for now.",
  start: "I’m just getting started",
  slow: "The hunt takes too long",
  hurt: "I keep fainting",
  fine: "I’m doing fine. Do I need new gear?",
  monster: "Help me with one monster",
  back: "Back to camp",
  explain: "Why this helps",
  startTitle: "Learn one safe attack",
  startDo:
    "At Windward Plains Base Camp, visit the Training Area. Try a short attack, then move out of reach. Take that move into your next story hunt.",
  startWhy:
    "A build just means the gear you wear together. You can learn your weapon before you worry about matching a whole set.",
  startTest:
    "Can you hit and get away before the next swing? That’s enough. Keep going.",
  slowTitle: "Check your weapon first",
  slowDo:
    "At the Smithy, find the weapon you use in the upgrade tree. Look one step ahead. If the next upgrade is available and suits your play, try it before replacing your armor.",
  slowWhy:
    "Story progress doesn’t upgrade your weapon for you. If there’s no upgrade yet, aim for an exposed weak spot instead of hitting the hardest part.",
  slowTest:
    "Try the same monster again. If you’re landing more hits but the hunt still drags, check where you’re hitting.",
  hurtTitle: "Upgrade one piece you wear",
  hurtDo:
    "At the Smithy, open Forge/Upgrade Armor. Check the defense of your equipped pieces. Preview an upgrade with Armor Spheres on a weaker piece you plan to keep.",
  hurtWhy:
    "Upgrading raises defense without replacing the piece. If one elemental attack is the problem, check your resistance to that element too.",
  hurtTest:
    "Eat at camp, then retry. If one move keeps catching you, spend a moment watching for it before you attack.",
  fineTitle: "Keep your gear and enjoy the story",
  fineDo:
    "No need to farm a new set just because another recipe appeared. Take the next story quest with what you have.",
  fineWhy:
    "New gear trades skills for other benefits. A piece that helps your play style can be worth keeping. Compare before you spend materials.",
  fineTest:
    "Check in again if fights drag, hits start knocking you out, or you reach High Rank.",
  weapon: "A move for my weapon",
  choose: "Choose your weapon",
  what: "Not sure? Check the weapon type on your equipment screen. You can skip this.",
  example: "Show me a gear goal",
  stage: "How far have you got?",
  phase0: "First hunts · Low Rank",
  phase1: "Later in Low Rank",
  phase2: "Just unlocked High Rank",
  phase3: "Late High Rank",
  unknown:
    "Not sure? Start with the first option. Check again when you unlock High Rank.",
  future:
    "A goal, not a requirement. Compare it with what you have. If it’s locked, keep your current piece or try the alternative.",
  backup: "Temporary option",
  set: "See the full set in the Journal",
  gearNote:
    "A build is a weapon and armor that work together. Start with your weapon. The same set can work for many hunts.",
  part: "One spot to try",
  pick: "Which monster are you hunting?",
  map: "Open the monster in the Journal",
  help: "A stronger weapon is only part of the answer. A well-placed hit can do more than several hits on a tough part.",
  manual: "Capcom’s guide to preparing for a hunt",
  gear: "Do I need new gear?",
  attack: "Attack",
  defense: "Base defense",
  hint: "Choose a weapon to see one example. No need to make an entire set.",
  again: "I tried it. What now?",
  "great-sword":
    "Wait for an opening. Draw into one hit, roll away and put the sword away. Save longer charges for a knockdown.",
  "long-sword":
    "Build the gauge with short attacks. Try the spirit combo when the monster is down.",
  "sword-shield":
    "Stay close for two quick cuts, then step clear. Keep your shield ready if you’re boxed in.",
  "dual-blades":
    "Use a short burst in Demon Mode. Leave enough stamina to dodge out.",
  hammer:
    "Charge while moving. Aim for the head just after an attack, then get clear.",
  "hunting-horn":
    "Play Self-Improvement first. Practise keeping the melody active while you attack.",
  lance:
    "Guard a hit, poke once and guard again. Add another poke when the opening is longer.",
  gunlance:
    "Try one thrust and a shell. Guard while you wait for another opening, and reload when safe.",
  "switch-axe":
    "Use axe mode to approach. Switch to sword mode for a short attack when the gauge allows.",
  "charge-blade":
    "Start with sword and shield. Practise charging your phials before trying a big axe attack.",
  "insect-glaive":
    "Send the Kinsect to collect red extract, then call it back before your attacks.",
  bow: "Fire a short volley. Leave enough stamina for a sidestep instead of spending it on one more shot.",
  "light-bowgun":
    "Pick one ammo type. Fire a short burst, sidestep and reload during a safe opening.",
  "heavy-bowgun":
    "Line up the shot before firing. Stop in time to reposition when the monster turns toward you.",
  welcome: "What’s your hunting style?",
  invite:
    "Three questions, two weapons to try. No weapon names to learn first.",
  finder: "Find my weapon",
  known: "I already know my weapon",
  previous: "Go back",
  againQuiz: "Start over",
  pickKind: "Choose your weapon",
  preview: "See a move before choosing. You can switch weapons at any time.",
  nomatch: "Try another weapon",
  suggest: "Try this first",
  trade: "Watch out for",
  accept: "Choose & practise",
  second: "Another fit",
  change: "Change weapon",
  hunt: "Prepare for a monster",
  train: "Learn your weapon",
  kit: "Get your gear ready",
  grow: "How do I improve?",
  trainHere:
    "In the Windward Plains Base Camp, enter the Training Area. Face the target with your weapon drawn.",
  secondStep: "Once that feels comfortable",
  expert: "Go further: skills and technique",
  source: "Weapon guide by Capcom",
  step: "Question",
  range: "A monster turns towards you. Where do you want to be?",
  close: "Up close, ready to move",
  guard: "Facing it with a shield",
  far: "A few steps back, aiming",
  closeQ: "You spot an opening. What feels fun?",
  power: "One well-timed heavy hit",
  speed: "A fast chain of attacks",
  unusual: "Doing more than just hitting",
  shift: "Change how my weapon works",
  guardQ: "You’ve blocked a hit. What next?",
  steady: "Stay close and hit back",
  charge: "Set up a bigger attack",
  farQ: "What matters most while aiming?",
  mobile: "Stay on the move",
  ammo: "Choose ammunition for the fight",
  finish: "Which move would you rather try?",
  chooseOne:
    "Pick the one that sounds more fun. You can try the other one too.",
  carry: "Pack this",
  firstMove: "Your first move",
  switchTip:
    "Change equipment inside your tent. Try both in the Training Area before spending materials.",
  practiceDone: "Got it. Visit the Smithy",
  lessons: {
    "great-sword": [
      "Wait for one big charged slash",
      "You like timing a heavy hit. You can also block in a pinch.",
      "Charging too early gives the monster time to move.",
      "Charge a little longer on a knockdown. Let go while the target is still down.",
    ],
    hammer: [
      "Move as I charge and stun it",
      "You can move while charging and stun monsters with repeated hits to the head.",
      "You can’t block. Leave yourself room to roll away.",
      "Circle the head as you charge. Wait for the end of a swing before committing.",
    ],
    "long-sword": [
      "Turn an incoming hit into a counter",
      "You can chain long cuts and counter an attack with good timing.",
      "A counter takes timing. There’s no shield to fall back on.",
      "Practise a counter after a short cut against one attack you recognise.",
    ],
    "dual-blades": [
      "Dodge in and land a flurry",
      "Fast attacks suit you. You can dash in and keep up the pressure.",
      "Demon Mode drains stamina. Save enough to get out.",
      "Leave Demon Mode before your stamina runs out and practise going back in after it recovers.",
    ],
    "sword-shield": [
      "Cut twice, then move or block",
      "Short attacks and a shield let you change plans quickly.",
      "Short reach means you need to stay close.",
      "Try a shield bash at the head when it is low, then step out.",
    ],
    lance: [
      "Hold my ground with safe thrusts",
      "You can guard and answer with precise thrusts without giving up your position.",
      "Closing a big gap with your weapon out takes time.",
      "Practise guarding just before impact, then aim your counter at one spot.",
    ],
    gunlance: [
      "Follow a thrust with a blast",
      "You get a shield, a long reach and explosive shells up close.",
      "Leave time to reload. Side steps are short.",
      "On a knockdown, try a slam followed by a burst from a full magazine.",
    ],
    "charge-blade": [
      "Store energy, then unleash the axe",
      "You build energy with a sword and shield, then spend it on heavy axe attacks.",
      "You have to manage your phials between openings.",
      "Practise charging the shield before using an axe discharge on a long opening.",
    ],
    "switch-axe": [
      "Trade long axe swings for fast sword hits",
      "You can reach with the axe, then switch to the sword for faster attacks.",
      "No guard. Check your gauge before switching.",
      "Practise switching back to the axe before the sword gauge runs low.",
    ],
    "insect-glaive": [
      "Vault and attack from above",
      "You can vault over obstacles and use your insect to collect boosts.",
      "You need to refresh extracts during the hunt.",
      "Try different body parts for red, white and orange extracts before vaulting.",
    ],
    "hunting-horn": [
      "Strengthen the team while attacking",
      "Your attacks build melodies that benefit you and nearby teammates.",
      "Melodies depend on the horn. Check its notes first.",
      "Place an Echo Bubble near the fight and play a melody inside it.",
    ],
    bow: [
      "Charge arrows and sidestep",
      "You can keep moving and charge arrows at medium range.",
      "Charging and dodging both need stamina.",
      "Try charging, stepping sideways and firing again. Stop before you lose your escape.",
    ],
    "light-bowgun": [
      "Fire quick bursts and reposition",
      "You can dodge and reposition between short bursts of fire.",
      "Not every ammo type supports rapid fire.",
      "Check the ammo list, then test a compatible round in Rapid Fire mode.",
    ],
    "heavy-bowgun": [
      "Set up a powerful shot from a distance",
      "You can line up powerful shots at range and guard incoming attacks.",
      "Moving with the weapon drawn is slower than with a light bowgun.",
      "Practise stopping fire early enough to block the next hit.",
    ],
  },
  drills: {
    "great-sword": [
      "Stand close. Hold to charge briefly.",
      "Release for one heavy cut.",
      "Roll to the side as soon as you can.",
      "A damage number appears and you roll clear without a second swing.",
    ],
    hammer: [
      "Hold to charge the hammer.",
      "Move closer and release near the target.",
      "Roll away after the swing.",
      "The hammer hits after you move, and you still have stamina to roll.",
    ],
    "long-sword": [
      "Face the target and cut once.",
      "Press again for the follow-up cut.",
      "Roll to one side.",
      "The spirit gauge fills a little and you finish beside the target.",
    ],
    "dual-blades": [
      "Enter Demon Mode near the target.",
      "Tap once for a short attack.",
      "Dash aside before stamina runs out.",
      "You land a flurry and dash clear. Use the first button again to leave Demon Mode.",
    ],
    "sword-shield": [
      "Stand close and cut once.",
      "Tap again for a second cut.",
      "Stop attacking and hold to guard.",
      "You see two cuts followed by the shield coming up.",
    ],
    lance: [
      "Face the target and hold up the shield.",
      "Release guard, then thrust once.",
      "Hold to guard again.",
      "One damage number appears and your shield is back up.",
    ],
    gunlance: [
      "With a shell loaded, thrust once.",
      "Tap to fire a shell up close.",
      "Hold to guard after the blast.",
      "You see a flash after the thrust and the shell count drops.",
    ],
    "charge-blade": [
      "Start in sword mode. Cut once.",
      "Follow with another sword hit.",
      "Stop, then hold to guard.",
      "You land both hits in sword mode and raise the shield without switching to axe.",
    ],
    "switch-axe": [
      "Start in axe mode with a full switch gauge. Swing once.",
      "Tap to morph into sword mode.",
      "Attack with the sword.",
      "The weapon changes shape and you land a sword hit.",
    ],
    "insect-glaive": [
      "Stand still and strike on the ground.",
      "Tap again to continue the combo.",
      "Roll out to the side.",
      "You land two ground attacks without needing to vault.",
    ],
    "hunting-horn": [
      "Start with empty notes. Play one note.",
      "Repeat it to queue Self-Improvement.",
      "Perform the melody and let it finish.",
      "Self-Improvement becomes active after the performance.",
    ],
    bow: [
      "Hold to aim at the centre of the target.",
      "Hold briefly, then release an arrow.",
      "Keep aiming and step sideways.",
      "You see damage and move aside with stamina left.",
    ],
    "light-bowgun": [
      "Load Normal Ammo first. Hold to aim.",
      "Tap to fire at the target.",
      "Move sideways and evade.",
      "Your ammo count drops and you move off the firing line.",
    ],
    "heavy-bowgun": [
      "With Normal Ammo loaded, hold to aim.",
      "Fire once. Stop shooting.",
      "Move aside and evade when the shot ends.",
      "The shot lands and you move clear before firing again.",
    ],
  },
  yard: "Training Area",
  smithy: "Smithy",
  field: "Hunt",
  path: "Your first hunt",
  film: "Watch in combat",
  filmHint: "Opens YouTube · internet required",
  check: "Look for this:",
  controls: "Default controls",
  mouse: "Mouse",
  ml: "Left click",
  mr: "Right click",
  stepOut: "Direction",
  moveKey: "Move",
  release: "Release",
  retry: "Something not working?",
  keyHelp:
    "If you changed your controls, follow the button prompts in the game. Start with the weapon already drawn. Wait for the previous move to finish before trying again.",
  next: "Next up",
  headOut: "Get ready for the hunt",
  report: "How did the hunt go?",
  keep: "Clearing quests comfortably? Keep your gear. If hunts drag, preview this weapon at the Smithy. Don’t spend materials yet.",
  whyTarget: "Which armor goes with it?",
  compare:
    "If hits hurt, try upgrading one piece you wear before crafting the whole set.",
  notYet: "I’m just starting / not sure",
  volcano: "I’ve reached the Oilwell Basin",
  credits: "I’ve seen the story credits after Chapter 3",
  finale: "I’ve finished Chapter 6",
  story:
    "Choose the last milestone you remember. Some recipes may still be locked.",
  nextHunt: "Pick the target of your current quest.",
  trainingTitle: "Land your first hit",
  travel: "Continue your hunt",
  homeYard: "Practise a move",
  homeGear: "Check your gear",
};
// Capcom weapon overviews. No requests are sent until the hunter follows a link.
const films = {
  "great-sword": "t2h3Uxj7nNg",
  hammer: "1SVhAsgES1k",
  "long-sword": "RmP9QFeGbl4",
  "dual-blades": "FvX367QFb9o",
  "sword-shield": "HaAhlupvKzU",
  lance: "9cd2dIa1DKk",
  gunlance: "Azn6r5wTd48",
  "charge-blade": "QrSKxNHCliA",
  "switch-axe": "toi52e8Lf0U",
  "insect-glaive": "8wV7lPVW8q4",
  "hunting-horn": "2gXz5-608Ns",
  bow: "6D0x3KLl8jA",
  "light-bowgun": "laJFEKB0gMA",
  "heavy-bowgun": "ZcjGwUo8vjE",
};
const commands = {
  "great-sword": ["hit", "hit", "dodge"],
  hammer: ["special", "special", "dodge"],
  "long-sword": ["hit", "hit", "dodge"],
  "dual-blades": ["special", "hit", "dodge"],
  "sword-shield": ["hit", "hit", "special"],
  lance: ["special", "hit", "special"],
  gunlance: ["hit", "alt", "special"],
  "charge-blade": ["hit", "hit", "special"],
  "switch-axe": ["hit", "special", "hit"],
  "insect-glaive": ["hit", "hit", "dodge"],
  "hunting-horn": ["hit", "hit", "special"],
  bow: ["aim", "fire", "dodge"],
  "light-bowgun": ["aim", "fire", "dodge"],
  "heavy-bowgun": ["aim", "fire", "dodge"],
};
// Three frames of the first drill, not a damage ranking or an input detector.
const sequences = {
  "great-sword": ["charge", "swing", "roll"],
  hammer: ["charge", "advance", "roll"],
  "long-sword": ["cut", "follow", "roll"],
  "dual-blades": ["demon", "flurry", "step"],
  "sword-shield": ["cut", "follow", "guard"],
  lance: ["guard", "thrust", "guard"],
  gunlance: ["thrust", "shell", "guard"],
  "charge-blade": ["cut", "follow", "guard"],
  "switch-axe": ["axe", "morph", "cut"],
  "insect-glaive": ["cut", "follow", "roll"],
  "hunting-horn": ["note", "note", "song"],
  bow: ["aim", "arrow", "step"],
  "light-bowgun": ["aim", "shot", "step"],
  "heavy-bowgun": ["aim", "shot", "step"],
};
const strokes = {
  charge: "M30 28 10 8 18 5 34 24M23 27l8-9M26 3l2 6m5-4-1 7m8-4-5 6",
  swing: "M30 23 61 34 54 39 29 27M34 19l-4 13M19 4Q56 1 62 31M30 8q17 0 24 13",
  advance: "M31 24 54 29M52 20l11 3-5 17-10-3zM39 6Q55 7 59 16M2 22h13M6 27h7",
  roll: "M15 29a15 15 0 1 1 26 9M14 23l1 8 8-3M46 19l5 5-5 5m8-10 5 5-5 5",
  cut: "M31 25 56 8 54 13 32 27M31 19l6 11M42 4Q61 8 63 28",
  follow: "M31 25 59 35 55 31 32 23M37 19l-4 12M47 8Q67 19 58 38",
  demon: "M31 26 48 14 42 25ZM18 23 4 15 13 27ZM31 3 36 8 41 4 38 13",
  flurry: "M31 24 55 12 44 23ZM30 25 51 37 43 28ZM40 5q13 3 20 17M43 39q14-6 18-14",
  step: "M40 25h22m-8-8 8 8-8 8M3 20h12M6 25h7",
  guard: "M34 15l10-4 11 4v9q0 10-11 15-10-6-10-15ZM44 16v17M39 22h10",
  thrust: "M12 26h48M50 22l14 4-14 4M38 19h10m-7 14h9",
  shell: "M26 22h17v7H26M47 17l6 4 4-10 1 10 8 3-7 4 2 9-9-7-6 4",
  axe: "M29 27 51 5M41 10q9-3 16 1l-2 13q-11 0-14-14Z",
  morph: "M31 26 52 8 57 11 33 28M49 34a14 14 0 0 0 13-14M46 29l3 5 4 4M42 6l-6 1 1 6",
  note: "M29 28 40 15l-4-4 10 1 1 10-4-4M54 21v-14l6 2M54 21a3 3 0 1 1 0-.1",
  song: "M30 24l13-4v-4l6 2v13l-6 2v-5-1L30 28M54 18q5 5 0 11m5-16q10 10 0 21",
  aim: "M31 24h8m12-12v7m0 11v7m-13-13h8m10 0h8M51 15a9 9 0 1 1-.1 0",
  arrow: "M38 11q14 13 0 26V11m-8 13h34m-6-5 6 5-6 5",
  shot: "M25 20h20v7H25M45 23h5m5 0h10M53 18l5-4m-5 14 5 4",
};
function sketch(move) {
  const pose = move === "roll"
    ? '<circle cx="32" cy="28" r="4"/><path d="M31 19q-10 0-10 10l6 6 6-2M25 21l9 1"/>'
    : '<circle cx="25" cy="14" r="4"/><path d="M24 21l-5 10-9 8m9-8 10 1 4 7m-12-14 11 1"/>';
  return `<svg viewBox="0 0 68 44" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="currentColor" opacity=".35" d="M6 41h55"/><g stroke="currentColor" stroke-width="4">${pose}</g><path stroke="var(--metal)" stroke-width="2" d="${strokes[move]}"/></svg>`;
}
export function startTrail({
  ar,
  locale,
  guest,
  params,
  hash,
  monsters,
  fitting,
  titleOf,
  esc,
  b,
  openBook,
  active,
  changeLanguage,
  supplies,
  hasDiagram,
  diagram,
  loadFull,
  campState,
}) {
  const t = ar ? locale : english;
  const root = document.getElementById("trail");
  const nav = document.getElementById("viewMode");
  const atlas = document.getElementById("openAtlas");
  atlas.textContent = t.atlas;
  atlas.hidden = false;
  if (loadFull) atlas.onclick = () => loadFull("#openAtlas");
  const language = document.getElementById("trailLanguage");
  const { kinds, type, photo, credit, goalFor, label } = fitting.trail;
  const prefix = (guest ? "guest:" : "") + "huntwright-trail:";
  const saved = (k) => {
    try {
      return localStorage.getItem(prefix + k);
    } catch {
      return null;
    }
  };
  const save = (k, v) => {
    try {
      localStorage.setItem(prefix + k, v);
    } catch {}
  };
  let revision = saved("revision") || "";
  const expired = (state) => state?.camp && (state.revision || "") !== revision;
  if (expired(campState ?? history.state)) {
    params = new URLSearchParams({ display: "simple" });
    campState = null;
  }
  const deep =
    hash ||
    [
      "goal",
      "main",
      "style",
      "reserve",
      "view",
      "rank",
      "mode",
      "journal",
      "verify",
      "selftest",
    ].some((k) => params.has(k));
  let simple =
    params.get("display") === "simple" ||
    (!deep &&
      params.get("display") !== "advanced" &&
      saved("display") !== "advanced");
  if (params.has("verify") || params.has("selftest")) simple = false;
  const pages = [
    "start",
    "slow",
    "hurt",
    "fine",
    "monster",
    "gear",
    "picker",
    "finder",
    "train",
    "grow",
  ];
  let page = pages.includes(params.get("help")) ? params.get("help") : "home";
  let kind =
    [params.get("weapon"), saved("weapon")].find((k) => kinds.includes(k)) ||
    "";
  let stage = Number(
    [params.get("stage"), saved("stage")].find((v) => /^[0-3]$/.test(v)) || 0,
  );
  let monster =
    monsters.find((m) => m.slug === (params.get("target") || (!deep && saved("target")))) || active();
  const direction = ar ? "←" : "→";
  nav.setAttribute("aria-label", t.view);
  nav.innerHTML = `<button type="button" data-level="simple">${t.simple}</button><button type="button" data-level="advanced">${t.full}</button>`;
  language.textContent = changeLanguage;
  language.lang = ar ? "en" : "ar";
  let section = params.get("section");
  const go = (id, text, cls = "") =>
    `<button type="button" class="${cls}" data-help="${id}">${text}<span aria-hidden="true">${direction}</span></button>`;
  const learn = (title, text) =>
    `<details><summary>${title}</summary><p>${text}</p></details>`;
  const weapon = () =>
    `<label>${t.choose}<select data-trail-weapon><option value="">${t.choose}</option>${kinds.map((k) => `<option value="${k}" ${kind === k ? "selected" : ""}>${esc(type(k))}</option>`).join("")}</select></label>`;
  // The final choice is always a pair of compatible styles, not a damage score.
  const paths = {
    close: {
      power: ["great-sword", "hammer"],
      speed: ["dual-blades", "long-sword"],
      unusual: ["hunting-horn", "insect-glaive"],
      shift: ["switch-axe", "charge-blade"],
    },
    guard: {
      steady: ["lance", "sword-shield"],
      charge: ["gunlance", "charge-blade"],
    },
    far: {
      mobile: ["bow", "light-bowgun"],
      ammo: ["heavy-bowgun", "light-bowgun"],
    },
  };
  let answers = [];
  function options() {
    if (!answers.length) return Object.keys(paths);
    if (answers.length === 1) return Object.keys(paths[answers[0]]);
    if (answers.length === 2) return paths[answers[0]][answers[1]];
    return [];
  }
  if (page === "finder")
    for (const step of (params.get("route") || "").split(".")) {
      if (!options().includes(step)) break;
      answers.push(step);
    }
  let candidate =
    page === "picker" && kinds.includes(params.get("sample"))
      ? params.get("sample")
      : "";
  if (page === "train" && !kind) page = "home";
  const { samples, technique } = fitting.trail;
  const icon = (k) =>
    `<img class="camp-thumb" src="${photo(samples[k])}" alt="${esc(type(k))}">`;
  const portrait = (k) =>
    `<div class="camp-display">${icon(k)}<div><small>${b(label(samples[k]))}</small>${credit(samples[k])}</div></div>`;
  // A confirmed class goes to practice. Browsing other classes never changes it.
  const pads = ["Xbox", "PlayStation", t.mouse];
  let pad = Number(
    [params.get("pad"), saved("pad")].find((v) => /^[012]$/.test(v)) || 0,
  );
  const video = (k) =>
    `<a class="demo-film" href="https://www.youtube.com/watch?v=${films[k]}" target="_blank" rel="noopener noreferrer" title="${t.filmHint}"><i aria-hidden="true">▶</i><b>${t.film}</b> <small dir="ltr">YouTube ↗</small></a>`;
  const stops = ["train", "gear", "monster"];
  const stations = [t.yard, t.smithy, t.field];
  function routeBar() {
    if (!kind || !stops.includes(page)) return "";
    return `<nav class="hunt-route" aria-label="${t.path}">${stops.map((p, i) => `<button data-help="${p}" type="button" ${page === p ? 'aria-current="step"' : ""}><i>${i + 1}</i>${stations[i]}</button>`).join("")}</nav>`;
  }
  function nextStop() {
    const next = saved("next:" + kind);
    return [...stops, "grow", "slow", "hurt"].includes(next) ? next : "train";
  }
  const returning = simple && campState?.camp && campState.page === page && campState.kind === kind;
  let practice = returning && page === "train" && [0, 1, 2].includes(campState.practice)
    ? campState.practice : -1;
  function storyboard(k, step = -1) {
    return `<div class="moves" role="group" aria-label="${t.trial}">${sequences[k].map((move, i) =>
      `<div ${i === step ? 'aria-current="step"' : ""}>${sketch(move)}<small>${t.moveNames[move]}</small></div>`
    ).join("")}</div>`;
  }
  function buttons() {
    const binding = {
      hit: ["Y", "△", t.ml],
      alt: ["B", "○", t.mr],
      dodge: ["A", "×", "Space"],
      special: ["RT", "R2", "R"],
      aim: ["LT", "L2", t.mr],
      fire: ["RT", "R2", t.ml],
    };
    const keys = commands[kind];
    return `<div class="gamepad" role="group" aria-label="${t.controls}">${pads.map((name, i) => `<button type="button" data-pad="${i}" aria-pressed="${pad === i}">${name}</button>`).join("")}</div>
      ${storyboard(kind, practice)}
      <ol class="drill">${keys
        .map((action, i) => {
          const key = binding[action][pad];
          const release =
            i === 1 &&
            keys[0] === action &&
            ["hammer", "great-sword"].includes(kind);
          return `<li ${practice === i ? 'aria-current="step"' : ""}><div class="sequence">${action === "dodge" ? `<small>${pad === 2 ? t.stepOut : t.moveKey} +</small>` : ""}${release ? `<small>${t.release}</small>` : ""}<kbd data-form="${pad}" data-key="${action}">${b(key)}</kbd></div><div>${esc(t.drills[kind][i])}</div></li>`;
        })
        .join("")}</ol>
      <div class="practice-cue" aria-live="polite">${practice < 0 ? "" : `<small>${t.drillHint}</small>`}</div>
      <button type="button" class="practice-run" data-rehearse>${practice < 0 ? t.drillGuide : practice === 2 ? t.drillEnd : t.drillNext} <bdi>${practice < 0 ? "▷" : `${practice + 1} / 3`}</bdi></button>`;
  }
  const profile = (
    k,
    alternative,
  ) => `<div class="camp-recommendation">${portrait(k)}<div><small>${t.suggest}</small><h1>${b(type(k))}</h1><p>${esc(t.lessons[k][1])}</p></div></div>
    ${storyboard(k)}${video(k)}
    <p class="caution"><strong>${t.trade}:</strong> ${esc(t.lessons[k][2])}</p>
    <p class="camp-hint">${t.switchTip}</p>
    ${go("accept", t.accept, "trail-secondary")}
    ${alternative ? go("swap", `${icon(alternative)}<b>${t.second} · ${b(type(alternative))}</b>`, "camp-alt") : ""}

    ${go("picker", t.nomatch, "trail-link")}`;
  function finder() {
    const n = answers.length;
    if (n === 3)
      return profile(
        answers[2],
        paths[answers[0]][answers[1]].find((k) => k !== answers[2]),
      );
    const title = [t.range, t[answers[0] + "Q"], t.finish][n];
    const illustrations = { close: "dual-blades", guard: "lance", far: "bow" };
    return `<div class="camp-progress"><span>${t.step} ${b(`${n + 1} / 3`)}</span>${[0, 1, 2].map((j) => `<i class="${j <= n ? "lit" : ""}"></i>`).join("")}</div>
      <h1>${title}</h1>${n === 2 ? `<p>${t.chooseOne}</p>` : ""}
      <div class="trail-choices camp-quiz">${options()
        .map((option) => {
          const sample =
            n === 0
              ? illustrations[option]
              : n === 1
                ? paths[answers[0]][option][0]
                : option;
          const button = `<button type="button" data-answer="${option}">${icon(sample)}<b>${n === 2 ? `<small>${b(type(option))}</small>` : ""}${esc(n === 2 ? t.lessons[option][0] : t[option])}</b><span aria-hidden="true">${direction}</span></button>`;
          return n === 2 ? `<section class="duel">${button}${storyboard(option)}${video(option)}</section>` : button;
        })
        .join("")}</div>`;
  }
  // Small engraved marks distinguish the five paths without a grid of gear.
  const marks = {
    finder: "M5 25 24 6l4-1-1 5L9 29M4 19l9 9M19 10l3 3M4 29l3-3",
    hurt: "M16 3 27 7v8q-1 8-11 14Q6 23 5 15V7ZM16 9v12m-6-6h12",
    slow: "M11 3h10m-5 0v4m8 2 3-3M16 7a11 11 0 1 0 .1 0M16 11v7l6 3",
    monster: "M4 5l8 5 4-6 4 6 8-5-2 10-4 9-6 5-6-5-4-9ZM9 14l4 3m10-3-4 3m-6 4 3 2 3-2",
    gear: "M3 11h26l-6 7h-4v4l5 4H8l5-4v-4H9ZM9 7h13m2-3 2-2",
  };
  function mission(id, label, primary = false) {
    const seal = `<svg aria-hidden="true" viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${marks[id]}"/></svg>`;
    const note = id === "finder" && primary ? `<small>${t.quick}</small>` : "";
    return go(id, `${seal}<b>${label}${note}</b>`, primary ? "mission trail-secondary camp-cta" : "mission");
  }
  function welcome() {
    const next = kind && nextStop();
    const paths = { finder: t.findPath, hurt: t.shieldPath, slow: t.clockPath, monster: t.beastPath, gear: t.forgePath };
    const resume = { train: t.homeYard, gear: t.homeGear, monster: t.hunt, grow: t.report, slow: t.slowTitle, hurt: t.hurtTitle };
    const top = kind
      ? `<div class="camp-current">${icon(kind)}<b>${b(type(kind))}</b>${go("picker", t.change, "trail-link")}</div>
         ${go(next, `${t.nextMove} · ${resume[next]}`, "trail-secondary camp-cta")}`
      : mission("finder", t.findPath, true);
    const reset = kind || stage || saved("target") ? `
      <button type="button" data-restart="ask" class="trail-link">${t.restart}</button>
      <dialog class="camp-reset" aria-labelledby="resetTitle" aria-describedby="resetNote">
        <h2 id="resetTitle">${t.restartTitle}</h2><p id="resetNote">${t.restartInfo}</p>
        <div><button type="button" data-restart="cancel" autofocus>${t.cancelReset}</button>
        <button type="button" data-restart="confirm" class="trail-secondary">${t.restart}</button></div>
      </dialog>` : "";
    return `<h1>${t.need}</h1><div class="camp-resume">${top}${reset}</div>
      <div class="mission-list">${Object.entries(paths)
        .filter(([id]) => id !== (next || "finder"))
        .map(([id, text]) => mission(id, text)).join("")}</div>
      <div class="camp-shortcuts">${kind ? (next !== "train" ? go("train", t.homeYard) : "") : go("picker", t.practicePath)}${next !== "grow" ? go("grow", t.progressPath) : ""}</div>`;
  }
  function picker() {
    if (candidate) return profile(candidate);
    return `<h1>${t.pickKind}</h1><p>${t.preview}</p>${go("finder", t.finder, "trail-link")}
      <div class="camp-rack">${kinds.map((k) => `<button type="button" data-sample="${k}" aria-pressed="${kind === k}">${icon(k)}${b(type(k))}</button>`).join("")}</div>`;
  }
  function training() {
    return `<div class="drill-head">${icon(kind)}<div><small>${b(type(kind))}</small><h1>${t.trainingTitle}</h1></div></div>
      <p>${t.trainHere}</p><section id="bindings">${buttons()}</section>
      <div class="pass-mark"><strong>${t.check}</strong> ${esc(t.drills[kind][3])}</div>
      ${go("trained", t.practiceDone, "trail-secondary")}
      ${video(kind)}${learn(t.retry, t.keyHelp)}${learn(t.secondStep, esc(t[kind]) + " " + esc(t.lessons[kind][3]))}${learn(t.expert, esc(technique(kind)))}`;
  }
  function hunt() {
    const pack = supplies(monster);
    return `<h1>${t.pick}</h1><p>${t.nextHunt}</p><select aria-label="${t.pick}" id="trailMonster">${monsters.map((m) => `<option value="${m.slug}" ${m === monster ? "selected" : ""}>${esc(titleOf(m))}</option>`).join("")}</select>
      <div class="camp-pack">${kind ? `<div>${icon(kind)}${b(type(kind))}</div>` : ""}<div><img alt="" src="${pack.icon}">${t.carry} · ${b(pack.name)}</div></div>
      <h2>${t.part} · ${b(ar ? monster.target : monster.targetEN)}</h2><p>${esc(ar ? monster.tipAR : monster.tipEN)}</p>${hasDiagram(monster) ? go("diagram", t.seeMap, "trail-secondary") : ""}
      ${learn(t.explain, t.help)}${go("debrief", t.report, "trail-link")}${go("map", t.map, "trail-link book-more")}`;
  }

  function art() {
    return `<figure><div class="camp-target"><img class="trail-monster" alt="${esc(titleOf(monster))}" src="${monster.art}">${monster.pin ? `<i aria-hidden="true" style="left:${monster.pin[0]}%;top:${monster.pin[1]}%"></i>` : ""}</div><figcaption><img alt="" src="${monster.icon}">${b(titleOf(monster))}</figcaption></figure>`;
  }
  const item = (n, caption, craft = false) => {
    const row = `<div class="trail-item"><div><img src="${photo(n)}" alt="${esc(label(n))}">${credit(n)}</div><div><small>${caption}</small><strong>${craft ? fitting.craftName(n) : b(label(n))}</strong></div></div>`;
    return craft ? `<section class="camp-part">${row}${fitting.craftSheet(n, Math.floor(stage / 2))}</section>` : row;
  };
  const amount = (n) => `<bdi dir="ltr">${n}</bdi>`;
  function recipe({ route, held }) {
    if (held) return `<p class="pass-mark">${t.haveIt}</p>`;
    const steps = route.filter((s) => s.name !== samples[kind]);
    if (!steps.length) return "";
    return `<details class="camp-recipe"><summary>${t.buildIt}</summary><small>${t.atForge}</small>
      <ol>${steps.map((s) => `<li><strong>${b(label(s.name))}</strong> · ${amount(s.cost)} ${t.zenny}
        <small>${s.from ? `${t.from} ${b(label(s.from))}` : t.forgeNow}</small>
        ${fitting.trail.materialList(s.materials, Math.floor(stage / 2), hasDiagram)}</li>`).join("")}</ol>
      ${page === "gear" ? `<p>${t.locked}</p>` : ""}</details>`;
  }
  function example() {
    if (!kind) return "";
    const armor = page === "hurt";
    const goal = goalFor(monster, kind, stage, armor);
    const { gear, swap, outfit, innate } = goal;
    const attack = armor ? goal.attack : fitting.attack.value(gear);
    const starter = samples[kind];
    const reason = innate.find((s) => t.benefits[s]);
    const { displayedAttack, rawAttack } = fitting.trail;
    const base = fitting.attack.value(starter);
    const difference = attack - base;
    const verdict = (difference > 0 ? t.gain : difference < 0 ? t.loss : t.equalPower)
      .replace("{n}", amount(Math.abs(difference)));
    // Starter values are exact; some later weapons round their displayed Attack.
    const factor = displayedAttack(starter) / rawAttack(starter);
    function explain(name) {
      const raw = rawAttack(name), shown = displayedAttack(name);
      const op = Math.abs(raw * factor - shown) < 0.001 ? "=" : "≈";
      return `<div>${b(label(name))} ${amount(`${raw} × ${factor} ${op} ${shown}`)}</div>`;
    }
    const row = (name, title, power) => `<div class="power-row">
      <div><img src="${photo(name)}" alt="">${credit(name)}</div><div><small>${title}</small>${b(label(name))}
      <div class="power-track" aria-hidden="true"><i style="width:${100 * power / Math.max(base, attack, 1)}%"></i></div></div>
      <strong><small>${t.attack}</small>${amount(power)}</strong></div>`;
    const comparison = armor || starter === gear ? "" : `
      <div class="attack-scale"><b>${t.compareStart}</b>
        <div class="attack-meaning">${t.notDamage}</div>
        ${fitting.attack.control()}
        ${row(gear, t.sampleAttack, attack)}${row(starter, t.startGear, base)}
        <div class="attack-verdict">${verdict}</div></div>
      <details class="attack-guide"><summary>${t.whyAttack}</summary>
        <p>${t.coefficient}</p>${explain(gear)}${explain(starter)}<p>${t.displayPath}</p>
        <a target="_blank" rel="noopener noreferrer" href="https://www.monsterhunter.com/support/wilds/en/faq/detail/075">${t.attackHelp} ↗</a></details>
      ${reason ? `<p><strong>${b(label(reason))}</strong> · ${t.benefits[reason]}</p>` : ""}`;
    const armorList = `<details class="smith-outfit"><summary>${t.whyTarget}</summary>
      <p>${t.gearNote} ${t.compare}</p>${outfit.map((n, i) => n ? item(n, fitting.role(i + 2), true) : "").join("")}</details>`;
    return `${comparison || item(gear, armor ? `${t.defense} · ${amount(attack)}` : t.oneGoal)}
      ${recipe(goal)}${page === "gear" ? armorList : `<p>${t.future}</p>`}
      ${swap ? `<details class="camp-spare"><summary>${t.backup}</summary>${item(swap, t.backup, true)}</details>` : ""}
      ${go("set", t.set, "trail-link book-more")}`;
  }
  const slowTool = () => kind ? `<div class="camp-tool">${icon(kind)}${b(type(kind))}</div>` : "";
  function lesson() {
    if (page === "home") return welcome();
    if (page === "finder") return finder();
    if (page === "picker") return picker();
    if (page === "train") return training();
    if (page === "monster") return hunt();
    if (page === "grow")
      return `<h1>${t.ask}</h1><p>${t.sub}</p><div class="trail-choices">${["start", "slow", "hurt", "fine"].map((k) => go(k, t[k])).join("")}</div>`;
    if (page === "gear")
      return `<h1>${t.gear}</h1>${kind ? `<div class="smith-class" data-equipped="${kind}">${icon(kind)}${b(type(kind))}${go("picker", t.change, "trail-link")}</div>` : `<p>${t.keepFirst}</p>${weapon()}`}${kind ? `<p>${t.holdOn}</p>${plan()}${go("depart", t.headOut, "trail-secondary")}` : go("finder", t.finder, "trail-link")}`;
    return `<h1>${t[page + "Title"]}</h1><div class="field-action"><small>${t.now}</small>
      ${page === "hurt" ? `<div class="camp-tool"><img alt="" src="${photo("Armor Sphere")}">${b(label("Armor Sphere"))}</div>` : page === "slow" ? `<div id="slowTool">${slowTool()}</div>` : ""}<p class="trail-do">${t[page + "Do"]}</p></div>
      ${["slow", "hurt"].includes(page) ? `<div class="pass-mark"><strong>${t.after}</strong> ${t[page + "Test"]}</div>` : ""}${page === "start" && !kind ? go("finder", t.finder, "trail-secondary") : ""}${learn(t.explain, t[page + "Why"])}
      ${page === "start" || page === "slow" ? `<details id="trailPractice"><summary>${t.weapon}</summary>${weapon()}<p id="trailTip" aria-live="polite">${kind ? t[kind] : t.what}</p></details>` : ""}
      ${page === "hurt" || page === "slow" ? `<details id="trailGoal"><summary>${t.example}</summary>${weapon()}${plan()}</details>` : ""}
      ${["slow", "hurt"].includes(page) ? "" : learn(t.again, t[page + "Test"])}
      ${page === "fine" ? go("gear", t.gear, "trail-link") : go("monster", t.monster, "trail-secondary")}`;
  }
  function plan() {
    return `<div class="stage-pick" ${kind ? "" : "hidden"}><label>${t.stage}<select id="trailStage">${[0, 1, 2, 3].map((i) => `<option value="${i}" ${i === stage ? "selected" : ""}>${[t.notYet, t.volcano, t.credits, t.finale][i]}</option>`).join("")}</select></label><small>${t.story}</small><div id="trailExample" aria-live="polite">${example()}</div></div>`;
  }
  // Commit only deliberate navigation. A redraw, journal refresh or select
  // updates the active entry without polluting the browser Back stack.
  let journalJump = false;
  let bookURL = "";
  function checkpoint() {
    if (!simple) bookURL = location.href;
    else if ([...root.querySelectorAll("details")].some((el, i) => el.open !== history.state?.opened?.[i])) sync();
    history.pushState(null, "", location.href);
  }
  function sync() {
    if (!simple) {
      bookURL = location.href;
      return;
    }
    const url = new URL(location.href);
    url.hash = "";
    url.search = "";
    if (guest) url.searchParams.set("guest", "1");
    if (ar) url.searchParams.set("ui", "ar");
    url.searchParams.set("display", "simple");
    if (page !== "home") url.searchParams.set("help", page);
    if (kind) url.searchParams.set("weapon", kind);
    if (page === "finder" && answers.length)
      url.searchParams.set("route", answers.join("."));
    if (page === "picker" && candidate)
      url.searchParams.set("sample", candidate);
    if (kind || stage) url.searchParams.set("stage", String(stage));
    const expanded = root.querySelector(
      "#trailGoal[open], #trailPractice[open]",
    );
    if (expanded) url.searchParams.set("section", expanded.id);
    if (page === "train") url.searchParams.set("pad", String(pad));
    if (page === "monster" || (monster !== active() && (kind || saved("target"))))
      url.searchParams.set("target", monster.slug);
    const opened = [...root.querySelectorAll("details")].map((el) => el.open);
    history.replaceState({ camp: true, revision, kind, page, answers, candidate, pad, stage,
      target: monster.slug, section, opened, practice }, "", url.href);
    url.searchParams.set("ui", ar ? "en" : "ar");
    language.href = url.href;
  }
  function draw(focus = true) {
    root.dataset.page = page;
    root.dataset.place =
      ["train", "picker"].includes(page) ||
      (page === "finder" && answers.length === 3)
        ? "yard"
        : ["gear", "hurt", "slow"].includes(page)
          ? "smithy"
          : page === "monster"
            ? "book"
            : "camp";
    const back =
      (page === "finder" && answers.length) || (page === "picker" && candidate);
    const bar =
      page === "home"
        ? `<div class="trail-badge">${kind ? t.travel : t.path}</div>`
        : `<div class="camp-back"><button type="button" class="trail-back" data-help="${back ? "previous" : "home"}">${ar ? "→" : "←"} ${back ? t.previous : t.back}</button>
        ${back ? go("home", t.simple, "trail-link") : ""}${page === "finder" && answers.length ? go("finder", t.againQuiz, "trail-link") : ""}</div>`;
    const reference = ["train", "picker", "finder"].includes(page);
    const footer =
      page === "home"
        ? ""
        : `<div class="trail-footer"><a href="${reference ? "https://www.monsterhunter.com/wilds/en-us/hunting/weapon/" : `https://manual.capcom.com/mhwilds/${ar ? "ar" : "en"}/ps5/page/15/2/`}" target="_blank" rel="noopener noreferrer">${reference ? t.source : t.manual} ↗</a></div>`;
    const place = root.dataset.place;
    const sign =
      place === "book"
        ? ""
        : `<div class="waymark" aria-hidden="true"><svg width="50" height="50" viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 25 25 2l23 23-23 23zM8 25l17-17 17 17-17 17z"/>${place === "yard" ? '<circle cx="25" cy="25" r="9"/><path d="M25 12v8m0 10v8M12 25h8m10 0h8"/><circle cx="25" cy="25" r="2"/>' : place === "smithy" ? '<path d="M14 21h22l-5 5h-3v4l4 3H18l4-3v-4h-3zM19 17h12"/>' : '<path d="m15 31 12-16m8 16L23 15m1 9-4 7h10l-4-7M12 31h26"/>'}</svg><div>${place === "camp" ? t.badge : place === "yard" ? t.yard : t.smithy}</div></div>`;
    root.innerHTML = `${sign}<div class="trail-book">${page === "monster" ? `<div class="trail-illustration">${art()}</div>` : ""}<div class="trail-notes">${bar}${routeBar()}${lesson()}</div></div>${footer}`;
    for (const entry of root.querySelectorAll("#trailPractice, #trailGoal")) {
      entry.open = entry.id === section;
      entry.ontoggle = () => {
        if (!entry.isConnected) return;
        if (entry.open) {
          for (const peer of root.querySelectorAll(
            "#trailPractice, #trailGoal",
          )) {
            if (peer !== entry) peer.open = false;
          }
        }
        section = root.querySelector(
          "#trailPractice[open], #trailGoal[open]",
        )?.id;
        if (kind && ["slow", "hurt"].includes(page) && page === nextStop())
          save(`section:${kind}:${page}`, section || "");
        sync();
      };
    }
    if (focus) {
      root.querySelector("h1").tabIndex = -1;
      root.querySelector("h1").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    sync();
  }
  function changeMode(value, remember, action, explicit = false) {
    simple = value;
    document.body.classList.toggle("simple-guide", simple);
    root.hidden = !simple;
    language.hidden = !simple;
    for (const el of nav.children)
      el.setAttribute(
        "aria-pressed",
        String((el.dataset.level === "simple") === simple),
      );
    nav.firstElementChild.textContent = !simple && journalJump
      ? page === "gear" ? t.backGear : page === "monster" ? t.backHunt : t.backStep
      : t.simple;
    if (explicit) save("display", simple ? "simple" : "advanced");
    if (simple) draw(remember);
    else if (remember) {
      openBook(action, monster, kind, stage);
      window.scrollTo(0, 0);
    }
  }
  nav.onclick = (e) => {
    const v = e.target.closest("[data-level]")?.dataset.level;
    if (!v || simple === (v === "simple")) return;
    if (loadFull) return loadFull('[data-level="advanced"]');
    if (!simple && journalJump) {
      history.back();
      return;
    }
    if (!simple) monster = active();
    const action =
      simple && page === "monster"
        ? "map"
        : simple &&
            kind &&
            (["home", "train", "gear"].includes(page) ||
              root.querySelector("#trailGoal[open]"))
          ? "set"
          : undefined;
    checkpoint();
    journalJump = false;
    changeMode(!simple, true, action, true);
  };
  function restart() {
    // Invalidate old Back entries without clearing preferences or the journal.
    revision = Date.now().toString(36);
    save("revision", revision);
    const keys = ["weapon", "stage", "target", ...kinds.flatMap((k) =>
      [`next:${k}`, `section:${k}:slow`, `section:${k}:hurt`])];
    try { for (const key of keys) localStorage.removeItem(prefix + key); } catch {}
    page = "home";
    kind = candidate = "";
    stage = 0;
    practice = -1;
    answers = [];
    section = null;
    journalJump = false;
    monster = monsters.find((m) => m.slug === "chatacabra") || monsters[0];
    changeMode(true, true);
  }
  root.onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const { answer, sample, help: choice, restart: reset, scale } = btn.dataset;
    if (reset) {
      const dialog = root.querySelector(".camp-reset");
      if (reset === "ask") return dialog.showModal();
      dialog.close();
      if (reset === "confirm") restart();
      return;
    }
    if (scale) {
      if (!fitting.attack.set(scale)) return;
      const box = root.querySelector("#trailExample");
      const opened = [...box.querySelectorAll("details")].map((d) => d.open);
      box.innerHTML = example();
      box.querySelectorAll("details").forEach((d, i) => { d.open = opened[i]; });
      box.querySelector(`[data-scale="${scale}"]`).focus({ preventScroll: true });
      sync();
      return;
    }
    if (loadFull && ["monster", "gear", "hurt", "slow", "start", "trained"].includes(choice))
      return loadFull(`#trail [data-help="${choice}"]`);
    if (btn.dataset.sourceMap) {
      const target = monsters.find((m) => m.slug === btn.dataset.sourceMap);
      if (target && hasDiagram(target)) diagram(target);
      return;
    }
    if (choice === "diagram") {
      diagram(monster);
      return;
    }
    if (btn.hasAttribute("data-rehearse")) {
      practice = practice === 2 ? -1 : practice + 1;
      const list = root.querySelector("#bindings");
      list.innerHTML = buttons();
      list.querySelector("[data-rehearse]").focus({ preventScroll: true });
      sync();
      return;
    }
    if (btn.hasAttribute("data-pad")) {
      pad = Number(btn.dataset.pad);
      save("pad", String(pad));
      root.querySelector("#bindings").innerHTML = buttons();
      root.querySelector(`[data-pad="${pad}"]`).focus({ preventScroll: true });
      sync();
      return;
    }
    if ((choice === page && page !== "finder") || !(choice || answer || sample)) return;
    checkpoint();
    practice = -1;
    if (kind && stops.includes(choice)) save("next:" + kind, choice);
    if (answer && options().includes(answer)) {
      answers.push(answer);
      draw();
      return;
    }
    if (kinds.includes(sample)) {
      candidate = sample;
      draw();
      return;
    }
    if (!choice) return;
    if (["map", "set"].includes(choice)) {
      journalJump = true;
      changeMode(false, true, choice);
      return;
    }
    section = page === "home" && kind && ["slow", "hurt"].includes(choice) && choice === nextStop()
      ? saved(`section:${kind}:${choice}`) : null;
    if (choice === "previous") {
      if (page === "picker") candidate = "";
      else answers.pop();
    } else if (choice === "swap") {
      answers[2] = paths[answers[0]][answers[1]].find((k) => k !== answers[2]);
    } else if (choice === "accept") {
      const chosen = page === "picker" ? candidate : answers[2];
      if (!kinds.includes(chosen)) return;
      kind = chosen;
      save("weapon", kind);
      save("next:" + kind, "train");
      page = "train";
    } else if (["trained", "depart", "debrief"].includes(choice)) {
      page = {
        trained: "gear",
        depart: "monster",
        debrief: "grow",
      }[choice];
      if (kind) save("next:" + kind, page);
    } else {
      if (
        page === "grow" &&
        kind &&
        ["start", "slow", "hurt", "fine"].includes(choice)
      )
        save(
          "next:" + kind,
          choice === "start" ? "train" : choice === "fine" ? "monster" : "gear",
        );
      if (choice === "finder") answers = [];
      if (choice === "monster" && kind) save("target", monster.slug);
      if (choice === "picker") candidate = "";
      if (kind && ["slow", "hurt"].includes(choice)) save("next:" + kind, choice);
      page = choice;
    }
    draw();
  };
  root.onchange = (e) => {
    const { value, id } = e.target;
    if (id === "trailMonster") {
      monster = monsters.find((m) => m.slug === value) || monster;
      save("target", monster.slug);
      draw(false);
      root.querySelector("#trailMonster").focus({ preventScroll: true });
      return;
    }
    if (e.target.matches("[data-trail-weapon]")) {
      kind = kinds.includes(value) ? value : "";
      save("weapon", kind);
      if (kind) save("next:" + kind, page === "start" ? "train" : page);
      if (page === "gear") {
        draw();
        return;
      }
      for (const el of root.querySelectorAll("[data-trail-weapon]"))
        el.value = kind;
      const tool = root.querySelector("#slowTool");
      if (tool) tool.innerHTML = slowTool();
      const tip = root.querySelector("#trailTip");
      if (tip) tip.textContent = kind ? t[kind] : t.what;
    }
    if (id === "trailStage") {
      stage = Number(value);
      save("stage", value);
    }
    if (kind && ["slow", "hurt"].includes(page)) {
      save("next:" + kind, page);
      save(`section:${kind}:${page}`, e.target.closest("details")?.id || "");
    }
    const stagePicker = root.querySelector(".stage-pick");
    if (stagePicker) stagePicker.hidden = !kind;
    const target = root.querySelector("#trailExample");
    if (target) target.innerHTML = example();
    sync();
  };
  function restore(event) {
    const state = event.state;
    if (expired(state)) {
      // Keep the new route even if Back lands on an old weapon or drill.
      changeMode(true, true);
      return;
    }
    if (!state?.camp) {
      // The full journal owns its query, selected tab, rank and fragment.
      if (simple && location.hash) {
        if (bookURL !== location.href) return location.reload();
        changeMode(false, false);
      }
      return;
    }
    ({ page, kind, stage, pad, answers, candidate, section, practice } = state);
    monster = monsters.find((m) => m.slug === state.target) || active();
    changeMode(true, true);
    root.querySelectorAll("details").forEach((entry, i) => {
      entry.open = !!state.opened[i];
    });
    sync();
  }
  function checkRevision(event) {
    if (event.persisted && history.state?.camp && (saved("revision") || "") !== revision)
      location.reload();
  }
  window.addEventListener("pageshow", checkRevision);
  window.addEventListener("popstate", restore);
  changeMode(simple, false);
  if (returning && Array.isArray(campState.opened)) {
    root.querySelectorAll("details").forEach((entry, i) => { entry.open = !!campState.opened[i]; });
    sync();
  }
  return { sync, dispose() {
    atlas.onclick = null;
    window.removeEventListener("pageshow", checkRevision);
    window.removeEventListener("popstate", restore);
  } };
}
