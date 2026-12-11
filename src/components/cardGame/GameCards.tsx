import { Link } from 'expo-router';
import { Image } from 'expo-image';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ENERGY_LABELS,
  resistanceOf,
  weaknessOf,
  RESISTANCE_REDUCTION,
  WEAKNESS_MULTIPLIER,
  type AttackEffect,
  type CardDef,
  type Cost,
  type PokemonCardDef,
} from '@/lib/cardGame/cards';
import {
  cardOf,
  CONDITION_LABELS,
  conditionsOf,
  hpLeft,
  pokemonOf,
  type GameState,
  type InPlayPokemon,
} from '@/lib/cardGame/engine';
import { formatName, spriteUrl, TYPE_COLORS } from '@/lib/pokeapi';

// Card faces are drawn by the app: a sprite, the type color and our own text.
// No printed card art or card text is used.

export const typeColor = (type: string) => (type === 'colorless' ? '#c7c7cc' : (TYPE_COLORS[type] ?? '#c7c7cc'));

export function EnergyDot({ type, size = 14 }: { type: Cost | string; size?: number }) {
  return (
    <View
      accessibilityLabel={`${ENERGY_LABELS[type as Cost] ?? type} Energy`}
      style={[styles.dot, { width: size, height: size, borderRadius: size / 2, backgroundColor: typeColor(type) }]}
    />
  );
}

function ConditionBadges({ mon }: { mon: InPlayPokemon }) {
  const list = conditionsOf(mon);
  if (list.length === 0) return null;
  return (
    <View style={styles.badges}>
      {list.map((c) => (
        <Text key={c} style={styles.badge}>
          {CONDITION_LABELS[c]}
        </Text>
      ))}
    </View>
  );
}

type SlotProps = {
  game: GameState;
  mon: InPlayPokemon | null;
  big?: boolean;
  selected?: boolean;
  onPress?: () => void;
  label?: string;
};

// A Pokémon in play: Active (big) or on the Bench.
export function PokemonSlot({ game, mon, big, selected, onPress, label }: SlotProps) {
  const width = big ? 150 : 92;
  if (!mon) {
    return (
      <View style={[styles.slot, styles.emptySlot, { width, minHeight: big ? 170 : 112 }]}>
        <Text style={styles.emptyText}>{label ?? 'Empty'}</Text>
      </View>
    );
  }
  const card = pokemonOf(game, mon);
  const left = hpLeft(game, mon);
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${card.name}, ${left} of ${card.hp} HP`}
      style={({ pressed }) => [
        styles.slot,
        { width, borderColor: typeColor(card.type), backgroundColor: typeColor(card.type) + '22' },
        selected && styles.selected,
        pressed && styles.pressed,
        Platform.OS === 'web' && onPress ? styles.pointer : null,
      ]}
    >
      <Image source={spriteUrl(card.dex)} style={big ? styles.bigSprite : styles.sprite} contentFit="contain" />
      <Text style={[styles.slotName, big && styles.bigName]} numberOfLines={1}>
        {card.name}
      </Text>
      <View style={styles.hpTrack}>
        <View
          style={[
            styles.hpFill,
            { width: `${(left / card.hp) * 100}%`, backgroundColor: left / card.hp > 0.5 ? '#34c759' : left / card.hp > 0.2 ? '#ff9f0a' : '#ff3b30' },
          ]}
        />
      </View>
      <Text style={styles.hpText}>
        {left}/{card.hp} HP
      </Text>
      <View style={styles.energyRow}>
        {mon.energy.map((uid) => (
          <EnergyDot key={uid} type={(cardOf(game, uid) as { type: string }).type} size={big ? 14 : 10} />
        ))}
      </View>
      <ConditionBadges mon={mon} />
    </Pressable>
  );
}

type HandCardProps = { card: CardDef; selected?: boolean; playable?: boolean; onPress: () => void };

export function HandCard({ card, selected, playable, onPress }: HandCardProps) {
  const color =
    card.kind === 'pokemon' ? typeColor(card.type) : card.kind === 'energy' ? typeColor(card.type) : '#8e8e93';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={card.name}
      style={({ pressed }) => [
        styles.handCard,
        { borderColor: color },
        !playable && styles.unplayable,
        selected && styles.selected,
        pressed && styles.pressed,
        Platform.OS === 'web' ? styles.pointer : null,
      ]}
    >
      {card.kind === 'pokemon' ? (
        <>
          <Image source={spriteUrl(card.dex)} style={styles.sprite} contentFit="contain" />
          <Text style={styles.handName} numberOfLines={1}>
            {card.name}
          </Text>
          <Text style={styles.handSub}>
            {card.stage === 'basic' ? 'Basic' : 'Stage 1'} · {card.hp} HP
          </Text>
        </>
      ) : card.kind === 'energy' ? (
        <>
          <View style={styles.energyCircleWrap}>
            <EnergyDot type={card.type} size={44} />
          </View>
          <Text style={styles.handName} numberOfLines={2}>
            {card.name}
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.trainerKind}>{card.trainerType === 'item' ? 'Item' : 'Supporter'}</Text>
          <Text style={styles.handName} numberOfLines={2}>
            {card.name}
          </Text>
          <Text style={styles.handSub} numberOfLines={4}>
            {card.text}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function CostRow({ cost }: { cost: Cost[] }) {
  return (
    <View style={styles.costRow}>
      {cost.map((c, i) => (
        <EnergyDot key={i} type={c} />
      ))}
    </View>
  );
}

export function effectText(effect: AttackEffect | undefined): string | null {
  if (!effect) return null;
  switch (effect.kind) {
    case 'condition':
      return effect.coin
        ? `Flip a coin. If heads, the Defending Pokémon is now ${CONDITION_LABELS[effect.condition]}.`
        : `The Defending Pokémon is now ${CONDITION_LABELS[effect.condition]}.`;
    case 'coinBonus':
      return `Flip a coin. If heads, this attack does ${effect.bonus} more damage.`;
    case 'coinOrNothing':
      return 'Flip a coin. If tails, this attack does nothing.';
    case 'healSelf':
      return `Heal ${effect.amount} damage from this Pokémon.`;
    case 'selfDamage':
      return `This Pokémon also does ${effect.amount} damage to itself.`;
    case 'benchDamage':
      return `This attack also does ${effect.amount} damage to each of your opponent’s Benched Pokémon.`;
    case 'draw':
      return `Draw ${effect.count} card${effect.count > 1 ? 's' : ''}.`;
  }
}

// The full text of a Pokémon card, shown when it's selected.
export function PokemonDetails({ card }: { card: PokemonCardDef }) {
  const weakness = weaknessOf(card);
  const resistance = resistanceOf(card);
  return (
    <View style={styles.details}>
      <View style={styles.detailsHeader}>
        <Text style={styles.detailsName}>{card.name}</Text>
        <Text style={styles.detailsHp}>{card.hp} HP</Text>
      </View>
      <Text style={styles.detailsSub}>
        {card.stage === 'basic' ? 'Basic Pokémon' : `Stage 1, evolves from ${formatName(card.evolvesFrom ?? '')}`} ·{' '}
        {ENERGY_LABELS[card.type]} type
      </Text>
      {card.attacks.map((a) => (
        <View key={a.name} style={styles.attack}>
          <View style={styles.attackHeader}>
            <CostRow cost={a.cost} />
            <Text style={styles.attackName}>{a.name}</Text>
            <Text style={styles.attackDamage}>{a.damage > 0 ? a.damage : ''}</Text>
          </View>
          {effectText(a.effect) ? <Text style={styles.attackText}>{effectText(a.effect)}</Text> : null}
        </View>
      ))}
      <Text style={styles.detailsSub}>
        Weakness: {weakness ? `${formatName(weakness)} ×${WEAKNESS_MULTIPLIER}` : 'none'} · Resistance:{' '}
        {resistance ? `${formatName(resistance)} −${RESISTANCE_REDUCTION}` : 'none'} · Retreat: {card.retreat}
      </Text>
      <Link href={{ pathname: '/pokemon/[id]', params: { id: String(card.dex) } }} style={styles.dexLink}>
        Open {card.name} in the Pokédex
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { borderWidth: 1, borderColor: '#00000033' },
  pointer: { cursor: 'pointer' } as object,
  slot: {
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 12,
    padding: 6,
    gap: 2,
    backgroundColor: '#fff',
  },
  emptySlot: { borderStyle: 'dashed', borderColor: '#c7c7cc', justifyContent: 'center' },
  emptyText: { color: '#8e8e93', fontSize: 12 },
  selected: { borderColor: '#0a84ff', borderWidth: 3, transform: [{ translateY: -3 }] },
  pressed: { opacity: 0.7 },
  unplayable: { opacity: 0.55 },
  sprite: { width: 56, height: 56 },
  bigSprite: { width: 96, height: 96 },
  slotName: { fontSize: 12, fontWeight: '700', color: '#1c1c1e' },
  bigName: { fontSize: 16 },
  hpTrack: { width: '100%', height: 6, borderRadius: 3, backgroundColor: '#e5e5ea', overflow: 'hidden' },
  hpFill: { height: 6 },
  hpText: { fontSize: 11, color: '#3a3a3c', fontVariant: ['tabular-nums'] },
  energyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, justifyContent: 'center', minHeight: 10 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, justifyContent: 'center' },
  badge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
    backgroundColor: '#5856d6',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    overflow: 'hidden',
  },
  handCard: {
    width: 104,
    height: 140,
    borderWidth: 2,
    borderRadius: 10,
    padding: 6,
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#fff',
  },
  handName: { fontSize: 12, fontWeight: '700', color: '#1c1c1e', textAlign: 'center' },
  handSub: { fontSize: 10, color: '#3a3a3c', textAlign: 'center' },
  trainerKind: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
    backgroundColor: '#8e8e93',
    paddingHorizontal: 6,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 4,
  },
  energyCircleWrap: { paddingVertical: 14 },
  costRow: { flexDirection: 'row', gap: 2, minWidth: 48 },
  details: { backgroundColor: '#fff', borderRadius: 12, padding: 12, gap: 6 },
  detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  detailsName: { fontSize: 18, fontWeight: '700', color: '#1c1c1e' },
  detailsHp: { fontSize: 16, fontWeight: '700', color: '#e3350d' },
  detailsSub: { fontSize: 12, color: '#636366' },
  attack: { gap: 2, paddingVertical: 4, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#d1d1d6' },
  attackHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  attackName: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1c1c1e' },
  attackDamage: { fontSize: 16, fontWeight: '700', color: '#1c1c1e', fontVariant: ['tabular-nums'] },
  attackText: { fontSize: 12, color: '#3a3a3c' },
  dexLink: { fontSize: 13, color: '#e3350d', fontWeight: '600' },
});
