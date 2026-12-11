import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Game, pointer } from '@/components/cardGame/Board';
import { typeColor } from '@/components/cardGame/GameCards';
import { DECKS } from '@/lib/cardGame/cards';
import { newGame, type GameState, type PlayerIndex } from '@/lib/cardGame/engine';

// A two-player Pokémon card game, played by passing one device back and forth.
// The rules live in src/lib/cardGame/engine.ts and the board in
// src/components/cardGame/Board.tsx; this screen picks the decks.

export default function CardGameScreen() {
  const [game, setGame] = useState<GameState | null>(null);
  const [decks, setDecks] = useState<[string, string]>(['fire', 'water']);
  // Counts games so a new game (such as Sudden Death) starts with a fresh board.
  const [gameNumber, setGameNumber] = useState(0);
  const start = (suddenDeath = false) => {
    setGame(newGame({ decks, suddenDeath }));
    setGameNumber((n) => n + 1);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Card game' }} />
      {game ? (
        <Game
          key={gameNumber}
          game={game}
          setGame={setGame}
          onQuit={() => setGame(null)}
          onSuddenDeath={() => start(true)}
        />
      ) : (
        <DeckPicker decks={decks} setDecks={setDecks} onStart={() => start()} />
      )}
    </View>
  );
}

function DeckPicker({
  decks,
  setDecks,
  onStart,
}: {
  decks: [string, string];
  setDecks: (d: [string, string]) => void;
  onStart: () => void;
}) {
  const [showRules, setShowRules] = useState(false);
  return (
    <ScrollView contentContainerStyle={styles.pickerContent}>
      <Text style={styles.title}>Two-player card game</Text>
      <Text style={styles.body}>
        Each player picks a 60-card deck, then you pass this device back and forth. Your hand stays hidden while
        the other player looks away.
      </Text>
      {([0, 1] as PlayerIndex[]).map((p) => (
        <View key={p} style={styles.pickRow}>
          <Text style={styles.pickLabel}>Player {p + 1}</Text>
          <View style={styles.deckChoices}>
            {DECKS.map((deck) => {
              const on = decks[p] === deck.id;
              return (
                <Pressable
                  key={deck.id}
                  onPress={() => setDecks(p === 0 ? [deck.id, decks[1]] : [decks[0], deck.id])}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  style={[
                    styles.deckChip,
                    { borderColor: typeColor(deck.type) },
                    on && { backgroundColor: typeColor(deck.type) },
                    pointer,
                  ]}
                >
                  <Text style={[styles.deckChipText, on && styles.deckChipTextOn]}>{deck.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      <Button label="Start game" primary onPress={onStart} />
      <Pressable onPress={() => setShowRules((v) => !v)} style={pointer}>
        <Text style={styles.link}>{showRules ? 'Hide the rules' : 'How to play'}</Text>
      </Pressable>
      {showRules ? <Rules /> : null}
    </ScrollView>
  );
}

function Rules() {
  const lines = [
    'Goal: take all 6 of your Prize cards, Knock Out every Pokémon your opponent has in play, or win when your opponent can’t draw a card at the start of their turn.',
    'Setup: you draw 7 cards. Put a Basic Pokémon face down as your Active Pokémon and up to 5 more on your Bench. A hand with no Basic Pokémon is shown, shuffled back and redrawn, and your opponent may draw an extra card for each one.',
    'Your turn: draw a card. Then, in any order: put Basic Pokémon on your Bench, evolve Pokémon, attach one Energy card, play Item cards, play one Supporter card, and retreat once. Attacking ends your turn.',
    'First turn: the player who goes first can’t attack or play a Supporter. Nobody can evolve on their first turn, or evolve a Pokémon the turn it came into play.',
    'Attacking: your Active Pokémon needs the Energy shown on the attack. Damage is doubled against a Weakness and reduced by 30 against a Resistance.',
    'Knock Outs: when a Pokémon’s damage reaches its HP, it goes to the discard pile and the other player takes a Prize card. Then its owner picks a new Active Pokémon from their Bench.',
    'Both win at once: whoever won in more ways wins. If it’s even, play Sudden Death, a new game with 1 Prize card each.',
    'Special Conditions: Asleep and Paralyzed Pokémon can’t attack or retreat. Confused Pokémon flip a coin to attack and hurt themselves on tails. Poisoned and Burned Pokémon take damage between turns. Retreating or evolving cures them.',
  ];
  return (
    <View style={styles.rules}>
      {lines.map((l) => (
        <Text key={l} style={styles.body}>
          {l}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f7' },
  pickerContent: { padding: 16, gap: 14, maxWidth: 640, width: '100%', alignSelf: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: '#1c1c1e', textAlign: 'center' },
  body: { fontSize: 15, color: '#3a3a3c', lineHeight: 21 },
  pickRow: { gap: 8 },
  pickLabel: { fontSize: 16, fontWeight: '700', color: '#1c1c1e' },
  deckChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  deckChip: { borderWidth: 2, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff' },
  deckChipText: { fontSize: 14, fontWeight: '600', color: '#1c1c1e' },
  deckChipTextOn: { color: '#fff' },
  link: { fontSize: 15, color: '#e3350d', fontWeight: '600', textAlign: 'center' },
  rules: { gap: 10, backgroundColor: '#fff', borderRadius: 12, padding: 14 },
});
