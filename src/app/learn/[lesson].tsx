import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { LessonBlock, QuizCard } from '@/components/tutorial/LessonBlocks';
import { findLesson, isQuiz } from '@/lib/tutorial/lessons';
import { markLessonComplete } from '@/lib/tutorial/progress';

export default function LessonScreen() {
  const { lesson: lessonId } = useLocalSearchParams<{ lesson: string }>();
  const found = findLesson(lessonId);
  // Remount when moving to the next lesson so its steps start from the beginning.
  return found ? <Lesson key={found.lesson.id} {...found} /> : <NotFound />;
}

function Lesson({ lesson, index, track, next }: NonNullable<ReturnType<typeof findLesson>>) {
  const [stepIndex, setStepIndex] = useState(0);
  const [solved, setSolved] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const step = lesson.steps[stepIndex];
  const isLast = stepIndex === lesson.steps.length - 1;
  const blocked = isQuiz(step) && !solved.includes(stepIndex);

  const goTo = (i: number) => {
    setStepIndex(i);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const onNext = () => {
    if (!isLast) return goTo(stepIndex + 1);
    void markLessonComplete(lesson.id);
    setFinished(true);
  };

  if (finished) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ title: lesson.title }} />
        <View style={styles.finished}>
          <Text style={styles.finishedIcon}>🎉</Text>
          <Text style={styles.finishedTitle}>Lesson complete!</Text>
          <Text style={styles.finishedText}>
            {next
              ? `Next up: ${next.title}.`
              : track.id === 'cards'
                ? `You’ve finished all ${track.lessons.length} card game lessons. Time to shuffle up and play!`
                : `You’ve finished all ${track.lessons.length} video game lessons. Time to start your own adventure!`}
          </Text>
          {next ? (
            <PrimaryButton
              label="Next lesson"
              onPress={() => router.replace({ pathname: '/learn/[lesson]', params: { lesson: next.id } })}
            />
          ) : null}
          <SecondaryButton label="All lessons" onPress={() => router.dismissTo('/learn')} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: `${track.id === 'cards' ? 'Card game · ' : ''}Lesson ${index + 1}` }} />
      <View style={styles.dots} accessibilityLabel={`Step ${stepIndex + 1} of ${lesson.steps.length}`}>
        {lesson.steps.map((_, i) => (
          <View key={i} style={[styles.dot, i <= stepIndex && styles.dotOn]} />
        ))}
      </View>
      <ScrollView ref={scrollRef} style={styles.scroll} contentContainerStyle={styles.content}>
        {stepIndex === 0 ? <Text style={styles.lessonTitle}>{lesson.title}</Text> : null}
        <Text style={styles.stepTitle}>{step.title}</Text>
        {isQuiz(step) ? (
          <QuizCard
            key={stepIndex}
            quiz={step.quiz}
            solved={solved.includes(stepIndex)}
            onCorrect={() => setSolved((s) => [...s, stepIndex])}
          />
        ) : (
          step.blocks.map((block, i) => <LessonBlock key={`${stepIndex}-${i}`} block={block} />)
        )}
      </ScrollView>
      <View style={styles.footer}>
        <SecondaryButton
          label="Back"
          disabled={stepIndex === 0}
          onPress={() => goTo(stepIndex - 1)}
        />
        <PrimaryButton
          label={blocked ? 'Answer to continue' : isLast ? 'Finish lesson' : 'Next'}
          disabled={blocked}
          onPress={onNext}
          grow
        />
      </View>
    </View>
  );
}

// grow: fill the footer row's spare width. Left off on the finished screen, where
// the buttons sit in a column and growing would stretch the button down the screen.
function PrimaryButton({
  label,
  onPress,
  disabled,
  grow,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  grow?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        styles.primary,
        grow && styles.grow,
        styles.link,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, styles.secondary, styles.link, disabled && styles.hidden, pressed && styles.pressed]}
    >
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

function NotFound() {
  return (
    <View style={styles.finished}>
      <Text style={styles.finishedText}>That lesson doesn’t exist.</Text>
      <SecondaryButton label="All lessons" onPress={() => router.dismissTo('/learn')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  dots: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 16,
    paddingTop: 12,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  dot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#e5e5ea' },
  dotOn: { backgroundColor: '#e3350d' },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, gap: 14, width: '100%', maxWidth: 720, alignSelf: 'center' },
  lessonTitle: { fontSize: 14, fontWeight: '700', color: '#e3350d', textTransform: 'uppercase', letterSpacing: 0.5 },
  stepTitle: { fontSize: 26, fontWeight: '800', color: '#1c1c1e' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
    paddingBottom: 28,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#d1d1d6',
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  link: Platform.select({ web: { cursor: 'pointer' }, default: {} }),
  button: { paddingHorizontal: 20, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  primary: { backgroundColor: '#e3350d', minWidth: 200, maxWidth: 320 },
  grow: { flexGrow: 1 },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  secondary: { backgroundColor: '#f2f2f7' },
  secondaryText: { color: '#1c1c1e', fontSize: 17, fontWeight: '600' },
  disabled: { backgroundColor: '#c7c7cc' },
  hidden: { opacity: 0 },
  pressed: { opacity: 0.7 },
  finished: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 },
  finishedIcon: { fontSize: 56 },
  finishedTitle: { fontSize: 28, fontWeight: '800', color: '#1c1c1e' },
  finishedText: { fontSize: 17, color: '#636366', textAlign: 'center', marginBottom: 8 },
});
