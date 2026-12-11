import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import CardGameHeaderLink from '@/components/CardGameHeaderLink';
import FavoritesHeaderLink from '@/components/FavoritesHeaderLink';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: '#e3350d',
          headerTitleStyle: { color: '#1c1c1e' },
          contentStyle: { backgroundColor: '#fff' },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Pokédex',
            headerRight: () => (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <CardGameHeaderLink />
                <FavoritesHeaderLink />
              </View>
            ),
          }}
        />
        <Stack.Screen name="favorites" options={{ title: 'Favorites' }} />
        <Stack.Screen name="pokemon/[id]" options={{ title: '' }} />
        <Stack.Screen name="move/[name]" options={{ title: '' }} />
        <Stack.Screen name="learn/index" options={{ title: 'How to play' }} />
        <Stack.Screen name="learn/[lesson]" options={{ title: '' }} />
      </Stack>
    </>
  );
}
