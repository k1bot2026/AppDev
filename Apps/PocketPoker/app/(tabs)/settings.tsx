import { useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { loadProfile, saveProfile, type Profile } from '@/services/profile';
import { Button } from '@/components/ui/Button';
import Constants from 'expo-constants';

const COLOR_PRESETS = ['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#3B82F6', '#EF4444', '#8B5CF6', '#14B8A6'];

export default function SettingsScreen() {
  const t = useTheme();
  const [displayName, setDisplayName] = useState('');
  const [color, setColor] = useState(COLOR_PRESETS[0]!);
  const [saved, setSaved] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProfile().then((p) => {
        if (p) {
          setDisplayName(p.displayName);
          setColor(p.color);
        }
      }).catch(() => {});
    }, []),
  );

  const handleSave = async () => {
    if (!displayName.trim()) return;
    await saveProfile({ displayName: displayName.trim(), avatarId: 'default', color });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const appVersion = Constants.expoConfig?.version ?? '0.1.0';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: t.spacing['2xl'], gap: t.spacing.lg }}>
        <Text style={{ color: t.colors.text, fontSize: 28, fontWeight: '900', marginBottom: t.spacing.lg }}>
          Settings
        </Text>

        <Text style={{ color: t.colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>
          Display Name
        </Text>
        <TextInput
          style={[styles.input, { backgroundColor: t.colors.surfaceElevated, color: t.colors.text, borderColor: t.colors.border }]}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Your name"
          placeholderTextColor={t.colors.textMuted}
          maxLength={24}
        />

        <Text style={{ color: t.colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>
          Avatar Color
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {COLOR_PRESETS.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.colorSwatch,
                { backgroundColor: c, borderWidth: color === c ? 3 : 0, borderColor: t.colors.text },
              ]}
              accessibilityRole="radio"
              accessibilityLabel={c}
              accessibilityState={{ checked: color === c }}
            />
          ))}
        </View>

        <Button
          label={saved ? 'Saved!' : 'Save Profile'}
          fullWidth
          onPress={handleSave}
          kind={saved ? 'secondary' : 'primary'}
        />

        <View style={[styles.divider, { borderColor: t.colors.border }]} />

        <Text style={{ color: t.colors.textSubtle, fontSize: 13, textAlign: 'center' }}>
          PocketPoker v{appVersion}
        </Text>

        <Button
          label="Clear All Stats"
          fullWidth
          kind="danger"
          haptic="medium"
          onPress={() =>
            Alert.alert('Clear Stats?', 'This cannot be undone.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear', style: 'destructive', onPress: () => {} },
            ])
          }
        />
      </ScrollView>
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
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginVertical: 8,
  },
});
