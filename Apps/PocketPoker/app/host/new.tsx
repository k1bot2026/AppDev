import { View, Text, TextInput, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller } from 'react-hook-form';
import { useTheme } from '@/hooks/useTheme';
import { useHostNewForm } from '@/hooks/useHostNewForm';
import { Button } from '@/components/ui/Button';
import { createInitialState } from '@/engine';
import { startHostSession } from '@/net/host/session';
import { useGameStore } from '@/stores/gameStore';
import { nanoid } from 'nanoid';

export default function HostNewScreen() {
  const t = useTheme();
  const router = useRouter();
  const { control, handleSubmit, formState: { errors } } = useHostNewForm();
  const attachHost = useGameStore((s) => s.attachHost);

  const onSubmit = handleSubmit((values) => {
    const hostPlayerId = nanoid(10);
    const initialState = createInitialState({
      gameId: nanoid(10),
      config: {
        blinds: { sb: values.sb, bb: values.bb },
        ante: values.ante,
        startingStack: values.startingStack,
        maxPlayers: values.maxPlayers,
        mode: 'physical',
      },
    });

    const session = startHostSession({
      gameName: values.tableName,
      hostPlayer: { playerId: hostPlayerId, displayName: 'Host', avatarId: 'default', color: '#6366F1' },
      initialState,
      pin: values.pin || undefined,
    });

    attachHost(session);
    router.push(`/lobby/${initialState.gameId}`);
  });

  const inputStyle = [
    styles.input,
    { backgroundColor: t.colors.surfaceElevated, color: t.colors.text, borderColor: t.colors.border },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: t.spacing['2xl'], gap: t.spacing.lg }}>
        <Text style={{ color: t.colors.text, fontSize: 28, fontWeight: '900', marginBottom: t.spacing.lg }}>
          Host Game
        </Text>

        <FieldLabel>Table Name</FieldLabel>
        <Controller
          control={control}
          name="tableName"
          render={({ field: { onChange, value } }) => (
            <TextInput style={inputStyle} value={value} onChangeText={onChange} placeholder="Home Game" placeholderTextColor={t.colors.textMuted} />
          )}
        />
        {errors.tableName && <ErrorText>{errors.tableName.message}</ErrorText>}

        <View style={{ flexDirection: 'row', gap: t.spacing.md }}>
          <View style={{ flex: 1 }}>
            <FieldLabel>Small Blind</FieldLabel>
            <Controller
              control={control}
              name="sb"
              render={({ field: { onChange, value } }) => (
                <TextInput style={inputStyle} value={String(value)} onChangeText={(v) => onChange(parseInt(v) || 0)} keyboardType="numeric" />
              )}
            />
          </View>
          <View style={{ flex: 1 }}>
            <FieldLabel>Big Blind</FieldLabel>
            <Controller
              control={control}
              name="bb"
              render={({ field: { onChange, value } }) => (
                <TextInput style={inputStyle} value={String(value)} onChangeText={(v) => onChange(parseInt(v) || 0)} keyboardType="numeric" />
              )}
            />
          </View>
        </View>
        {errors.bb && <ErrorText>{errors.bb.message}</ErrorText>}

        <FieldLabel>Starting Stack</FieldLabel>
        <Controller
          control={control}
          name="startingStack"
          render={({ field: { onChange, value } }) => (
            <TextInput style={inputStyle} value={String(value)} onChangeText={(v) => onChange(parseInt(v) || 0)} keyboardType="numeric" />
          )}
        />

        <FieldLabel>Max Players (2–8)</FieldLabel>
        <Controller
          control={control}
          name="maxPlayers"
          render={({ field: { onChange, value } }) => (
            <TextInput style={inputStyle} value={String(value)} onChangeText={(v) => onChange(parseInt(v) || 8)} keyboardType="numeric" />
          )}
        />

        <FieldLabel>PIN (optional)</FieldLabel>
        <Controller
          control={control}
          name="pin"
          render={({ field: { onChange, value } }) => (
            <TextInput style={inputStyle} value={value} onChangeText={onChange} placeholder="Leave blank for open game" placeholderTextColor={t.colors.textMuted} secureTextEntry />
          )}
        />

        <Button label="Start Hosting" fullWidth size="lg" onPress={onSubmit} />
      </ScrollView>
    </SafeAreaView>
  );
}

function FieldLabel({ children }: { children: string }) {
  const t = useTheme();
  return <Text style={{ color: t.colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 }}>{children}</Text>;
}

function ErrorText({ children }: { children?: string }) {
  const t = useTheme();
  return <Text style={{ color: t.colors.danger, fontSize: 12 }}>{children}</Text>;
}

const styles = StyleSheet.create({
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
});
