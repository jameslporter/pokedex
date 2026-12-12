import { Link } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { LESSONS } from '@/lib/tutorial/lessons';
import { useCompletedLessons } from '@/lib/tutorial/progress';

// Entry point to the "How to play" tutorial, shown above the search bar on the home list.
export default function LearnBanner({ width }: { width: number }) {
  const completed = useCompletedLessons();
  const done = LESSONS.filter((l) => completed.includes(l.id)).length;
  const allDone = done === LESSONS.length;

  const title = allDone ? 'How to play' : done > 0 ? 'Keep learning how to play' : 'New to Pokémon?';
  const subtitle = allDone
    ? 'All lessons done. Revisit any time.'
    : done > 0
      ? `${done} of ${LESSONS.length} lessons done`
      : 'Learn the games and the card game in short lessons';

  // Link's asChild passes this style to an element on web, which can't take a
  // style array, so it's flattened into one object.
  return (
    <Link href="/learn" asChild>
      <Pressable style={StyleSheet.flatten([styles.link, { width }])} accessibilityLabel={`${title}. ${subtitle}`}>
        {({ pressed }) => (
          <View style={[styles.banner, pressed && styles.pressed]}>
            <Text style={styles.icon}>🎓</Text>
            <View style={styles.text}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            <Text style={styles.cta}>{allDone ? 'Review' : done > 0 ? 'Continue' : 'Start'}</Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: Platform.select({ web: { cursor: 'pointer' }, default: {} }),
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#e3350d',
  },
  pressed: { opacity: 0.6 },
  icon: { fontSize: 24 },
  text: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', color: '#1c1c1e' },
  subtitle: { fontSize: 13, color: '#636366' },
  cta: { fontSize: 15, fontWeight: '700', color: '#e3350d' },
});
