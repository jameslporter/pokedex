import { Link } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { LESSONS } from '@/lib/tutorial/lessons';
import { resetTutorial, useCompletedLessons } from '@/lib/tutorial/progress';

export default function LearnScreen() {
  const completed = useCompletedLessons();
  const done = LESSONS.filter((l) => completed.includes(l.id)).length;
  const nextUp = LESSONS.find((l) => !completed.includes(l.id));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.intro}>
        <Text style={styles.title}>Learn to play Pokémon</Text>
        <Text style={styles.subtitle}>
          Short lessons on the ideas behind every main Pokémon game. Each takes a minute or two and ends with a
          quick question.
        </Text>
        <View style={styles.progressRow}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${(done / LESSONS.length) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {done} of {LESSONS.length}
          </Text>
        </View>
      </View>

      {LESSONS.map((lesson, i) => {
        const isDone = completed.includes(lesson.id);
        const isNext = lesson.id === nextUp?.id;
        return (
          <Link key={lesson.id} href={{ pathname: '/learn/[lesson]', params: { lesson: lesson.id } }} asChild>
            <Pressable
              style={styles.link}
              accessibilityLabel={`Lesson ${i + 1}: ${lesson.title}${isDone ? ', completed' : ''}`}
            >
              {({ pressed }) => (
                <View style={[styles.card, isNext && styles.cardNext, pressed && styles.pressed]}>
                  <View style={[styles.icon, isDone && styles.iconDone]}>
                    <Text style={styles.iconText}>{isDone ? '✓' : lesson.icon}</Text>
                  </View>
                  <View style={styles.cardText}>
                    <Text style={styles.lessonNumber}>
                      Lesson {i + 1}
                      {isNext ? ' · Up next' : ''}
                    </Text>
                    <Text style={styles.lessonTitle}>{lesson.title}</Text>
                    <Text style={styles.lessonSummary}>{lesson.summary}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </View>
              )}
            </Pressable>
          </Link>
        );
      })}

      {done > 0 ? (
        <Pressable onPress={() => void resetTutorial()} style={[styles.reset, styles.link]} accessibilityRole="button">
          <Text style={styles.resetText}>Reset progress</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#f2f2f7' },
  content: { padding: 16, paddingBottom: 48, gap: 10, width: '100%', maxWidth: 720, alignSelf: 'center' },
  intro: { gap: 8, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', color: '#1c1c1e' },
  subtitle: { fontSize: 16, lineHeight: 22, color: '#636366' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#e5e5ea', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: '#e3350d' },
  progressText: { fontSize: 14, fontWeight: '700', color: '#3a3a3c', fontVariant: ['tabular-nums'] },
  link: Platform.select({ web: { cursor: 'pointer' }, default: {} }),
  pressed: { opacity: 0.6 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardNext: { borderColor: '#e3350d' },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f2f2f7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDone: { backgroundColor: '#1f9d55' },
  iconText: { fontSize: 22, color: '#fff' },
  cardText: { flex: 1, gap: 2 },
  lessonNumber: { fontSize: 12, fontWeight: '700', color: '#8e8e93', textTransform: 'uppercase', letterSpacing: 0.5 },
  lessonTitle: { fontSize: 17, fontWeight: '700', color: '#1c1c1e' },
  lessonSummary: { fontSize: 14, color: '#636366' },
  chevron: { fontSize: 26, color: '#c7c7cc' },
  reset: { alignSelf: 'center', padding: 12, marginTop: 8 },
  resetText: { fontSize: 15, color: '#8e8e93' },
});
