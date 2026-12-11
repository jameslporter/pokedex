import {
  CARDS,
  DECKS,
  ENERGY_LABELS,
  RESISTANCE_REDUCTION,
  resistanceOf,
  WEAKNESS_MULTIPLIER,
  weaknessOf,
  type Attack,
  type CardDef,
  type Cost,
  type EnergyCardDef,
  type PokemonCardDef,
  type SpecialCondition,
  type TrainerCardDef,
} from './cards';

// Rules engine for a two-player game played on one device (players pass it back and
// forth). Every function here is pure: it takes a game state and returns a new one,
// so the screen can keep the state in React and tests can replay games from a seed.

export const HAND_SIZE = 7;
export const PRIZE_COUNT = 6;
export const SUDDEN_DEATH_PRIZES = 1;
export const BENCH_SIZE = 5;
export const CONFUSION_DAMAGE = 30;
export const POISON_DAMAGE = 10;
export const BURN_DAMAGE = 20;

export type PlayerIndex = 0 | 1;

export type InPlayPokemon = {
  uid: string; // the card on top
  under: string[]; // the cards it evolved from
  energy: string[];
  damage: number;
  special: 'asleep' | 'confused' | 'paralyzed' | null; // these three replace each other
  poisoned: boolean;
  burned: boolean;
  paralyzedTurn: number;
  playedTurn: number; // turn it was put into play or last evolved
};

export type PlayerState = {
  name: string;
  deckId: string;
  deck: string[]; // top of the deck is index 0
  hand: string[];
  discard: string[];
  prizes: string[];
  active: InPlayPokemon | null;
  bench: InPlayPokemon[];
  mulligans: number;
  extraDraws: number; // cards this player may still draw because the other player took more mulligans
  setupDone: boolean;
};

export type Phase = 'setup' | 'play' | 'promote' | 'over';

export type GameState = {
  cards: Record<string, string>; // card uid → card id in CARDS
  players: [PlayerState, PlayerState];
  phase: Phase;
  turn: number; // counts both players' turns; 0 during setup
  current: PlayerIndex; // whose turn it is (or who is setting up)
  first: PlayerIndex;
  energyAttached: boolean;
  supporterPlayed: boolean;
  retreated: boolean;
  promoting: PlayerIndex[]; // players who must pick a new Active Pokémon
  // 'suddenDeath' when both players won at once in the same number of ways.
  winner: PlayerIndex | 'suddenDeath' | null;
  suddenDeath: boolean; // this game is a Sudden Death game (1 Prize card each)
  winReason: string | null;
  seed: number;
  log: string[];
};

export type Action =
  | { type: 'setActive'; uid: string }
  | { type: 'bench'; uid: string }
  | { type: 'returnToHand'; uid: string }
  | { type: 'finishSetup' }
  | { type: 'mulliganDraw' }
  | { type: 'evolve'; uid: string; target: string }
  | { type: 'attach'; uid: string; target: string }
  | { type: 'trainer'; uid: string; target?: string }
  | { type: 'retreat'; target: string }
  | { type: 'attack'; index: number }
  | { type: 'endTurn' }
  | { type: 'promote'; target: string };

export class IllegalMove extends Error {}

const other = (p: PlayerIndex): PlayerIndex => (p === 0 ? 1 : 0);

// ---------- Card lookups ----------

export function cardOf(state: GameState, uid: string): CardDef {
  return CARDS[state.cards[uid]];
}

export function pokemonOf(state: GameState, mon: InPlayPokemon): PokemonCardDef {
  return cardOf(state, mon.uid) as PokemonCardDef;
}

const isBasic = (card: CardDef) => card.kind === 'pokemon' && card.stage === 'basic';

// ---------- Random numbers (seeded, so a game can be replayed) ----------

function random(d: GameState): number {
  // mulberry32
  d.seed = (d.seed + 0x6d2b79f5) | 0;
  let t = d.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function flip(d: GameState, why: string): boolean {
  const heads = random(d) < 0.5;
  log(d, `Coin flip (${why}): ${heads ? 'heads' : 'tails'}.`);
  return heads;
}

function shuffle(d: GameState, cards: string[]) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random(d) * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
}

function log(d: GameState, text: string) {
  d.log.push(text);
}

// ---------- Setting up ----------

export function newGame(options: {
  decks: [string, string];
  names?: [string, string];
  seed?: number;
  suddenDeath?: boolean;
}): GameState {
  const names = options.names ?? ['Player 1', 'Player 2'];
  const d: GameState = {
    cards: {},
    players: [newPlayer(names[0], options.decks[0]), newPlayer(names[1], options.decks[1])],
    phase: 'setup',
    turn: 0,
    current: 0,
    first: 0,
    energyAttached: false,
    supporterPlayed: false,
    retreated: false,
    promoting: [],
    winner: null,
    winReason: null,
    suddenDeath: options.suddenDeath ?? false,
    seed: (options.seed ?? Math.floor(Math.random() * 2 ** 31)) | 0,
    log: [],
  };

  d.players.forEach((player, i) => {
    const deck = DECKS.find((x) => x.id === player.deckId);
    if (!deck) throw new Error(`Unknown deck ${player.deckId}`);
    for (const [cardId, count] of deck.cards) {
      for (let n = 0; n < count; n++) {
        const uid = `p${i}-${player.deck.length}`;
        d.cards[uid] = cardId;
        player.deck.push(uid);
      }
    }
    shuffle(d, player.deck);
  });

  d.first = flip(d, `${names[0]} calls heads to go first`) ? 0 : 1;
  d.current = d.first;
  log(d, `${names[d.first]} goes first.`);

  // Draw opening hands. A hand with no Basic Pokémon is shown, shuffled back and redrawn (a mulligan).
  for (const player of d.players) {
    for (;;) {
      player.hand = player.deck.splice(0, HAND_SIZE);
      if (player.hand.some((uid) => isBasic(cardOf(d, uid)))) break;
      player.mulligans++;
      log(d, `${player.name} has no Basic Pokémon in their hand, shows it, and draws a new hand (mulligan).`);
      player.deck.push(...player.hand);
      player.hand = [];
      shuffle(d, player.deck);
    }
  }
  // A player may draw up to 1 card for each mulligan the other player took beyond their own.
  d.players.forEach((player, i) => {
    player.extraDraws = Math.max(0, d.players[other(i as PlayerIndex)].mulligans - player.mulligans);
    player.prizes = player.deck.splice(0, d.suddenDeath ? SUDDEN_DEATH_PRIZES : PRIZE_COUNT);
  });
  log(d, `${d.players[d.current].name}: choose your Active Pokémon and Bench.`);
  return d;
}

function newPlayer(name: string, deckId: string): PlayerState {
  return { name, deckId, deck: [], hand: [], discard: [], prizes: [], active: null, bench: [], mulligans: 0, extraDraws: 0, setupDone: false };
}

function newInPlay(uid: string, turn: number): InPlayPokemon {
  return {
    uid,
    under: [],
    energy: [],
    damage: 0,
    special: null,
    poisoned: false,
    burned: false,
    paralyzedTurn: 0,
    playedTurn: turn,
  };
}

// ---------- Queries for the screen ----------

export function allInPlay(player: PlayerState): InPlayPokemon[] {
  return player.active ? [player.active, ...player.bench] : [...player.bench];
}

export function findInPlay(player: PlayerState, uid: string): InPlayPokemon | undefined {
  return allInPlay(player).find((p) => p.uid === uid);
}

export function hpLeft(state: GameState, mon: InPlayPokemon): number {
  return Math.max(0, pokemonOf(state, mon).hp - mon.damage);
}

export function conditionsOf(mon: InPlayPokemon): SpecialCondition[] {
  const list: SpecialCondition[] = [];
  if (mon.special) list.push(mon.special);
  if (mon.poisoned) list.push('poisoned');
  if (mon.burned) list.push('burned');
  return list;
}

// Whether the attached Energy pays for a cost. Typed costs are paid first, then
// Colorless by whatever is left.
export function canPay(state: GameState, energy: string[], cost: Cost[]): boolean {
  const left = energy.map((uid) => (cardOf(state, uid) as EnergyCardDef).type as string);
  for (const c of cost) {
    if (c === 'colorless') continue;
    const i = left.indexOf(c);
    if (i < 0) return false;
    left.splice(i, 1);
  }
  return left.length >= cost.filter((c) => c === 'colorless').length;
}

const isFirstTurn = (state: GameState) => state.turn === 1;
const noEvolveYet = (state: GameState) => state.turn <= 2; // nobody evolves on either player's first turn

// Why the current player's Active can't use this attack right now, or null if it can.
export function attackBlocked(state: GameState, index: number): string | null {
  if (state.phase !== 'play') return 'Not now.';
  const active = state.players[state.current].active;
  if (!active) return 'You have no Active Pokémon.';
  const attack = pokemonOf(state, active).attacks[index];
  if (!attack) return 'No such attack.';
  if (isFirstTurn(state)) return 'The player who goes first can’t attack on their first turn.';
  if (active.special === 'asleep') return 'Your Active Pokémon is Asleep.';
  if (active.special === 'paralyzed') return 'Your Active Pokémon is Paralyzed.';
  if (!canPay(state, active.energy, attack.cost)) return 'Not enough Energy attached.';
  return null;
}

export function retreatBlocked(state: GameState): string | null {
  if (state.phase !== 'play') return 'Not now.';
  const player = state.players[state.current];
  const active = player.active;
  if (!active) return 'You have no Active Pokémon.';
  if (state.retreated) return 'You already retreated this turn.';
  if (player.bench.length === 0) return 'You have no Benched Pokémon to switch in.';
  if (active.special === 'asleep') return 'Asleep Pokémon can’t retreat.';
  if (active.special === 'paralyzed') return 'Paralyzed Pokémon can’t retreat.';
  const cost = pokemonOf(state, active).retreat;
  if (active.energy.length < cost) return `Retreating costs ${cost} Energy.`;
  return null;
}

export type Choice = { label: string; action: Action };

const where = (player: PlayerState, mon: InPlayPokemon) =>
  mon === player.active ? 'Active' : `Bench ${player.bench.indexOf(mon) + 1}`;

// What the current player can do with a card in their hand.
export function handChoices(state: GameState, uid: string): Choice[] {
  const player = state.players[state.current];
  if (!player.hand.includes(uid)) return [];
  const card = cardOf(state, uid);
  const choices: Choice[] = [];
  const name = (mon: InPlayPokemon) => `${pokemonOf(state, mon).name} (${where(player, mon)})`;

  if (state.phase === 'setup') {
    if (!isBasic(card) || player.setupDone) return [];
    // The Active Pokémon is chosen first, so a player can't bench every Basic and be left without one.
    if (!player.active) return [{ label: 'Make Active', action: { type: 'setActive', uid } }];
    if (player.bench.length < BENCH_SIZE) choices.push({ label: 'Put on Bench', action: { type: 'bench', uid } });
    return choices;
  }
  if (state.phase !== 'play') return [];

  if (card.kind === 'pokemon') {
    if (card.stage === 'basic' && player.bench.length < BENCH_SIZE) {
      choices.push({ label: 'Put on Bench', action: { type: 'bench', uid } });
    }
    if (card.stage === 'stage1' && !noEvolveYet(state)) {
      for (const mon of allInPlay(player)) {
        if (pokemonOf(state, mon).id === card.evolvesFrom && mon.playedTurn < state.turn) {
          choices.push({ label: `Evolve ${name(mon)}`, action: { type: 'evolve', uid, target: mon.uid } });
        }
      }
    }
  } else if (card.kind === 'energy') {
    if (!state.energyAttached) {
      for (const mon of allInPlay(player)) {
        choices.push({ label: `Attach to ${name(mon)}`, action: { type: 'attach', uid, target: mon.uid } });
      }
    }
  } else {
    if (card.trainerType === 'supporter' && (state.supporterPlayed || isFirstTurn(state))) return [];
    choices.push(...trainerChoices(state, card, uid));
  }
  return choices;
}

function trainerChoices(state: GameState, card: TrainerCardDef, uid: string): Choice[] {
  const player = state.players[state.current];
  const play = (label: string, target?: string): Choice => ({ label, action: { type: 'trainer', uid, target } });
  const name = (mon: InPlayPokemon) => `${pokemonOf(state, mon).name} (${where(player, mon)})`;
  switch (card.effect) {
    case 'heal30':
      return allInPlay(player)
        .filter((mon) => mon.damage > 0)
        .map((mon) => play(`Heal ${name(mon)}`, mon.uid));
    case 'switch':
      return player.active ? player.bench.map((mon) => play(`Switch in ${name(mon)}`, mon.uid)) : [];
    case 'cure':
      return player.active && conditionsOf(player.active).length > 0 ? [play(`Cure ${name(player.active)}`)] : [];
    case 'searchBasic': {
      const found = new Map<string, string>();
      for (const deckUid of player.deck) {
        const def = cardOf(state, deckUid);
        if (isBasic(def)) found.set(def.id, def.name);
      }
      return [...found].map(([id, cardName]) => play(`Find ${cardName}`, id));
    }
    case 'draw3':
      return player.deck.length > 0 ? [play('Play: draw 3 cards')] : [];
    case 'newHand':
      return [play('Play: shuffle your hand in, draw 6')];
  }
}

// What the current player can do with one of their Benched Pokémon (outside the
// play phase: promoting a new Active, or taking it back during setup).
export function benchChoices(state: GameState, player: PlayerIndex, uid: string): Choice[] {
  const p = state.players[player];
  if (state.phase === 'promote' && state.promoting[0] === player) {
    return [{ label: 'Make Active', action: { type: 'promote', target: uid } }];
  }
  if (state.phase === 'setup' && state.current === player && !p.setupDone) {
    return [{ label: 'Back to hand', action: { type: 'returnToHand', uid } }];
  }
  return [];
}

// ---------- Applying moves ----------

export function apply(state: GameState, action: Action): GameState {
  if (state.phase === 'over') throw new IllegalMove('The game is over.');
  const d: GameState = JSON.parse(JSON.stringify(state));
  const player = d.players[d.current];

  const fromHand = (uid: string) => {
    const i = player.hand.indexOf(uid);
    if (i < 0) throw new IllegalMove('That card isn’t in your hand.');
    player.hand.splice(i, 1);
    return cardOf(d, uid);
  };
  const ownPokemon = (uid: string) => {
    const mon = findInPlay(player, uid);
    if (!mon) throw new IllegalMove('Pick one of your Pokémon in play.');
    return mon;
  };
  const requirePhase = (phase: Phase) => {
    if (d.phase !== phase) throw new IllegalMove('You can’t do that right now.');
  };

  switch (action.type) {
    case 'setActive': {
      requirePhase('setup');
      if (player.active) throw new IllegalMove('You already have an Active Pokémon.');
      if (!isBasic(cardOf(d, action.uid))) throw new IllegalMove('Only Basic Pokémon can start in play.');
      fromHand(action.uid);
      player.active = newInPlay(action.uid, 0);
      return d;
    }
    case 'returnToHand': {
      requirePhase('setup');
      if (player.active?.uid === action.uid) player.active = null;
      else {
        const i = player.bench.findIndex((m) => m.uid === action.uid);
        if (i < 0) throw new IllegalMove('That Pokémon isn’t yours.');
        player.bench.splice(i, 1);
      }
      player.hand.push(action.uid);
      return d;
    }
    case 'mulliganDraw': {
      requirePhase('setup');
      if (player.extraDraws <= 0 || player.deck.length === 0) throw new IllegalMove('You have no extra cards to draw.');
      player.extraDraws--;
      draw(d, player, 1);
      log(d, `${player.name} draws an extra card for the other player’s mulligan.`);
      return d;
    }
    case 'finishSetup': {
      requirePhase('setup');
      if (!player.active) throw new IllegalMove('Choose an Active Pokémon first.');
      player.setupDone = true;
      player.extraDraws = 0;
      const next = d.players[other(d.current)];
      if (!next.setupDone) {
        d.current = other(d.current);
        log(d, `${next.name}: choose your Active Pokémon and Bench.`);
        return d;
      }
      d.phase = 'play';
      d.current = d.first;
      for (const p of d.players) {
        log(d, `${p.name} reveals ${pokemonOf(d, p.active!).name} as their Active Pokémon.`);
      }
      startTurn(d, 1);
      return d;
    }
    case 'bench': {
      if (d.phase !== 'setup' && d.phase !== 'play') throw new IllegalMove('You can’t do that right now.');
      if (player.bench.length >= BENCH_SIZE) throw new IllegalMove('Your Bench is full.');
      const card = cardOf(d, action.uid);
      if (!isBasic(card)) throw new IllegalMove('Only Basic Pokémon go straight onto the Bench.');
      if (!player.active) throw new IllegalMove('Choose your Active Pokémon first.');
      fromHand(action.uid);
      player.bench.push(newInPlay(action.uid, d.turn));
      if (d.phase === 'play') log(d, `${player.name} puts ${card.name} on the Bench.`);
      return d;
    }
    case 'evolve': {
      requirePhase('play');
      const card = cardOf(d, action.uid);
      if (card.kind !== 'pokemon' || card.stage !== 'stage1') throw new IllegalMove('That card can’t evolve anything.');
      if (noEvolveYet(d)) throw new IllegalMove('No one can evolve on their first turn.');
      const mon = ownPokemon(action.target);
      const from = pokemonOf(d, mon);
      if (from.id !== card.evolvesFrom) throw new IllegalMove(`${card.name} evolves from a different Pokémon.`);
      if (mon.playedTurn >= d.turn) throw new IllegalMove('A Pokémon can’t evolve on the turn it came into play.');
      fromHand(action.uid);
      mon.under.push(mon.uid);
      mon.uid = action.uid;
      mon.playedTurn = d.turn;
      clearConditions(mon);
      log(d, `${player.name} evolves ${from.name} into ${card.name}.`);
      return d;
    }
    case 'attach': {
      requirePhase('play');
      if (d.energyAttached) throw new IllegalMove('You already attached an Energy this turn.');
      const card = cardOf(d, action.uid);
      if (card.kind !== 'energy') throw new IllegalMove('That isn’t an Energy card.');
      const mon = ownPokemon(action.target);
      fromHand(action.uid);
      mon.energy.push(action.uid);
      d.energyAttached = true;
      log(d, `${player.name} attaches ${card.name} to ${pokemonOf(d, mon).name}.`);
      return d;
    }
    case 'trainer': {
      requirePhase('play');
      const card = cardOf(d, action.uid);
      if (card.kind !== 'trainer') throw new IllegalMove('That isn’t a Trainer card.');
      if (!handChoices(state, action.uid).some((c) => c.action.type === 'trainer' && c.action.target === action.target)) {
        throw new IllegalMove(
          card.trainerType === 'supporter' && (d.supporterPlayed || isFirstTurn(d))
            ? 'You can play only one Supporter a turn, and none on the first turn of the game.'
            : `${card.name} would have no effect.`
        );
      }
      fromHand(action.uid);
      if (card.trainerType === 'supporter') d.supporterPlayed = true;
      log(d, `${player.name} plays ${card.name}.`);
      playTrainer(d, card, action.target);
      player.discard.push(action.uid);
      return d;
    }
    case 'retreat': {
      const blocked = retreatBlocked(d);
      if (blocked) throw new IllegalMove(blocked);
      const active = player.active!;
      const i = player.bench.findIndex((m) => m.uid === action.target);
      if (i < 0) throw new IllegalMove('Pick a Benched Pokémon to switch in.');
      const cost = pokemonOf(d, active).retreat;
      player.discard.push(...active.energy.splice(0, cost));
      clearConditions(active);
      player.active = player.bench[i];
      player.bench[i] = active;
      d.retreated = true;
      log(d, `${player.name} retreats ${pokemonOf(d, active).name} for ${pokemonOf(d, player.active).name}.`);
      return d;
    }
    case 'attack': {
      const blocked = attackBlocked(d, action.index);
      if (blocked) throw new IllegalMove(blocked);
      attack(d, action.index);
      return d;
    }
    case 'endTurn': {
      requirePhase('play');
      log(d, `${player.name} ends their turn.`);
      endTurn(d);
      return d;
    }
    case 'promote': {
      requirePhase('promote');
      const who = d.promoting[0];
      const p = d.players[who];
      const i = p.bench.findIndex((m) => m.uid === action.target);
      if (i < 0) throw new IllegalMove('Pick one of your Benched Pokémon.');
      p.active = p.bench.splice(i, 1)[0];
      d.promoting.shift();
      log(d, `${p.name} sends out ${pokemonOf(d, p.active).name}.`);
      if (d.promoting.length === 0) nextTurn(d);
      return d;
    }
  }
}

function clearConditions(mon: InPlayPokemon) {
  mon.special = null;
  mon.poisoned = false;
  mon.burned = false;
}

function draw(d: GameState, player: PlayerState, count: number) {
  player.hand.push(...player.deck.splice(0, count));
}

function playTrainer(d: GameState, card: TrainerCardDef, target: string | undefined) {
  const player = d.players[d.current];
  switch (card.effect) {
    case 'heal30': {
      const mon = findInPlay(player, target!)!;
      mon.damage = Math.max(0, mon.damage - 30);
      log(d, `${pokemonOf(d, mon).name} heals 30 damage.`);
      return;
    }
    case 'switch': {
      const i = player.bench.findIndex((m) => m.uid === target);
      const old = player.active!;
      clearConditions(old);
      player.active = player.bench[i];
      player.bench[i] = old;
      log(d, `${pokemonOf(d, player.active).name} switches in for ${pokemonOf(d, old).name}.`);
      return;
    }
    case 'cure':
      clearConditions(player.active!);
      log(d, `${pokemonOf(d, player.active!).name} recovers from its Special Conditions.`);
      return;
    case 'searchBasic': {
      const i = player.deck.findIndex((uid) => d.cards[uid] === target);
      const [found] = player.deck.splice(i, 1);
      player.hand.push(found);
      shuffle(d, player.deck);
      log(d, `${player.name} finds ${cardOf(d, found).name} and shuffles their deck.`);
      return;
    }
    case 'draw3':
      draw(d, player, 3);
      return;
    case 'newHand':
      player.deck.push(...player.hand.filter((uid) => uid !== target));
      player.hand = [];
      shuffle(d, player.deck);
      draw(d, player, 6);
      return;
  }
}

function attack(d: GameState, index: number) {
  const me = d.players[d.current];
  const them = d.players[other(d.current)];
  const attacker = me.active!;
  const attackerCard = pokemonOf(d, attacker);
  const move: Attack = attackerCard.attacks[index];
  log(d, `${attackerCard.name} uses ${move.name}.`);

  if (attacker.special === 'confused' && !flip(d, `${attackerCard.name} is Confused`)) {
    attacker.damage += CONFUSION_DAMAGE;
    log(d, `${attackerCard.name} hurts itself in its confusion for ${CONFUSION_DAMAGE} damage, and the attack fails.`);
    afterAttack(d);
    return;
  }

  const effect = move.effect;
  let damage = move.damage;
  if (effect?.kind === 'coinOrNothing' && !flip(d, move.name)) {
    log(d, `${move.name} does nothing.`);
    afterAttack(d);
    return;
  }
  if (effect?.kind === 'coinBonus' && flip(d, move.name)) damage += effect.bonus;

  const defender = them.active;
  if (defender) {
    const defenderCard = pokemonOf(d, defender);
    if (damage > 0) {
      if (weaknessOf(defenderCard) === attackerCard.type) {
        damage *= WEAKNESS_MULTIPLIER;
        log(d, `${defenderCard.name} is weak to ${ENERGY_LABELS[attackerCard.type]}: damage ×${WEAKNESS_MULTIPLIER}.`);
      }
      if (resistanceOf(defenderCard) === attackerCard.type) {
        damage = Math.max(0, damage - RESISTANCE_REDUCTION);
        log(d, `${defenderCard.name} resists ${ENERGY_LABELS[attackerCard.type]}: damage −${RESISTANCE_REDUCTION}.`);
      }
      defender.damage += damage;
      log(d, `${defenderCard.name} takes ${damage} damage.`);
    }
    if (effect?.kind === 'condition' && (!effect.coin || flip(d, move.name))) {
      giveCondition(d, defender, effect.condition);
      log(d, `${defenderCard.name} is now ${CONDITION_LABELS[effect.condition]}.`);
    }
  }
  if (effect?.kind === 'healSelf') attacker.damage = Math.max(0, attacker.damage - effect.amount);
  if (effect?.kind === 'selfDamage') {
    attacker.damage += effect.amount;
    log(d, `${attackerCard.name} takes ${effect.amount} damage too.`);
  }
  if (effect?.kind === 'benchDamage' && them.bench.length > 0) {
    for (const mon of them.bench) mon.damage += effect.amount;
    log(d, `Each of ${them.name}’s Benched Pokémon takes ${effect.amount} damage.`);
  }
  if (effect?.kind === 'draw') draw(d, me, effect.count);
  afterAttack(d);
}

export const CONDITION_LABELS: Record<SpecialCondition, string> = {
  asleep: 'Asleep',
  burned: 'Burned',
  confused: 'Confused',
  paralyzed: 'Paralyzed',
  poisoned: 'Poisoned',
};

function giveCondition(d: GameState, mon: InPlayPokemon, condition: SpecialCondition) {
  if (condition === 'poisoned') mon.poisoned = true;
  else if (condition === 'burned') mon.burned = true;
  else {
    mon.special = condition;
    if (condition === 'paralyzed') mon.paralyzedTurn = d.turn;
  }
}

// Attacking ends the turn.
function afterAttack(d: GameState) {
  knockOuts(d);
  if (d.winner === null) endTurn(d);
}

function endTurn(d: GameState) {
  checkup(d);
  knockOuts(d);
  if (d.winner !== null) return;
  if (d.promoting.length > 0) {
    d.phase = 'promote';
    log(d, `${d.players[d.promoting[0]].name}: choose a new Active Pokémon.`);
    return;
  }
  nextTurn(d);
}

function nextTurn(d: GameState) {
  d.phase = 'play';
  d.current = other(d.current);
  startTurn(d, d.turn + 1);
}

function startTurn(d: GameState, turn: number) {
  d.turn = turn;
  d.energyAttached = false;
  d.supporterPlayed = false;
  d.retreated = false;
  const player = d.players[d.current];
  if (player.deck.length === 0) {
    win(d, other(d.current), `${player.name} has no cards left to draw.`);
    return;
  }
  draw(d, player, 1);
  log(d, `Turn ${turn}: ${player.name} draws a card.`);
}

// Pokémon Checkup, between turns: Poison and Burn do damage, and Sleep, Burn and
// Paralysis may wear off.
function checkup(d: GameState) {
  for (const i of [d.current, other(d.current)]) {
    const mon = d.players[i].active;
    if (!mon) continue;
    const name = pokemonOf(d, mon).name;
    if (mon.poisoned) {
      mon.damage += POISON_DAMAGE;
      log(d, `${name} takes ${POISON_DAMAGE} Poison damage.`);
    }
    if (mon.burned) {
      mon.damage += BURN_DAMAGE;
      log(d, `${name} takes ${BURN_DAMAGE} Burn damage.`);
      if (flip(d, `${name} is Burned`)) {
        mon.burned = false;
        log(d, `${name} is no longer Burned.`);
      }
    }
    if (mon.special === 'asleep' && flip(d, `${name} is Asleep`)) {
      mon.special = null;
      log(d, `${name} wakes up.`);
    }
    // Paralysis lasts until the end of its owner's next turn.
    if (mon.special === 'paralyzed' && i === d.current && mon.paralyzedTurn < d.turn) {
      mon.special = null;
      log(d, `${name} is no longer Paralyzed.`);
    }
  }
}

// Knocks Out every Pokémon whose damage has reached its HP, hands out Prize cards,
// and checks the two ways to win that a Knock Out can bring.
function knockOuts(d: GameState) {
  // How many ways each player has just won: took their last Prize card, and/or
  // the other player has no Pokémon left to make Active.
  const ways: [number, number] = [0, 0];
  for (const owner of [0, 1] as PlayerIndex[]) {
    const player = d.players[owner];
    const taker = d.players[other(owner)];
    let tookPrize = false;
    for (const mon of allInPlay(player)) {
      const card = pokemonOf(d, mon);
      if (mon.damage < card.hp) continue;
      log(d, `${card.name} is Knocked Out!`);
      player.discard.push(mon.uid, ...mon.under, ...mon.energy);
      if (mon === player.active) player.active = null;
      else player.bench.splice(player.bench.indexOf(mon), 1);
      const prize = taker.prizes.shift();
      if (prize) {
        taker.hand.push(prize);
        tookPrize = true;
        log(d, `${taker.name} takes a Prize card (${taker.prizes.length} left).`);
      }
    }
    if (tookPrize && taker.prizes.length === 0) ways[other(owner)]++;
    if (!player.active) {
      if (player.bench.length === 0) ways[other(owner)]++;
      else if (!d.promoting.includes(owner)) d.promoting.push(owner);
    }
  }
  if (ways[0] === 0 && ways[1] === 0) return;
  if (ways[0] === ways[1]) {
    // Both won at once, each the same number of ways: play Sudden Death.
    d.phase = 'over';
    d.winner = 'suddenDeath';
    d.winReason = 'Both players won at the same moment, so it goes to Sudden Death: a new game with 1 Prize card each.';
    d.promoting = [];
    log(d, 'Both players won at the same moment. Sudden Death!');
    return;
  }
  // Winning both ways beats winning one way.
  const w: PlayerIndex = ways[0] > ways[1] ? 0 : 1;
  const loser = d.players[other(w)];
  const reasons = [
    d.players[w].prizes.length === 0 ? `${d.players[w].name} took all their Prize cards.` : null,
    !loser.active && loser.bench.length === 0 ? `${loser.name} has no Pokémon left in play.` : null,
  ].filter(Boolean);
  win(d, w, reasons.join(' '));
}

function win(d: GameState, winner: PlayerIndex, reason: string) {
  d.phase = 'over';
  d.winner = winner;
  d.winReason = reason;
  d.promoting = [];
  log(d, `${d.players[winner].name} wins! ${reason}`);
}
