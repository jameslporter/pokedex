import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HandCard, PokemonDetails, PokemonSlot } from '@/components/cardGame/GameCards';
import type { PokemonCardDef } from '@/lib/cardGame/cards';
import {
  apply,
  attackBlocked,
  benchChoices,
  BENCH_SIZE,
  cardOf,
  findInPlay,
  handChoices,
  IllegalMove,
  pokemonOf,
  retreatBlocked,
  type Action,
  type Choice,
  type GameState,
  type PlayerIndex,
} from '@/lib/cardGame/engine';

// The game board for one two-player game. Players pass the device: whenever the
// player who must act changes, a cover screen hides the board until they tap in.

type Selection = { kind: 'hand' | 'mine' | 'theirs'; uid: string } | null;

export function Game({
  game,
  setGame,
  onQuit,
  onSuddenDeath,
  initialViewer = null,
  initialSelection = null,
}: {
  game: GameState;
  setGame: (g: GameState) => void;
  onQuit: () => void;
  onSuddenDeath: () => void;
  // For tests: start with this player's view showing and this card selected.
  initialViewer?: PlayerIndex | null;
  initialSelection?: Selection;
}) {
  // Whose private view (hand) is showing. null until the first player takes the device.
  const [viewer, setViewer] = useState<PlayerIndex | null>(initialViewer);
  const [selection, setSelection] = useState<Selection>(initialSelection);
  const [error, setError] = useState<string | null>(null);

  const actor: PlayerIndex = game.phase === 'promote' ? game.promoting[0] : game.current;
  const covered = game.phase !== 'over' && viewer !== actor;

  const act = useCallback(
    (action: Action) => {
      try {
        setGame(apply(game, action));
        setSelection(null);
        setError(null);
      } catch (e) {
        if (e instanceof IllegalMove) setError(e.message);
        else throw e;
      }
    },
    [game, setGame]
  );

  if (covered) {
    const name = game.players[actor].name;
    return (
      <View style={styles.cover}>
        <Text style={styles.title}>Pass the device to {name}</Text>
        <Text style={styles.body}>
          {game.phase === 'setup'
            ? `${name} sets up their Active Pokémon and Bench.`
            : game.phase === 'promote'
              ? `${name} needs to choose a new Active Pokémon.`
              : `It’s ${name}’s turn.`}
        </Text>
        <RecentLog game={game} count={6} />
        <Button label={`I'm ${name}`} primary onPress={() => setViewer(actor)} />
      </View>
    );
  }

  const me: PlayerIndex = game.phase === 'over' ? game.current : actor;
  const them: PlayerIndex = me === 0 ? 1 : 0;
  const mine = game.players[me];
  const theirs = game.players[them];

  return (
    <ScrollView contentContainerStyle={styles.board}>
      {game.phase === 'over' ? (
        <View style={styles.banner}>
          <Text style={styles.title}>
            {game.winner === 'suddenDeath' ? 'Sudden Death!' : `${game.players[game.winner!].name} wins!`}
          </Text>
          <Text style={styles.body}>{game.winReason}</Text>
          {game.winner === 'suddenDeath' ? (
            <Button label="Play Sudden Death" primary onPress={onSuddenDeath} />
          ) : (
            <Button label="New game" primary onPress={onQuit} />
          )}
        </View>
      ) : null}

      <PlayerInfo game={game} player={them} />
      <BenchRow game={game} player={them} selection={selection} onSelect={(uid) => setSelection({ kind: 'theirs', uid })} />
      <View style={styles.activeRow}>
        <PokemonSlot
          game={game}
          mon={theirs.active}
          big
          label="No Active Pokémon"
          selected={selection?.uid === theirs.active?.uid}
          onPress={theirs.active ? () => setSelection({ kind: 'theirs', uid: theirs.active!.uid }) : undefined}
        />
      </View>

      <TurnBar game={game} />

      <View style={styles.activeRow}>
        <PokemonSlot
          game={game}
          mon={mine.active}
          big
          label="Choose an Active Pokémon"
          selected={selection?.uid === mine.active?.uid}
          onPress={mine.active ? () => setSelection({ kind: 'mine', uid: mine.active!.uid }) : undefined}
        />
      </View>
      <BenchRow game={game} player={me} selection={selection} onSelect={(uid) => setSelection({ kind: 'mine', uid })} />
      <PlayerInfo game={game} player={me} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <ActionPanel game={game} me={me} selection={selection} act={act} />

      <Text style={styles.sectionLabel}>Your hand ({mine.hand.length})</Text>
      <ScrollView horizontal contentContainerStyle={styles.hand} showsHorizontalScrollIndicator={false}>
        {mine.hand.map((uid) => (
          <HandCard
            key={uid}
            card={cardOf(game, uid)}
            selected={selection?.uid === uid}
            playable={me === game.current && handChoices(game, uid).length > 0}
            onPress={() => setSelection({ kind: 'hand', uid })}
          />
        ))}
      </ScrollView>

      <RecentLog game={game} count={12} />
      <Button label="Quit game" onPress={onQuit} />
    </ScrollView>
  );
}

function PlayerInfo({ game, player }: { game: GameState; player: PlayerIndex }) {
  const p = game.players[player];
  return (
    <View style={styles.info}>
      <Text style={styles.infoName}>{p.name}</Text>
      <Text style={styles.infoStat}>Prizes {p.prizes.length}</Text>
      <Text style={styles.infoStat}>Deck {p.deck.length}</Text>
      <Text style={styles.infoStat}>Hand {p.hand.length}</Text>
      <Text style={styles.infoStat}>Discard {p.discard.length}</Text>
    </View>
  );
}

function BenchRow({
  game,
  player,
  selection,
  onSelect,
}: {
  game: GameState;
  player: PlayerIndex;
  selection: Selection;
  onSelect: (uid: string) => void;
}) {
  const bench = game.players[player].bench;
  return (
    <ScrollView horizontal contentContainerStyle={styles.bench} showsHorizontalScrollIndicator={false}>
      {Array.from({ length: BENCH_SIZE }, (_, i) => bench[i] ?? null).map((mon, i) => (
        <PokemonSlot
          key={mon?.uid ?? `empty-${i}`}
          game={game}
          mon={mon}
          label="Bench"
          selected={!!mon && selection?.uid === mon.uid}
          onPress={mon ? () => onSelect(mon.uid) : undefined}
        />
      ))}
    </ScrollView>
  );
}

function TurnBar({ game }: { game: GameState }) {
  if (game.phase === 'setup') {
    return <Text style={styles.turnBar}>Setup: {game.players[game.current].name} places their Pokémon</Text>;
  }
  if (game.phase === 'over') return null;
  const flags = [
    game.energyAttached ? 'Energy attached' : 'Energy not attached',
    game.supporterPlayed ? 'Supporter played' : null,
    game.retreated ? 'Retreated' : null,
  ].filter(Boolean);
  return (
    <View style={styles.turnBarWrap}>
      <Text style={styles.turnBar}>
        {game.suddenDeath ? 'Sudden Death · ' : ''}Turn {game.turn} · {game.players[game.current].name}
      </Text>
      {game.phase === 'play' ? <Text style={styles.turnFlags}>{flags.join(' · ')}</Text> : null}
    </View>
  );
}

function ActionPanel({
  game,
  me,
  selection,
  act,
}: {
  game: GameState;
  me: PlayerIndex;
  selection: Selection;
  act: (a: Action) => void;
}) {
  const mine = game.players[me];
  const details = useMemo(() => {
    if (!selection) return null;
    if (selection.kind === 'hand') {
      const card = cardOf(game, selection.uid);
      return card.kind === 'pokemon' ? card : null;
    }
    const owner = selection.kind === 'mine' ? mine : game.players[me === 0 ? 1 : 0];
    const mon = findInPlay(owner, selection.uid);
    return mon ? pokemonOf(game, mon) : null;
  }, [game, me, mine, selection]);

  let choices: Choice[] = [];
  let hint: string | null = null;
  let attacks: { label: string; index: number; blocked: string | null }[] = [];

  if (game.phase === 'over') return details ? <PokemonDetails card={details as PokemonCardDef} /> : null;

  if (selection?.kind === 'hand') {
    choices = handChoices(game, selection.uid);
    if (choices.length === 0) hint = cannotPlayHint(game, selection.uid);
  } else if (selection?.kind === 'mine') {
    const isActive = mine.active?.uid === selection.uid;
    if (game.phase === 'play' && isActive) {
      attacks = pokemonOf(game, mine.active!).attacks.map((a, index) => ({
        label: `${a.name}${a.damage ? ` (${a.damage})` : ''}`,
        index,
        blocked: attackBlocked(game, index),
      }));
      const blocked = retreatBlocked(game);
      if (!blocked) {
        const cost = pokemonOf(game, mine.active!).retreat;
        choices = mine.bench.map((mon) => ({
          label: `Retreat for ${pokemonOf(game, mon).name} (discard ${cost} Energy)`,
          action: { type: 'retreat', target: mon.uid },
        }));
      } else hint = `Retreat: ${blocked}`;
    } else {
      choices = benchChoices(game, me, selection.uid);
    }
  }

  return (
    <View style={styles.panel}>
      {game.phase === 'setup' ? (
        <Text style={styles.hint}>
          {mine.active
            ? 'Add Basic Pokémon to your Bench if you like, then tap Done.'
            : 'Tap a Basic Pokémon in your hand, then Make Active.'}
        </Text>
      ) : null}
      {game.phase === 'promote' ? <Text style={styles.hint}>Tap a Benched Pokémon to make it your Active Pokémon.</Text> : null}
      {game.phase === 'play' && !selection ? (
        <Text style={styles.hint}>Tap a card in your hand, or your Active Pokémon to attack or retreat.</Text>
      ) : null}

      {details ? <PokemonDetails card={details as PokemonCardDef} /> : null}

      {attacks.map((a) => (
        <Button
          key={a.index}
          label={`Attack: ${a.label}`}
          primary={!a.blocked}
          disabled={!!a.blocked}
          note={a.blocked}
          onPress={() => act({ type: 'attack', index: a.index })}
        />
      ))}
      {choices.map((c) => (
        <Button key={c.label} label={c.label} onPress={() => act(c.action)} />
      ))}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}

      {game.phase === 'setup' && mine.extraDraws > 0 ? (
        <Button
          label={`Draw an extra card (${mine.extraDraws} left)`}
          note="The other player took more mulligans, so you may draw these before you finish."
          onPress={() => act({ type: 'mulliganDraw' })}
        />
      ) : null}
      {game.phase === 'setup' && mine.active ? (
        <Button label="Done" primary onPress={() => act({ type: 'finishSetup' })} />
      ) : null}
      {game.phase === 'play' ? <Button label="End turn" onPress={() => act({ type: 'endTurn' })} /> : null}
    </View>
  );
}

function cannotPlayHint(game: GameState, uid: string): string {
  const card = cardOf(game, uid);
  if (game.phase === 'setup') return 'Only Basic Pokémon can be placed during setup.';
  if (game.phase !== 'play') return 'You can’t play cards right now.';
  if (card.kind === 'energy') return 'You already attached an Energy this turn.';
  if (card.kind === 'pokemon') {
    if (card.stage === 'basic') return 'Your Bench is full.';
    if (game.turn <= 2) return 'Nobody can evolve on their first turn.';
    return `None of your Pokémon in play can evolve into ${card.name} this turn.`;
  }
  if (card.trainerType === 'supporter') {
    if (game.turn === 1) return 'The player who goes first can’t play a Supporter on their first turn.';
    if (game.supporterPlayed) return 'You already played a Supporter this turn.';
  }
  return `${card.name} would have no effect right now.`;
}

function RecentLog({ game, count }: { game: GameState; count: number }) {
  const lines = game.log.slice(-count).reverse();
  return (
    <View style={styles.log}>
      <Text style={styles.sectionLabel}>What happened</Text>
      {lines.map((line, i) => (
        <Text key={game.log.length - i} style={[styles.logLine, i === 0 && styles.logLatest]}>
          {line}
        </Text>
      ))}
    </View>
  );
}

export function Button({
  label,
  onPress,
  primary,
  disabled,
  note,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
  disabled?: boolean;
  note?: string | null;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        primary && styles.buttonPrimary,
        disabled && styles.buttonDisabled,
        pressed && styles.pressed,
        pointer,
      ]}
    >
      <Text style={[styles.buttonText, primary && !disabled && styles.buttonTextPrimary]}>{label}</Text>
      {note ? <Text style={styles.buttonNote}>{note}</Text> : null}
    </Pressable>
  );
}

export const pointer = Platform.select({ web: { cursor: 'pointer' } as object, default: {} });

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: '#1c1c1e', textAlign: 'center' },
  body: { fontSize: 15, color: '#3a3a3c', lineHeight: 21 },
  cover: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  board: { padding: 12, gap: 10, maxWidth: 720, width: '100%', alignSelf: 'center' },
  banner: { backgroundColor: '#fff4cc', borderRadius: 12, padding: 14, gap: 8 },
  info: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 10 },
  infoName: { fontSize: 15, fontWeight: '700', color: '#1c1c1e' },
  infoStat: { fontSize: 13, color: '#636366', fontVariant: ['tabular-nums'] },
  bench: { gap: 6, paddingVertical: 2 },
  activeRow: { alignItems: 'center' },
  turnBarWrap: { alignItems: 'center', gap: 2, paddingVertical: 4 },
  turnBar: { fontSize: 14, fontWeight: '700', color: '#e3350d', textAlign: 'center' },
  turnFlags: { fontSize: 12, color: '#636366' },
  error: { color: '#c62828', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  panel: { gap: 8 },
  hint: { fontSize: 13, color: '#636366', textAlign: 'center' },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: '#636366', textTransform: 'uppercase' },
  hand: { gap: 8, paddingVertical: 6 },
  log: { gap: 3, backgroundColor: '#fff', borderRadius: 12, padding: 12, alignSelf: 'stretch' },
  logLine: { fontSize: 13, color: '#636366' },
  logLatest: { color: '#1c1c1e', fontWeight: '600' },
  button: {
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d1d6',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  buttonPrimary: { backgroundColor: '#e3350d', borderColor: '#e3350d' },
  buttonDisabled: { backgroundColor: '#e5e5ea', borderColor: '#e5e5ea' },
  buttonText: { fontSize: 15, fontWeight: '600', color: '#1c1c1e', textAlign: 'center' },
  buttonTextPrimary: { color: '#fff' },
  buttonNote: { fontSize: 12, color: '#636366', marginTop: 2, textAlign: 'center' },
  pressed: { opacity: 0.7 },
});
