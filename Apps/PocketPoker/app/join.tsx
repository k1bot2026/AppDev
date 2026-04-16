import { useState } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useDiscoveredGames } from '@/hooks/useDiscoveredGames';
import { Button } from '@/components/ui/Button';
import { startClientSession } from '@/net/client/session';
import { useGameStore } from '@/stores/gameStore';
import type { DiscoveredGame } from '@/net/client/discovery';
import { nanoid } from 'nanoid';

export default function JoinScreen() {
  const t = useTheme();
  const router = useRouter();
  const games = useDiscoveredGames();
  const [manualHost, setManualHost] = useState('');
  const [playerName, setPlayerName] = useState('Player');
  const attachClient = useGameStore((s) => s.attachClient);
  const setError = useGameStore((s) => s.setError);

  const connect = (host: string, port: number, pin?: string) => {
    const deviceId = nanoid(10);
    const session = startClientSession({
      host,
      port,
      hello: { playerName, avatarId: 'default', color: '#6366F1', deviceId, pin },
      onState: (s) => useGameStore.getState().setState(s),
      onWelcome: (playerId, initial) => {
        attachClient(session, playerId);
        useGameStore.getState().setState(initial);
        router.push(`/lobby/${initial.gameId}`);
      },
      onError: (code, message) => {
        setError({ code, message });
        Alert.alert('Connection Error', message);
      },
    });
  };

  const handleJoin = (game: DiscoveredGame) => {
    const requiresPin = game.txt.requiresPin === '1';
    if (requiresPin) {
      Alert.prompt('PIN Required', 'Enter the game PIN:', (pin) => {
        connect(game.host, game.port, pin);
      });
    } else {
      connect(game.host, game.port);
    }
  };

  const handleManualConnect = () => {
    const parts = manualHost.split(':');
    const host = parts[0] ?? '';
    const port = parseInt(parts[1] ?? '8080') || 8080;
    if (!host) return;
    connect(host, port);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, padding: t.spacing['2xl'] }}>
        <Text style={{ color: t.colors.text, fontSize: 28, fontWeight: '900', marginBottom: t.spacing.lg }}>
          Join Game
        </Text>

        <TextInput
          style={[styles.input, { backgroundColor: t.colors.surfaceElevated, color: t.colors.text, borderColor: t.colors.border }]}
          value={playerName}
          onChangeText={setPlayerName}
          placeholder="Your name"
          placeholderTextColor={t.colors.textMuted}
        />

        {games.length === 0 ? (
          <Text style={{ color: t.colors.textMuted, textAlign: 'center', marginTop: t.spacing['2xl'] }}>
            Searching for games on your network...
          </Text>
        ) : (
          <FlatList
            data={games}
            keyExtractor={(g) => g.name}
            contentContainerStyle={{ gap: t.spacing.md, marginTop: t.spacing.lg }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.gameCard, { backgroundColor: t.colors.surfaceElevated, borderColor: t.colors.border }]}
                onPress={() => handleJoin(item)}
                accessibilityRole="button"
                accessibilityLabel={`Join ${item.name}`}
              >
                <Text style={{ color: t.colors.text, fontSize: 18, fontWeight: '700' }}>{item.name}</Text>
                <Text style={{ color: t.colors.textMuted, fontSize: 13 }}>
                  {item.txt.playerCount ?? '?'}/{item.txt.maxPlayers ?? '?'} players
                  {item.txt.requiresPin === '1' ? ' · PIN required' : ''}
                </Text>
                <Text style={{ color: t.colors.textSubtle, fontSize: 12 }}>
                  Hosted by {item.txt.hostPlayer ?? 'Unknown'}
                </Text>
              </TouchableOpacity>
            )}
          />
        )}

        <View style={{ marginTop: t.spacing['2xl'], gap: t.spacing.md }}>
          <Text style={{ color: t.colors.textMuted, fontSize: 13, fontWeight: '700' }}>MANUAL IP:PORT</Text>
          <TextInput
            style={[styles.input, { backgroundColor: t.colors.surfaceElevated, color: t.colors.text, borderColor: t.colors.border }]}
            value={manualHost}
            onChangeText={setManualHost}
            placeholder="192.168.x.x:8080"
            placeholderTextColor={t.colors.textMuted}
            keyboardType="url"
          />
          <Button label="Connect" onPress={handleManualConnect} kind="secondary" fullWidth />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  gameCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
});
