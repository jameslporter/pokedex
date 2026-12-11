import { defensiveMatchups } from '../typeChart';

// The card pool for the two-player card game. Every card here is made up for this
// app: names come from the Pokédex, but the HP, attacks and effects are our own
// numbers, not copied from printed cards. Pokémon are drawn with the app's sprites.

// Energy types are the game types the four decks use. Attack costs may also ask
// for 'colorless', which any Energy pays.
export type EnergyType = 'fire' | 'water' | 'grass' | 'electric';
export type Cost = EnergyType | 'colorless';

export type SpecialCondition = 'asleep' | 'burned' | 'confused' | 'paralyzed' | 'poisoned';

export type AttackEffect =
  // Gives the Defending Pokémon a Special Condition (only on heads if `coin`).
  | { kind: 'condition'; condition: SpecialCondition; coin?: boolean }
  // Flip a coin. Heads: this attack does `bonus` more damage.
  | { kind: 'coinBonus'; bonus: number }
  // Flip a coin. Tails: this attack does nothing.
  | { kind: 'coinOrNothing' }
  // Heal this many damage from the attacking Pokémon.
  | { kind: 'healSelf'; amount: number }
  // This many damage to the attacking Pokémon too (no Weakness or Resistance).
  | { kind: 'selfDamage'; amount: number }
  // This many damage to each of the opponent's Benched Pokémon (no Weakness or Resistance).
  | { kind: 'benchDamage'; amount: number }
  // Draw this many cards.
  | { kind: 'draw'; count: number };

export type Attack = { name: string; cost: Cost[]; damage: number; effect?: AttackEffect };

export type PokemonCardDef = {
  kind: 'pokemon';
  id: string;
  dex: number; // Pokédex number, used for the sprite and the detail link
  name: string;
  stage: 'basic' | 'stage1';
  evolvesFrom?: string; // id of the card it evolves from
  hp: number;
  type: EnergyType | 'colorless'; // the card's own type, which decides Weakness hits
  gameTypes: string[]; // the Pokémon's types in the video games, for Weakness and Resistance
  attacks: Attack[];
  retreat: number;
};

export type TrainerEffect = 'heal30' | 'switch' | 'cure' | 'searchBasic' | 'draw3' | 'newHand';

export type TrainerCardDef = {
  kind: 'trainer';
  id: string;
  name: string;
  trainerType: 'item' | 'supporter';
  effect: TrainerEffect;
  text: string;
};

export type EnergyCardDef = { kind: 'energy'; id: string; name: string; type: EnergyType };

export type CardDef = PokemonCardDef | TrainerCardDef | EnergyCardDef;

const C = 'colorless' as const;

function basic(
  id: string,
  dex: number,
  name: string,
  hp: number,
  type: PokemonCardDef['type'],
  gameTypes: string[],
  retreat: number,
  attacks: Attack[]
): PokemonCardDef {
  return { kind: 'pokemon', id, dex, name, stage: 'basic', hp, type, gameTypes, retreat, attacks };
}

function stage1(from: string, card: PokemonCardDef): PokemonCardDef {
  return { ...card, stage: 'stage1', evolvesFrom: from };
}

const POKEMON: PokemonCardDef[] = [
  // Fire
  basic('charmander', 4, 'Charmander', 60, 'fire', ['fire'], 1, [
    { name: 'Scratch', cost: [C], damage: 10 },
    { name: 'Ember', cost: ['fire', C], damage: 30, effect: { kind: 'condition', condition: 'burned', coin: true } },
  ]),
  stage1('charmander', basic('charmeleon', 5, 'Charmeleon', 90, 'fire', ['fire'], 1, [
    { name: 'Slash', cost: [C, C], damage: 30 },
    { name: 'Flamethrower', cost: ['fire', 'fire', C], damage: 70 },
  ])),
  basic('vulpix', 37, 'Vulpix', 60, 'fire', ['fire'], 1, [
    { name: 'Will-O-Wisp', cost: ['fire'], damage: 10, effect: { kind: 'condition', condition: 'burned' } },
  ]),
  stage1('vulpix', basic('ninetales', 38, 'Ninetales', 100, 'fire', ['fire'], 1, [
    { name: 'Confuse Ray', cost: ['fire'], damage: 20, effect: { kind: 'condition', condition: 'confused' } },
    { name: 'Fire Spin', cost: ['fire', 'fire', C], damage: 80 },
  ])),
  basic('growlithe', 58, 'Growlithe', 70, 'fire', ['fire'], 1, [
    { name: 'Bite', cost: [C, C], damage: 20 },
    { name: 'Flame Wheel', cost: ['fire', C, C], damage: 40 },
  ]),
  stage1('growlithe', basic('arcanine', 59, 'Arcanine', 130, 'fire', ['fire'], 2, [
    { name: 'Extreme Speed', cost: [C, C], damage: 40 },
    { name: 'Flare Blitz', cost: ['fire', 'fire', C, C], damage: 130, effect: { kind: 'selfDamage', amount: 30 } },
  ])),

  // Water
  basic('squirtle', 7, 'Squirtle', 60, 'water', ['water'], 1, [
    { name: 'Tackle', cost: [C], damage: 10 },
    { name: 'Water Gun', cost: ['water', C], damage: 30 },
  ]),
  stage1('squirtle', basic('wartortle', 8, 'Wartortle', 90, 'water', ['water'], 1, [
    { name: 'Withdraw Bash', cost: ['water', C], damage: 30, effect: { kind: 'coinBonus', bonus: 30 } },
    { name: 'Hydro Pump', cost: ['water', 'water', C], damage: 70 },
  ])),
  basic('psyduck', 54, 'Psyduck', 60, 'water', ['water'], 1, [
    { name: 'Headache', cost: ['water'], damage: 10, effect: { kind: 'condition', condition: 'confused', coin: true } },
  ]),
  stage1('psyduck', basic('golduck', 55, 'Golduck', 100, 'water', ['water'], 1, [
    { name: 'Psy Splash', cost: ['water', C], damage: 40 },
    { name: 'Aqua Tail', cost: ['water', 'water', C], damage: 60, effect: { kind: 'coinBonus', bonus: 40 } },
  ])),
  basic('poliwag', 60, 'Poliwag', 60, 'water', ['water'], 1, [
    { name: 'Hypnosis', cost: [C], damage: 0, effect: { kind: 'condition', condition: 'asleep' } },
    { name: 'Bubble', cost: ['water', C], damage: 20 },
  ]),
  stage1('poliwag', basic('poliwhirl', 61, 'Poliwhirl', 90, 'water', ['water'], 1, [
    { name: 'Double Slap', cost: ['water', C], damage: 30, effect: { kind: 'coinBonus', bonus: 30 } },
    { name: 'Body Slam', cost: ['water', 'water', C], damage: 60, effect: { kind: 'condition', condition: 'paralyzed', coin: true } },
  ])),

  // Grass
  basic('bulbasaur', 1, 'Bulbasaur', 70, 'grass', ['grass', 'poison'], 1, [
    { name: 'Leech Seed', cost: ['grass', C], damage: 20, effect: { kind: 'healSelf', amount: 20 } },
  ]),
  stage1('bulbasaur', basic('ivysaur', 2, 'Ivysaur', 100, 'grass', ['grass', 'poison'], 2, [
    { name: 'Poison Powder', cost: ['grass', C], damage: 20, effect: { kind: 'condition', condition: 'poisoned' } },
    { name: 'Razor Leaf', cost: ['grass', 'grass', C], damage: 70 },
  ])),
  basic('oddish', 43, 'Oddish', 60, 'grass', ['grass', 'poison'], 1, [
    { name: 'Sleep Powder', cost: ['grass'], damage: 10, effect: { kind: 'condition', condition: 'asleep', coin: true } },
  ]),
  stage1('oddish', basic('gloom', 44, 'Gloom', 90, 'grass', ['grass', 'poison'], 2, [
    { name: 'Stun Spore', cost: ['grass', C], damage: 20, effect: { kind: 'condition', condition: 'paralyzed', coin: true } },
    { name: 'Acid', cost: ['grass', 'grass', C], damage: 60 },
  ])),
  basic('bellsprout', 69, 'Bellsprout', 50, 'grass', ['grass', 'poison'], 1, [
    { name: 'Vine Whip', cost: ['grass'], damage: 20 },
  ]),
  stage1('bellsprout', basic('weepinbell', 70, 'Weepinbell', 80, 'grass', ['grass', 'poison'], 1, [
    { name: 'Poison Jab', cost: ['grass', C], damage: 30, effect: { kind: 'condition', condition: 'poisoned' } },
    { name: 'Razor Leaf', cost: ['grass', 'grass', C], damage: 60 },
  ])),

  // Lightning
  basic('pikachu', 25, 'Pikachu', 60, 'electric', ['electric'], 1, [
    { name: 'Quick Attack', cost: [C], damage: 10, effect: { kind: 'coinBonus', bonus: 20 } },
    { name: 'Thunder Shock', cost: ['electric', C], damage: 30, effect: { kind: 'condition', condition: 'paralyzed', coin: true } },
  ]),
  stage1('pikachu', basic('raichu', 26, 'Raichu', 100, 'electric', ['electric'], 1, [
    { name: 'Spark', cost: ['electric', C], damage: 40, effect: { kind: 'benchDamage', amount: 10 } },
    { name: 'Thunder', cost: ['electric', 'electric', C], damage: 100, effect: { kind: 'selfDamage', amount: 30 } },
  ])),
  basic('magnemite', 81, 'Magnemite', 60, 'electric', ['electric', 'steel'], 1, [
    { name: 'Thunder Wave', cost: ['electric'], damage: 10, effect: { kind: 'condition', condition: 'paralyzed', coin: true } },
  ]),
  stage1('magnemite', basic('magneton', 82, 'Magneton', 100, 'electric', ['electric', 'steel'], 2, [
    { name: 'Tri Attack', cost: ['electric', C], damage: 30, effect: { kind: 'coinBonus', bonus: 30 } },
    { name: 'Zap Cannon', cost: ['electric', 'electric', C], damage: 80 },
  ])),
  basic('voltorb', 100, 'Voltorb', 60, 'electric', ['electric'], 1, [
    { name: 'Rollout', cost: [C], damage: 10 },
    { name: 'Self-Destruct', cost: ['electric', C], damage: 60, effect: { kind: 'selfDamage', amount: 60 } },
  ]),
  stage1('voltorb', basic('electrode', 101, 'Electrode', 90, 'electric', ['electric'], 1, [
    { name: 'Charge Beam', cost: ['electric'], damage: 20, effect: { kind: 'draw', count: 1 } },
    { name: 'Discharge', cost: ['electric', 'electric'], damage: 50, effect: { kind: 'benchDamage', amount: 10 } },
  ])),

  // Colorless (fit in any deck)
  basic('pidgey', 16, 'Pidgey', 50, 'colorless', ['normal', 'flying'], 1, [
    { name: 'Gust', cost: [C], damage: 10 },
  ]),
  stage1('pidgey', basic('pidgeotto', 17, 'Pidgeotto', 80, 'colorless', ['normal', 'flying'], 1, [
    { name: 'Wing Attack', cost: [C, C], damage: 30 },
    { name: 'Whirlwind', cost: [C, C, C], damage: 50 },
  ])),
  basic('rattata', 19, 'Rattata', 40, 'colorless', ['normal'], 1, [
    { name: 'Bite', cost: [C], damage: 20 },
  ]),
  stage1('rattata', basic('raticate', 20, 'Raticate', 80, 'colorless', ['normal'], 1, [
    { name: 'Hyper Fang', cost: [C, C], damage: 40, effect: { kind: 'coinOrNothing' } },
    { name: 'Super Fang', cost: [C, C, C], damage: 60 },
  ])),
];

const TRAINERS: TrainerCardDef[] = [
  { kind: 'trainer', id: 'healing-berry', name: 'Healing Berry', trainerType: 'item', effect: 'heal30', text: 'Heal 30 damage from 1 of your Pokémon.' },
  { kind: 'trainer', id: 'trade-places', name: 'Trade Places', trainerType: 'item', effect: 'switch', text: 'Switch your Active Pokémon with 1 of your Benched Pokémon.' },
  { kind: 'trainer', id: 'cure-spray', name: 'Cure Spray', trainerType: 'item', effect: 'cure', text: 'Your Active Pokémon recovers from all Special Conditions.' },
  { kind: 'trainer', id: 'poke-scout', name: 'Poké Scout', trainerType: 'item', effect: 'searchBasic', text: 'Search your deck for a Basic Pokémon, put it into your hand, then shuffle your deck.' },
  { kind: 'trainer', id: 'pep-talk', name: 'Pep Talk', trainerType: 'supporter', effect: 'draw3', text: 'Draw 3 cards.' },
  { kind: 'trainer', id: 'fresh-start', name: 'Fresh Start', trainerType: 'supporter', effect: 'newHand', text: 'Shuffle your hand into your deck, then draw 6 cards.' },
];

export const ENERGY_LABELS: Record<EnergyType | 'colorless', string> = {
  fire: 'Fire',
  water: 'Water',
  grass: 'Grass',
  electric: 'Lightning',
  colorless: 'Colorless',
};

const ENERGY: EnergyCardDef[] = (['fire', 'water', 'grass', 'electric'] as const).map((type) => ({
  kind: 'energy',
  id: `${type}-energy`,
  name: `${ENERGY_LABELS[type]} Energy`,
  type,
}));

export const CARDS: Record<string, CardDef> = Object.fromEntries(
  [...POKEMON, ...TRAINERS, ...ENERGY].map((card) => [card.id, card])
);

// Weakness: the attacking type that hurts this Pokémon most in the video games
// (2× damage on the card). Resistance: a type it takes no damage from in the
// video games (−30 on the card). Worked out from the app's own type chart.
export function weaknessOf(card: PokemonCardDef): string | null {
  return defensiveMatchups(card.gameTypes).weak[0]?.type ?? null;
}

export function resistanceOf(card: PokemonCardDef): string | null {
  return defensiveMatchups(card.gameTypes).immune[0]?.type ?? null;
}

export const WEAKNESS_MULTIPLIER = 2;
export const RESISTANCE_REDUCTION = 30;

export type DeckDef = { id: string; name: string; type: EnergyType; cards: [string, number][] };

// Each deck has 60 cards: 20 Pokémon, 12 Trainers and 28 Energy.
const TRAINER_SET: [string, number][] = [
  ['healing-berry', 3],
  ['trade-places', 2],
  ['cure-spray', 1],
  ['poke-scout', 3],
  ['pep-talk', 2],
  ['fresh-start', 1],
];

export const DECKS: DeckDef[] = [
  {
    id: 'fire',
    name: 'Blazing Fire',
    type: 'fire',
    cards: [
      ['charmander', 4], ['charmeleon', 3], ['vulpix', 3], ['ninetales', 2], ['growlithe', 3], ['arcanine', 2],
      ['rattata', 2], ['raticate', 1],
      ...TRAINER_SET,
      ['fire-energy', 28],
    ],
  },
  {
    id: 'water',
    name: 'Tidal Water',
    type: 'water',
    cards: [
      ['squirtle', 4], ['wartortle', 3], ['psyduck', 3], ['golduck', 2], ['poliwag', 3], ['poliwhirl', 2],
      ['pidgey', 2], ['pidgeotto', 1],
      ...TRAINER_SET,
      ['water-energy', 28],
    ],
  },
  {
    id: 'grass',
    name: 'Leafy Grass',
    type: 'grass',
    cards: [
      ['bulbasaur', 4], ['ivysaur', 3], ['oddish', 3], ['gloom', 2], ['bellsprout', 3], ['weepinbell', 2],
      ['rattata', 2], ['raticate', 1],
      ...TRAINER_SET,
      ['grass-energy', 28],
    ],
  },
  {
    id: 'electric',
    name: 'Crackling Lightning',
    type: 'electric',
    cards: [
      ['pikachu', 4], ['raichu', 3], ['magnemite', 3], ['magneton', 2], ['voltorb', 3], ['electrode', 2],
      ['pidgey', 2], ['pidgeotto', 1],
      ...TRAINER_SET,
      ['electric-energy', 28],
    ],
  },
];

export const deckSize = (deck: DeckDef) => deck.cards.reduce((n, [, count]) => n + count, 0);
