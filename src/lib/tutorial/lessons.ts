// The "How to play" tutorial: short lessons on the core ideas of the main-series games,
// plus a second track on the card game (see cardLessons.ts).
// Each lesson is a few steps; a step is a list of blocks, or a quiz question.
// Examples point at real Pokémon and moves so players can open them in the app.

import { CARD_LESSONS } from './cardLessons';

export type Block =
  | { kind: 'text'; text: string }
  | { kind: 'tip'; text: string }
  | { kind: 'bullets'; items: { label: string; text: string }[] }
  // A Pokémon the player can open in the Pokédex.
  | { kind: 'pokemon'; id: number; name: string; caption: string }
  // A move the player can open on its move page.
  | { kind: 'move'; name: string; caption: string }
  // One attack against one Pokémon, with the multiplier worked out from the type chart.
  | { kind: 'matchup'; attack: string; defender: string; types: string[] }
  // Pick an attacking type and up to two defending types and see the result.
  | { kind: 'matchupExplorer' }
  // A turn order demo: who moves first, by priority then Speed.
  | { kind: 'turnOrder' };

export type Quiz = {
  question: string;
  choices: string[];
  answer: number; // index into choices
  explanation: string;
};

export type Step = { title: string; blocks: Block[] } | { title: string; quiz: Quiz };

export type TrackId = 'games' | 'cards';

export type Lesson = {
  id: string;
  track: TrackId;
  title: string;
  icon: string;
  summary: string;
  steps: Step[];
};

export const isQuiz = (step: Step): step is { title: string; quiz: Quiz } => 'quiz' in step;

const GAME_LESSONS: Lesson[] = [
  {
    id: 'basics',
    track: 'games',
    title: 'What is a Pokémon game?',
    icon: '🎒',
    summary: 'Your goal, your team, and how an adventure is laid out.',
    steps: [
      {
        title: 'You are a Trainer',
        blocks: [
          {
            kind: 'text',
            text: 'In the main Pokémon games you play a young Trainer setting out on a journey. You travel from town to town, meet wild Pokémon in tall grass, caves and water, and catch the ones you want on your team.',
          },
          {
            kind: 'text',
            text: 'Along the way you battle other Trainers. Winning earns money and experience, and your Pokémon grow stronger as they gain levels.',
          },
        ],
      },
      {
        title: 'The big goal',
        blocks: [
          {
            kind: 'text',
            text: 'Most games are built around a series of tough Trainers who each specialise in one type of Pokémon. Beat them all and you earn the right to challenge the strongest Trainers in the region for the title of Champion.',
          },
          {
            kind: 'text',
            text: 'There is also a second goal: fill your Pokédex by seeing and catching every kind of Pokémon. This app is a Pokédex too, so you can look up anything you meet.',
          },
          { kind: 'tip', text: 'There is no wrong way to play. Many players simply pick their favourites and explore.' },
        ],
      },
      {
        title: 'Your first partner',
        blocks: [
          {
            kind: 'text',
            text: 'Every adventure starts with a choice of three partner Pokémon: usually one Grass, one Fire and one Water type. Each is strong against one of the others and weak to the third, which is your first taste of how types work.',
          },
          { kind: 'pokemon', id: 1, name: 'bulbasaur', caption: 'Grass partner from the first games' },
          { kind: 'pokemon', id: 4, name: 'charmander', caption: 'Fire partner from the first games' },
          { kind: 'pokemon', id: 7, name: 'squirtle', caption: 'Water partner from the first games' },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'How many Pokémon can you carry with you at once?',
          choices: ['3', '4', '6', 'As many as you like'],
          answer: 2,
          explanation:
            'Your party holds up to six Pokémon. Any extras you catch are stored safely in a storage box and can be swapped in later.',
        },
      },
    ],
  },
  {
    id: 'types',
    track: 'games',
    title: 'Types and matchups',
    icon: '🔥',
    summary: 'Why Water beats Fire, and how two types stack.',
    steps: [
      {
        title: 'Every Pokémon has a type',
        blocks: [
          {
            kind: 'text',
            text: 'There are 18 types, such as Fire, Water, Grass, Electric and Dragon. Every Pokémon has one or two of them, and every move has exactly one.',
          },
          {
            kind: 'text',
            text: 'When a move hits, its type is compared with the target’s types. That decides whether the hit is strong, weak, or does nothing at all.',
          },
        ],
      },
      {
        title: 'Strong, weak, and no effect',
        blocks: [
          {
            kind: 'bullets',
            items: [
              { label: '2×', text: 'Super effective. The move does double damage.' },
              { label: '½×', text: 'Not very effective. The move does half damage.' },
              { label: '0×', text: 'No effect. The target is immune.' },
            ],
          },
          { kind: 'matchup', attack: 'water', defender: 'Charmander', types: ['fire'] },
          { kind: 'matchup', attack: 'fire', defender: 'Squirtle', types: ['water'] },
          { kind: 'matchup', attack: 'electric', defender: 'Diglett', types: ['ground'] },
        ],
      },
      {
        title: 'Two types multiply',
        blocks: [
          {
            kind: 'text',
            text: 'When a Pokémon has two types, the multipliers for both are multiplied together. Two weaknesses make a 4× weakness, and a weakness plus a resistance cancel out.',
          },
          { kind: 'matchup', attack: 'rock', defender: 'Charizard', types: ['fire', 'flying'] },
          { kind: 'matchup', attack: 'electric', defender: 'Gyarados', types: ['water', 'flying'] },
          { kind: 'matchup', attack: 'ice', defender: 'Kingdra', types: ['water', 'dragon'] },
          {
            kind: 'pokemon',
            id: 6,
            name: 'charizard',
            caption: 'Open Charizard and look at its Type matchups section',
          },
        ],
      },
      {
        title: 'Same-type bonus',
        blocks: [
          {
            kind: 'text',
            text: 'A Pokémon using a move that matches one of its own types gets a 50% damage boost. Players call this STAB (same-type attack bonus). A Fire Pokémon using a Fire move hits harder than a Normal Pokémon using the same move.',
          },
          { kind: 'tip', text: 'Good teams give each Pokémon moves of its own type, plus a move or two to cover its weaknesses.' },
        ],
      },
      {
        title: 'Try it yourself',
        blocks: [
          {
            kind: 'text',
            text: 'Pick an attacking type, then one or two defending types, and see how hard the hit lands.',
          },
          { kind: 'matchupExplorer' },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'Your opponent sends out Gyarados (Water and Flying). Which move type hits it hardest?',
          choices: ['Grass', 'Electric', 'Fire', 'Ground'],
          answer: 1,
          explanation:
            'Electric is super effective against both Water and Flying, so it does 4× damage. Ground does nothing at all, because Flying Pokémon are immune to it.',
        },
      },
      {
        title: 'One more',
        quiz: {
          question: 'A Normal-type move is used on a Ghost-type Pokémon. What happens?',
          choices: ['Double damage', 'Normal damage', 'Half damage', 'No effect'],
          answer: 3,
          explanation: 'Ghost Pokémon are immune to Normal moves. Normal Pokémon are also immune to Ghost moves.',
        },
      },
    ],
  },
  {
    id: 'stats',
    track: 'games',
    title: 'Stats',
    icon: '📊',
    summary: 'The six numbers that decide who hits harder and who moves first.',
    steps: [
      {
        title: 'The six stats',
        blocks: [
          {
            kind: 'bullets',
            items: [
              { label: 'HP', text: 'How much damage it can take. At zero HP it faints and can’t battle.' },
              { label: 'Attack', text: 'Power of its physical moves, like punches and bites.' },
              { label: 'Defense', text: 'How well it takes physical hits.' },
              { label: 'Sp. Atk', text: 'Power of its special moves, like beams and blasts.' },
              { label: 'Sp. Def', text: 'How well it takes special hits.' },
              { label: 'Speed', text: 'Who moves first each turn.' },
            ],
          },
        ],
      },
      {
        title: 'Base stats',
        blocks: [
          {
            kind: 'text',
            text: 'Each kind of Pokémon has base stats that set its strengths. Its real stats grow from those as it levels up. The Base stats bars on each Pokémon’s page in this app show them.',
          },
          { kind: 'pokemon', id: 143, name: 'snorlax', caption: 'Huge HP, but very slow' },
          { kind: 'pokemon', id: 65, name: 'alakazam', caption: 'Powerful special attacker, fragile against physical hits' },
          { kind: 'pokemon', id: 213, name: 'shuckle', caption: 'Enormous defenses, very little attack' },
          {
            kind: 'tip',
            text: 'Two Pokémon of the same kind can end up with slightly different stats. Don’t worry about that when you start out.',
          },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'Alakazam is strongest with which kind of move?',
          choices: ['Physical moves', 'Special moves', 'It doesn’t matter'],
          answer: 1,
          explanation:
            'Alakazam’s Sp. Atk is far higher than its Attack, so special moves are its best choice. Open its page to compare the bars.',
        },
      },
    ],
  },
  {
    id: 'moves',
    track: 'games',
    title: 'Moves',
    icon: '⚡',
    summary: 'Power, accuracy, PP, and the three kinds of move.',
    steps: [
      {
        title: 'Four moves each',
        blocks: [
          {
            kind: 'text',
            text: 'A Pokémon knows up to four moves at a time. It learns new ones as it levels up, and can be taught others with special items. When it already knows four, you choose which one to forget.',
          },
        ],
      },
      {
        title: 'Reading a move',
        blocks: [
          {
            kind: 'bullets',
            items: [
              { label: 'Power', text: 'How hard it hits. Higher is stronger.' },
              { label: 'Accuracy', text: 'The chance it lands, out of 100.' },
              { label: 'PP', text: 'How many times it can be used before you rest at a Pokémon Center.' },
            ],
          },
          { kind: 'move', name: 'surf', caption: 'Reliable Water move that always hits' },
          { kind: 'move', name: 'hydro-pump', caption: 'Hits harder than Surf, but can miss and has fewer uses' },
          { kind: 'tip', text: 'Stronger moves usually trade away accuracy or PP. A move that misses does no damage at all.' },
        ],
      },
      {
        title: 'Physical, special, status',
        blocks: [
          {
            kind: 'text',
            text: 'Each move falls into one of three classes. Physical moves use Attack against the target’s Defense. Special moves use Sp. Atk against Sp. Def. Status moves do no direct damage but change the battle, like raising your stats or putting the target to sleep.',
          },
          { kind: 'move', name: 'earthquake', caption: 'Physical' },
          { kind: 'move', name: 'thunderbolt', caption: 'Special' },
          { kind: 'move', name: 'swords-dance', caption: 'Status: sharply raises the user’s Attack' },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'A Pokémon with high Attack but low Sp. Atk should mostly use…',
          choices: ['Special moves', 'Physical moves', 'Only status moves'],
          answer: 1,
          explanation: 'Physical moves are powered by Attack, so they make the most of that Pokémon’s strength.',
        },
      },
    ],
  },
  {
    id: 'battles',
    track: 'games',
    title: 'How a battle works',
    icon: '⚔️',
    summary: 'Turns, turn order, fainting, switching, and status conditions.',
    steps: [
      {
        title: 'Taking turns',
        blocks: [
          {
            kind: 'text',
            text: 'Each turn, both sides choose an action at the same time: use a move, switch Pokémon, use an item, or (in wild battles) run away. Then the actions play out.',
          },
          {
            kind: 'text',
            text: 'Switching and items happen before moves. Moves go in order of priority first, then Speed. Some moves, like Quick Attack, have higher priority and almost always go first.',
          },
          { kind: 'move', name: 'quick-attack', caption: 'A priority move that strikes first' },
        ],
      },
      {
        title: 'Who goes first?',
        blocks: [
          { kind: 'text', text: 'Try changing the Speed and priority below to see who acts first.' },
          { kind: 'turnOrder' },
        ],
      },
      {
        title: 'Fainting and winning',
        blocks: [
          {
            kind: 'text',
            text: 'When a Pokémon’s HP reaches zero it faints and you must send in another. A Trainer battle ends when one side has no Pokémon left that can fight. Heal your team at a Pokémon Center between battles.',
          },
          {
            kind: 'tip',
            text: 'Switching costs your turn, but it can save a Pokémon from a super-effective hit. Bring in one that resists the attack.',
          },
        ],
      },
      {
        title: 'Status conditions',
        blocks: [
          {
            kind: 'bullets',
            items: [
              { label: 'Burn', text: 'Loses a little HP each turn, and its physical moves do less damage.' },
              { label: 'Poison', text: 'Loses HP each turn.' },
              { label: 'Paralysis', text: 'Speed drops, and it sometimes can’t move.' },
              { label: 'Sleep', text: 'Can’t move for a few turns.' },
              { label: 'Freeze', text: 'Can’t move until it thaws out.' },
            ],
          },
          { kind: 'text', text: 'Status lasts after battle until it wears off or is healed with an item or at a Pokémon Center.' },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'Your Pokémon is faster, but the opponent uses Quick Attack. Who moves first?',
          choices: ['Your Pokémon, because it is faster', 'The opponent, because of priority', 'It’s random'],
          answer: 1,
          explanation: 'Priority is checked before Speed. A higher-priority move goes first even if the user is slower.',
        },
      },
    ],
  },
  {
    id: 'catching',
    track: 'games',
    title: 'Catching and your team',
    icon: '🎯',
    summary: 'How to catch Pokémon and build a balanced team.',
    steps: [
      {
        title: 'How to catch',
        blocks: [
          {
            kind: 'text',
            text: 'In a wild battle, throw a Poké Ball to try to catch the Pokémon. Your chances go up when you:',
          },
          {
            kind: 'bullets',
            items: [
              { label: '1', text: 'Lower its HP. Weaken it, but don’t make it faint, or it’s gone.' },
              { label: '2', text: 'Give it a status condition. Sleep and freeze help the most.' },
              { label: '3', text: 'Use a better ball, like a Great Ball or Ultra Ball.' },
            ],
          },
          { kind: 'tip', text: 'Moves that can’t knock a Pokémon out, like False Swipe, are perfect for catching.' },
        ],
      },
      {
        title: 'Some are harder than others',
        blocks: [
          {
            kind: 'text',
            text: 'Each Pokémon has a capture rate from 3 to 255. Higher means easier to catch. You can see it in the Profile section of any Pokémon’s page.',
          },
          { kind: 'pokemon', id: 10, name: 'caterpie', caption: 'Capture rate 255: about as easy as it gets' },
          { kind: 'pokemon', id: 150, name: 'mewtwo', caption: 'Capture rate 3: bring a lot of balls' },
        ],
      },
      {
        title: 'Building a team',
        blocks: [
          {
            kind: 'text',
            text: 'A good team of six covers each other’s weaknesses. If three of your Pokémon are weak to Electric, one Electric opponent can beat them all.',
          },
          {
            kind: 'bullets',
            items: [
              { label: 'Mix types', text: 'Aim for different types so you always have a good answer.' },
              { label: 'Cover weaknesses', text: 'Pair Pokémon so one resists what the other fears.' },
              { label: 'Spread levels', text: 'Train several Pokémon, not just your partner.' },
            ],
          },
          {
            kind: 'tip',
            text: 'Star Pokémon in this app to save a shortlist, then check each one’s Type matchups to plan your team.',
          },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'Which is the best way to catch a wild Pokémon?',
          choices: [
            'Knock it out as fast as possible',
            'Lower its HP and put it to sleep, then throw a ball',
            'Throw a ball straight away at full HP',
          ],
          answer: 1,
          explanation: 'Low HP and a status condition both raise the catch chance. A fainted Pokémon can’t be caught.',
        },
      },
    ],
  },
  {
    id: 'evolution',
    track: 'games',
    title: 'Levels and evolution',
    icon: '✨',
    summary: 'Experience, levels, and the many ways Pokémon evolve.',
    steps: [
      {
        title: 'Levelling up',
        blocks: [
          {
            kind: 'text',
            text: 'Pokémon earn experience points by battling. Enough experience raises their level (up to 100), which raises their stats and can teach them new moves.',
          },
        ],
      },
      {
        title: 'Evolution',
        blocks: [
          {
            kind: 'text',
            text: 'Many Pokémon evolve into a new, stronger form. Evolution changes their look and stats, and sometimes their type. The most common trigger is reaching a certain level.',
          },
          { kind: 'pokemon', id: 4, name: 'charmander', caption: 'Evolves by level twice, ending as Charizard' },
          {
            kind: 'text',
            text: 'Others evolve in different ways: with a special stone, by being traded, through friendship, or by time of day or where they are.',
          },
          { kind: 'pokemon', id: 25, name: 'pikachu', caption: 'Evolves with a Thunder Stone' },
          { kind: 'pokemon', id: 67, name: 'machoke', caption: 'Evolves when traded' },
          {
            kind: 'pokemon',
            id: 133,
            name: 'eevee',
            caption: 'Can evolve into many different forms. See its Evolution section',
          },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'Which of these is NOT a way Pokémon evolve?',
          choices: ['Reaching a certain level', 'Using a special stone', 'Being traded', 'Losing a battle'],
          answer: 3,
          explanation: 'Level, stones, trades, friendship and more can all trigger evolution, but losing a battle never does.',
        },
      },
    ],
  },
  {
    id: 'strategy',
    track: 'games',
    title: 'Putting it all together',
    icon: '🏆',
    summary: 'Simple habits that win battles.',
    steps: [
      {
        title: 'A winning checklist',
        blocks: [
          {
            kind: 'bullets',
            items: [
              { label: 'Check types', text: 'Before each turn, ask: is my move super effective? Am I at risk?' },
              { label: 'Use STAB', text: 'Moves that match your Pokémon’s type hit 50% harder.' },
              { label: 'Play to stats', text: 'Use physical moves on high-Attack Pokémon, special on high Sp. Atk.' },
              { label: 'Switch smartly', text: 'Swap to a Pokémon that resists the hit you expect.' },
              { label: 'Stock up', text: 'Carry healing items and visit Pokémon Centers often.' },
            ],
          },
        ],
      },
      {
        title: 'Final quiz',
        quiz: {
          question:
            'Your Pikachu (Electric) faces Quagsire, a Water and Ground Pokémon. Pikachu knows Thunderbolt and Surf. Which should it use?',
          choices: [
            'Thunderbolt, because Electric beats Water',
            'Surf, because Thunderbolt won’t work at all',
            'They do the same damage',
          ],
          answer: 1,
          explanation:
            'Ground is immune to Electric, so Thunderbolt does nothing. Surf is resisted by Water (½×) but strong against Ground (2×), so it lands for normal damage. Even better: switch to a Grass Pokémon, which hits Water and Ground for 4×.',
        },
      },
      {
        title: 'You’re ready',
        blocks: [
          {
            kind: 'text',
            text: 'That’s everything you need to start an adventure. Keep this Pokédex handy: look up any Pokémon you meet to see its types, weaknesses, stats and how it evolves.',
          },
          { kind: 'tip', text: 'You can come back to any lesson from the How to play screen.' },
        ],
      },
    ],
  },
];

export type Track = { id: TrackId; title: string; summary: string; lessons: Lesson[] };

export const TRACKS: Track[] = [
  {
    id: 'games',
    title: 'The video games',
    summary: 'The ideas behind every main Pokémon game: types, stats, moves and battles.',
    lessons: GAME_LESSONS,
  },
  {
    id: 'cards',
    title: 'The card game',
    summary: 'How to play a two-player game of the Pokémon Trading Card Game.',
    lessons: CARD_LESSONS,
  },
];

export const LESSONS: Lesson[] = TRACKS.flatMap((t) => t.lessons);

// A lesson, its track, and the next lesson in the same track (null at the end of a track).
export function findLesson(id: string) {
  for (const track of TRACKS) {
    const index = track.lessons.findIndex((l) => l.id === id);
    if (index !== -1) return { lesson: track.lessons[index], index, track, next: track.lessons[index + 1] ?? null };
  }
  return null;
}
