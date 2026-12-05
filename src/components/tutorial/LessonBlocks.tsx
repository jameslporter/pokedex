import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatId, formatName, spriteUrl, TYPE_COLORS } from '@/lib/pokeapi';
import type { Block, Quiz } from '@/lib/tutorial/lessons';
import { ATTACK_TYPES, formatMultiplier, multiplierAgainst } from '@/lib/typeChart';

export function LessonBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case 'text':
      return <Text style={styles.body}>{block.text}</Text>;
    case 'tip':
      return (
        <View style={styles.tip}>
          <Text style={styles.tipLabel}>Tip</Text>
          <Text style={styles.tipText}>{block.text}</Text>
        </View>
      );
    case 'bullets':
      return (
        <View style={styles.bullets}>
          {block.items.map((item) => (
            <View key={item.label} style={styles.bullet}>
              <Text style={styles.bulletLabel}>{item.label}</Text>
              <Text style={styles.bulletText}>{item.text}</Text>
            </View>
          ))}
        </View>
      );
    case 'pokemon':
      return <PokemonExample id={block.id} name={block.name} caption={block.caption} />;
    case 'move':
      return <MoveExample name={block.name} caption={block.caption} />;
    case 'matchup':
      return <MatchupRow attack={block.attack} defender={block.defender} types={block.types} />;
    case 'matchupExplorer':
      return <MatchupExplorer />;
    case 'turnOrder':
      return <TurnOrderDemo />;
  }
}

function PokemonExample({ id, name, caption }: { id: number; name: string; caption: string }) {
  return (
    <Link href={{ pathname: '/pokemon/[id]', params: { id: String(id) } }} asChild>
      <Pressable style={styles.link} accessibilityHint="Opens this Pokémon in the Pokédex">
        {({ pressed }) => (
          <View style={[styles.example, pressed && styles.pressed]}>
            <Image source={spriteUrl(id)} style={styles.sprite} contentFit="contain" />
            <View style={styles.exampleText}>
              <Text style={styles.exampleTitle}>
                {formatName(name)} <Text style={styles.exampleId}>{formatId(id)}</Text>
              </Text>
              <Text style={styles.exampleCaption}>{caption}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function MoveExample({ name, caption }: { name: string; caption: string }) {
  return (
    <Link href={{ pathname: '/move/[name]', params: { name } }} asChild>
      <Pressable style={styles.link} accessibilityHint="Opens this move's page">
        {({ pressed }) => (
          <View style={[styles.example, pressed && styles.pressed]}>
            <View style={styles.moveBadge}>
              <Text style={styles.moveBadgeText}>MOVE</Text>
            </View>
            <View style={styles.exampleText}>
              <Text style={styles.exampleTitle}>{formatName(name)}</Text>
              <Text style={styles.exampleCaption}>{caption}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function TypeChip({ type, small }: { type: string; small?: boolean }) {
  return (
    <View style={[styles.typeChip, small && styles.typeChipSmall, { backgroundColor: TYPE_COLORS[type] ?? '#999' }]}>
      <Text style={[styles.typeText, small && styles.typeTextSmall]}>{formatName(type)}</Text>
    </View>
  );
}

function effectLabel(m: number) {
  if (m === 0) return 'No effect';
  if (m > 1) return 'Super effective';
  if (m < 1) return 'Not very effective';
  return 'Normal damage';
}

function effectColor(m: number) {
  if (m === 0) return '#3a3a3c';
  if (m > 1) return '#1f9d55';
  if (m < 1) return '#c0392b';
  return '#636366';
}

function MatchupRow({ attack, defender, types }: { attack: string; defender: string; types: string[] }) {
  const m = multiplierAgainst(attack, types);
  return (
    <View
      style={styles.matchup}
      accessible
      accessibilityLabel={`${formatName(attack)} move against ${defender}: ${formatMultiplier(m)}, ${effectLabel(m)}`}
    >
      <TypeChip type={attack} small />
      <Text style={styles.matchupArrow}>→</Text>
      <View style={styles.matchupDefender}>
        <Text style={styles.matchupName}>{defender}</Text>
        <View style={styles.row}>
          {types.map((t) => (
            <TypeChip key={t} type={t} small />
          ))}
        </View>
      </View>
      <View style={styles.matchupResult}>
        <Text style={[styles.multiplier, { color: effectColor(m) }]}>{formatMultiplier(m)}</Text>
        <Text style={[styles.effect, { color: effectColor(m) }]}>{effectLabel(m)}</Text>
      </View>
    </View>
  );
}

function TypePicker({
  selected,
  onPress,
  label,
}: {
  selected: string[];
  onPress: (type: string) => void;
  label: string;
}) {
  return (
    <View style={styles.pickerGroup}>
      <Text style={styles.pickerLabel}>{label}</Text>
      <View style={styles.picker}>
        {ATTACK_TYPES.map((type) => {
          const on = selected.includes(type);
          return (
            <Pressable
              key={type}
              onPress={() => onPress(type)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[
                styles.pickerChip,
                styles.link,
                on ? { backgroundColor: TYPE_COLORS[type] } : { borderColor: TYPE_COLORS[type] },
              ]}
            >
              <Text style={[styles.pickerText, on && styles.pickerTextOn]}>{formatName(type)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function MatchupExplorer() {
  const [attack, setAttack] = useState('fire');
  const [defend, setDefend] = useState<string[]>(['grass']);
  const m = multiplierAgainst(attack, defend);

  const toggleDefend = (type: string) =>
    setDefend((current) =>
      current.includes(type) ? current.filter((t) => t !== type) : [...current, type].slice(-2)
    );

  return (
    <View style={styles.widget}>
      <TypePicker label="Attacking move type" selected={[attack]} onPress={setAttack} />
      <TypePicker label="Defending Pokémon (pick up to 2)" selected={defend} onPress={toggleDefend} />
      <View style={[styles.result, { borderColor: effectColor(m) }]} accessibilityLiveRegion="polite">
        {defend.length === 0 ? (
          <Text style={styles.body}>Pick at least one defending type.</Text>
        ) : (
          <>
            <View style={[styles.row, styles.center]}>
              <TypeChip type={attack} />
              <Text style={styles.matchupArrow}>→</Text>
              {defend.map((t) => (
                <TypeChip key={t} type={t} />
              ))}
            </View>
            <Text style={[styles.bigMultiplier, { color: effectColor(m) }]}>{formatMultiplier(m)}</Text>
            <Text style={[styles.effect, { color: effectColor(m) }]}>{effectLabel(m)}</Text>
          </>
        )}
      </View>
    </View>
  );
}

function Stepper({ label, value, onChange, min, max, step }: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  return (
    <View style={styles.stepper}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.row}>
        <Pressable
          onPress={() => onChange(Math.max(min, value - step))}
          style={[styles.stepperButton, styles.link]}
          accessibilityRole="button"
          accessibilityLabel={`Lower ${label}`}
        >
          <Text style={styles.stepperButtonText}>−</Text>
        </Pressable>
        <Text style={styles.stepperValue}>{value > 0 && label === 'Priority' ? `+${value}` : value}</Text>
        <Pressable
          onPress={() => onChange(Math.min(max, value + step))}
          style={[styles.stepperButton, styles.link]}
          accessibilityRole="button"
          accessibilityLabel={`Raise ${label}`}
        >
          <Text style={styles.stepperButtonText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

type Side = { speed: number; priority: number };

function TurnOrderDemo() {
  const [you, setYou] = useState<Side>({ speed: 90, priority: 0 });
  const [foe, setFoe] = useState<Side>({ speed: 110, priority: 0 });

  let verdict: string;
  let reason: string;
  if (you.priority !== foe.priority) {
    verdict = you.priority > foe.priority ? 'You move first' : 'Opponent moves first';
    reason = 'The move with higher priority always goes first, whatever the Speed.';
  } else if (you.speed !== foe.speed) {
    verdict = you.speed > foe.speed ? 'You move first' : 'Opponent moves first';
    reason = 'Same priority, so the faster Pokémon goes first.';
  } else {
    verdict = 'It’s a coin flip';
    reason = 'Same priority and same Speed: the game picks at random.';
  }

  return (
    <View style={styles.widget}>
      <View style={styles.sides}>
        <View style={styles.side}>
          <Text style={styles.sideTitle}>Your Pokémon</Text>
          <Stepper label="Speed" value={you.speed} min={10} max={200} step={10} onChange={(speed) => setYou({ ...you, speed })} />
          <Stepper label="Priority" value={you.priority} min={0} max={2} step={1} onChange={(priority) => setYou({ ...you, priority })} />
        </View>
        <View style={styles.side}>
          <Text style={styles.sideTitle}>Opponent</Text>
          <Stepper label="Speed" value={foe.speed} min={10} max={200} step={10} onChange={(speed) => setFoe({ ...foe, speed })} />
          <Stepper label="Priority" value={foe.priority} min={0} max={2} step={1} onChange={(priority) => setFoe({ ...foe, priority })} />
        </View>
      </View>
      <View style={styles.result} accessibilityLiveRegion="polite">
        <Text style={styles.verdict}>{verdict}</Text>
        <Text style={styles.reason}>{reason}</Text>
      </View>
    </View>
  );
}

// A multiple-choice question. Wrong picks can be retried; `onCorrect` fires once it's answered right.
export function QuizCard({ quiz, solved, onCorrect }: { quiz: Quiz; solved: boolean; onCorrect: () => void }) {
  const [wrong, setWrong] = useState<number[]>([]);

  return (
    <View style={styles.quiz}>
      <Text style={styles.question}>{quiz.question}</Text>
      {quiz.choices.map((choice, i) => {
        const isAnswer = solved && i === quiz.answer;
        const isWrong = wrong.includes(i);
        return (
          <Pressable
            key={choice}
            disabled={solved || isWrong}
            onPress={() => (i === quiz.answer ? onCorrect() : setWrong([...wrong, i]))}
            accessibilityRole="button"
            accessibilityState={{ disabled: solved || isWrong, selected: isAnswer }}
            style={[styles.choice, styles.link, isAnswer && styles.choiceRight, isWrong && styles.choiceWrong]}
          >
            <Text style={[styles.choiceText, isWrong && styles.choiceTextWrong]}>
              {isAnswer ? '✓ ' : isWrong ? '✗ ' : ''}
              {choice}
            </Text>
          </Pressable>
        );
      })}
      {solved ? (
        <View style={styles.explain} accessibilityLiveRegion="polite">
          <Text style={styles.explainTitle}>Correct!</Text>
          <Text style={styles.body}>{quiz.explanation}</Text>
        </View>
      ) : wrong.length > 0 ? (
        <Text style={styles.tryAgain} accessibilityLiveRegion="polite">
          Not quite. Try another answer.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { fontSize: 17, lineHeight: 25, color: '#3a3a3c' },
  link: Platform.select({ web: { cursor: 'pointer' }, default: {} }),
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  center: { justifyContent: 'center' },
  tip: { backgroundColor: '#fff4cc', borderRadius: 12, padding: 14, gap: 4 },
  tipLabel: { fontSize: 13, fontWeight: '800', color: '#8a6d00', textTransform: 'uppercase', letterSpacing: 0.5 },
  tipText: { fontSize: 16, lineHeight: 22, color: '#3a3a3c' },
  bullets: { gap: 10 },
  bullet: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  bulletLabel: {
    minWidth: 72,
    fontSize: 15,
    fontWeight: '800',
    color: '#e3350d',
    paddingTop: 1,
  },
  bulletText: { flex: 1, fontSize: 16, lineHeight: 22, color: '#3a3a3c' },
  example: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f2f2f7',
    borderRadius: 12,
    padding: 10,
  },
  sprite: { width: 56, height: 56 },
  exampleText: { flex: 1, gap: 2 },
  exampleTitle: { fontSize: 16, fontWeight: '700', color: '#1c1c1e' },
  exampleId: { fontSize: 13, fontWeight: '500', color: '#8e8e93', fontVariant: ['tabular-nums'] },
  exampleCaption: { fontSize: 14, color: '#636366' },
  chevron: { fontSize: 26, color: '#c7c7cc', paddingHorizontal: 4 },
  moveBadge: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#1c1c1e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moveBadgeText: { color: '#fff', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  typeChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  typeChipSmall: { paddingHorizontal: 8, paddingVertical: 2 },
  typeText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  typeTextSmall: { fontSize: 12 },
  matchup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f2f2f7',
    borderRadius: 12,
    padding: 10,
  },
  matchupArrow: { fontSize: 18, color: '#8e8e93' },
  matchupDefender: { flex: 1, gap: 4 },
  matchupName: { fontSize: 15, fontWeight: '700', color: '#1c1c1e' },
  matchupResult: { alignItems: 'flex-end' },
  multiplier: { fontSize: 20, fontWeight: '800', fontVariant: ['tabular-nums'] },
  effect: { fontSize: 12, fontWeight: '700' },
  widget: { gap: 14 },
  pickerGroup: { gap: 6 },
  pickerLabel: { fontSize: 13, fontWeight: '700', color: '#636366', textTransform: 'uppercase', letterSpacing: 0.5 },
  picker: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pickerChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 2, borderColor: 'transparent' },
  pickerText: { fontSize: 13, fontWeight: '600', color: '#3a3a3c' },
  pickerTextOn: { color: '#fff', fontWeight: '700' },
  result: {
    alignItems: 'center',
    gap: 6,
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#e5e5ea',
    backgroundColor: '#fff',
  },
  bigMultiplier: { fontSize: 40, fontWeight: '800', fontVariant: ['tabular-nums'] },
  sides: { flexDirection: 'row', gap: 12 },
  side: { flex: 1, backgroundColor: '#f2f2f7', borderRadius: 12, padding: 12, gap: 10 },
  sideTitle: { fontSize: 15, fontWeight: '700', color: '#1c1c1e' },
  stepper: { gap: 4 },
  stepperLabel: { fontSize: 13, color: '#636366' },
  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonText: { fontSize: 20, fontWeight: '700', color: '#e3350d' },
  stepperValue: { minWidth: 40, textAlign: 'center', fontSize: 18, fontWeight: '700', color: '#1c1c1e', fontVariant: ['tabular-nums'] },
  verdict: { fontSize: 20, fontWeight: '800', color: '#1c1c1e' },
  reason: { fontSize: 15, color: '#636366', textAlign: 'center' },
  quiz: { gap: 10 },
  question: { fontSize: 18, lineHeight: 25, fontWeight: '700', color: '#1c1c1e', marginBottom: 4 },
  choice: { borderRadius: 12, borderWidth: 2, borderColor: '#d1d1d6', paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#fff' },
  choiceRight: { borderColor: '#1f9d55', backgroundColor: '#e8f7ee' },
  choiceWrong: { borderColor: '#f2c4bf', backgroundColor: '#fdf0ef' },
  choiceText: { fontSize: 16, color: '#1c1c1e' },
  choiceTextWrong: { color: '#a1281c' },
  tryAgain: { fontSize: 15, color: '#a1281c', fontWeight: '600' },
  explain: { backgroundColor: '#e8f7ee', borderRadius: 12, padding: 14, gap: 4 },
  explainTitle: { fontSize: 16, fontWeight: '800', color: '#1f9d55' },
});
