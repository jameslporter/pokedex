import { Link } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

// Header button on the list screen that opens the two-player card game.
export default function CardGameHeaderLink() {
  return (
    <Link href="/card-game" asChild>
      <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="Play the card game" style={styles.link}>
        {({ pressed }) => (
          <View style={[styles.button, pressed && styles.pressed]}>
            <Text style={styles.text}>Play</Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: Platform.select({ web: { cursor: 'pointer', marginRight: 8 }, default: { marginRight: 8 } }),
  button: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: '#e3350d' },
  pressed: { opacity: 0.6 },
  text: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
