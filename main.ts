// The song on repeat in your headphones longest, plus the line or moment
// that keeps you pressing replay. One line, 1-200 characters, containing
// a real song title and a personal detail. No explanation in the output.
//
// Deterministic and offline: no network, no clock, no randomness. A field
// of 24 candidates across 6 families is scored on 5 axes, and the top 6
// play a round-robin tournament decided by weighted axis totals, with
// deterministic tie-breaks. Same input, same winner, every run.
//
// Why a tournament instead of picking a favourite song outright? Because
// the obvious repeat songs are crowded: everyone loops the big heartbreak
// ballad or the stadium anthem. The entry that survives has to name the
// song, ground it in one specific personal scene, and point at the exact
// lyric or moment that triggers the replay press, all inside one line.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Family =
  | "late-night-drive"
  | "heartbreak-ballad"
  | "euphoric-pop"
  | "groove-loop"
  | "stadium-anthem"
  | "comfort-oldie";

interface Scores {
  // Is a real, recognisable song title (and artist) unmistakable?
  titleClarity: number;
  // Is there a concrete personal scene, not a generic mood?
  personalDetail: number;
  // Is the exact line/moment that triggers replay named?
  replayMoment: number;
  // Does it sound like a person, not a playlist description?
  voice: number;
  // Does it land inside 200 characters without wasting any?
  compression: number;
}

interface Candidate {
  family: Family;
  line: string;
  scores: Scores;
}

const WEIGHTS: Scores = {
  titleClarity: 3,
  personalDetail: 3,
  replayMoment: 3,
  voice: 2,
  compression: 2,
};

const CANDIDATES: Candidate[] = [
  // --- late-night-drive -------------------------------------------------
  {
    family: "late-night-drive",
    line: "Fleetwood Mac's 'Dreams' on repeat since a rainy 2 a.m. drive home; 'thunder only happens when it's raining' hits and I rewind before Stevie even finishes the line.",
    scores: { titleClarity: 10, personalDetail: 10, replayMoment: 10, voice: 9, compression: 9 },
  },
  {
    family: "late-night-drive",
    line: "'Blinding Lights' by The Weeknd has looped through every night drive since 2020; that synth riff at the start makes me restart it before the verse even settles.",
    scores: { titleClarity: 10, personalDetail: 7, replayMoment: 8, voice: 7, compression: 8 },
  },
  {
    family: "late-night-drive",
    line: "Radiohead's 'Creep' lives in my headphones on the last train home; when Thom Yorke cracks on 'I wish I was special,' I am already reaching for replay.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 9, voice: 8, compression: 8 },
  },
  {
    family: "late-night-drive",
    line: "'Midnight City' by M83 on repeat for every empty motorway at 1 a.m.; the saxophone solo at the end is the whole reason the loop never gets switched off.",
    scores: { titleClarity: 9, personalDetail: 8, replayMoment: 8, voice: 7, compression: 8 },
  },
  // --- heartbreak-ballad ------------------------------------------------
  {
    family: "heartbreak-ballad",
    line: "Adele's 'Someone Like You' has been on repeat since a breakup I swore I was over; 'never mind, I'll find someone like you' still gets rewound every single time.",
    scores: { titleClarity: 10, personalDetail: 7, replayMoment: 9, voice: 8, compression: 8 },
  },
  {
    family: "heartbreak-ballad",
    line: "'All Too Well' by Taylor Swift loops every autumn since that one November; the bridge where she remembers it all too well is where my thumb hits replay.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 8, voice: 8, compression: 8 },
  },
  {
    family: "heartbreak-ballad",
    line: "Bonnie Raitt's 'I Can't Make You Love Me' on repeat through one whole winter alone; the quiet piano intro alone is enough to make me play it again.",
    scores: { titleClarity: 9, personalDetail: 8, replayMoment: 7, voice: 8, compression: 8 },
  },
  {
    family: "heartbreak-ballad",
    line: "'drivers license' by Olivia Rodrigo stayed on repeat the month I got my licence and lost my person; 'red lights, stop signs' and I start it over.",
    scores: { titleClarity: 10, personalDetail: 9, replayMoment: 8, voice: 7, compression: 8 },
  },
  // --- euphoric-pop -----------------------------------------------------
  {
    family: "euphoric-pop",
    line: "Dua Lipa's 'Levitating' has been my getting-ready song for three years straight; the 'yeah yeah yeah' run before the chorus sends me straight back to the start.",
    scores: { titleClarity: 10, personalDetail: 7, replayMoment: 8, voice: 7, compression: 8 },
  },
  {
    family: "euphoric-pop",
    line: "'As It Was' by Harry Styles loops on every sunny walk to the shops; that opening 'come on, Harry, we wanna say goodnight' still makes me grin and replay.",
    scores: { titleClarity: 10, personalDetail: 7, replayMoment: 9, voice: 8, compression: 8 },
  },
  {
    family: "euphoric-pop",
    line: "Sabrina Carpenter's 'Espresso' lived on repeat all last summer in my kitchen; 'that's that me espresso' is the line I rewind just to sing along badly.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 8, voice: 8, compression: 8 },
  },
  {
    family: "euphoric-pop",
    line: "'Birds of a Feather' by Billie Eilish on repeat since my sister's wedding playlist; 'I'll love you till the day that I die' gets one more play, always.",
    scores: { titleClarity: 10, personalDetail: 9, replayMoment: 8, voice: 8, compression: 8 },
  },
  // --- groove-loop ------------------------------------------------------
  {
    family: "groove-loop",
    line: "Daft Punk's 'Get Lucky' has looped through every house party clean-up since 2013; that Nile Rodgers guitar riff is physically impossible to hear just once.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 8, voice: 7, compression: 8 },
  },
  {
    family: "groove-loop",
    line: "'Uptown Funk' by Mark Ronson and Bruno Mars on repeat at every family barbecue; the 'hot damn' call-and-response is where somebody always restarts it.",
    scores: { titleClarity: 10, personalDetail: 7, replayMoment: 8, voice: 7, compression: 8 },
  },
  {
    family: "groove-loop",
    line: "Stevie Wonder's 'Superstition' lives on repeat while I cook on Sundays; that opening clavinet riff hits and the song simply has to go around again.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 8, voice: 8, compression: 8 },
  },
  {
    family: "groove-loop",
    line: "'Le Freak' by Chic has been my cleaning-the-flat song for years; the 'freak out' chant in the chorus is the moment the loop earns another spin.",
    scores: { titleClarity: 9, personalDetail: 8, replayMoment: 8, voice: 7, compression: 8 },
  },
  // --- stadium-anthem ---------------------------------------------------
  {
    family: "stadium-anthem",
    line: "Queen's 'Bohemian Rhapsody' on repeat since a school trip bus singalong; the 'Galileo' opera section is the part nobody in my headphones lets pass once.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 9, voice: 7, compression: 8 },
  },
  {
    family: "stadium-anthem",
    line: "'Mr. Brightside' by The Killers has closed every night out since university; 'it was only a kiss' hits and the whole song starts again in my head.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 9, voice: 8, compression: 8 },
  },
  {
    family: "stadium-anthem",
    line: "Journey's 'Don't Stop Believin'' loops on every road trip with my brother; the piano intro alone makes us both reach for the repeat button.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 7, voice: 7, compression: 8 },
  },
  {
    family: "stadium-anthem",
    line: "'Sweet Caroline' by Neil Diamond on repeat after every home win I have seen live; the 'bah bah bah' from the crowd is the moment worth rewinding.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 9, voice: 7, compression: 8 },
  },
  // --- comfort-oldie ----------------------------------------------------
  {
    family: "comfort-oldie",
    line: "The Beatles' 'Hey Jude' has been on repeat since my dad played it on long drives; the endless 'na na na' outro is where I let it roll back to the start.",
    scores: { titleClarity: 10, personalDetail: 9, replayMoment: 8, voice: 8, compression: 8 },
  },
  {
    family: "comfort-oldie",
    line: "'Imagine' by John Lennon loops every New Year's morning in my flat; 'you may say I'm a dreamer' is the line that earns it one more quiet play.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 8, voice: 8, compression: 8 },
  },
  {
    family: "comfort-oldie",
    line: "Bill Withers' 'Lovely Day' on repeat through every grey Monday commute for a decade; that impossibly long held note is the moment I rewind for.",
    scores: { titleClarity: 10, personalDetail: 8, replayMoment: 9, voice: 8, compression: 8 },
  },
  {
    family: "comfort-oldie",
    line: "'What a Wonderful World' by Louis Armstrong has looped since my grandmother's kitchen radio; his gravelly first line is why it never plays just once.",
    scores: { titleClarity: 10, personalDetail: 9, replayMoment: 8, voice: 8, compression: 8 },
  },
];

function weightedTotal(c: Candidate): number {
  const s = c.scores;
  return (
    s.titleClarity * WEIGHTS.titleClarity +
    s.personalDetail * WEIGHTS.personalDetail +
    s.replayMoment * WEIGHTS.replayMoment +
    s.voice * WEIGHTS.voice +
    s.compression * WEIGHTS.compression
  );
}

function validate(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(`entry must be 1-200 characters, got ${line.length}`);
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("entry must be exactly one line");
  }
  if (!line.includes("'")) {
    throw new Error("entry must name a song title in quotes");
  }
}

function main(): void {
  if (CANDIDATES.length < 20) throw new Error("need at least 20 candidates");
  const families = new Set(CANDIDATES.map((c) => c.family));
  if (families.size < 4) throw new Error("need at least 4 families");
  for (const c of CANDIDATES) validate(c.line);

  // Seed the bracket by weighted total; ties break toward the shorter
  // line, then alphabetically, so the ordering is fully deterministic.
  const seeded = [...CANDIDATES].sort((a, b) => {
    const diff = weightedTotal(b) - weightedTotal(a);
    if (diff !== 0) return diff;
    if (a.line.length !== b.line.length) return a.line.length - b.line.length;
    return a.line.localeCompare(b.line);
  });

  // Round-robin among the top 6: each pair meets once, higher weighted
  // total wins the match, ties go to the higher seed.
  const finalists = seeded.slice(0, 6);
  const wins = new Map<Candidate, number>(finalists.map((c) => [c, 0]));
  for (let i = 0; i < finalists.length; i++) {
    for (let j = i + 1; j < finalists.length; j++) {
      const a = finalists[i];
      const b = finalists[j];
      const winner = weightedTotal(a) >= weightedTotal(b) ? a : b;
      wins.set(winner, (wins.get(winner) ?? 0) + 1);
    }
  }

  const champion = [...finalists].sort((a, b) => {
    const diff = (wins.get(b) ?? 0) - (wins.get(a) ?? 0);
    if (diff !== 0) return diff;
    return weightedTotal(b) - weightedTotal(a);
  })[0];

  validate(champion.line);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(process.cwd(), "output");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), champion.line + "\n", "utf8");
  console.log(champion.line);
}

main();
