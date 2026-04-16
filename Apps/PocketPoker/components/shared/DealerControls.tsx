import { View, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/useTheme';
import type { Phase } from '@/engine';

export type DealerControlsProps = {
  phase: Phase;
  onAdvancePhase: () => void;
  onDeclareWinner: () => void;
};

export function DealerControls({ phase, onAdvancePhase, onDeclareWinner }: DealerControlsProps) {
  const t = useTheme();

  const advanceLabel =
    phase === 'preflop' ? 'Reveal Flop' :
    phase === 'flop' ? 'Reveal Turn' :
    phase === 'turn' ? 'Reveal River' :
    phase === 'river' ? 'Showdown' :
    null;

  return (
    <View style={[styles.bar, { backgroundColor: t.colors.surface, borderTopColor: t.colors.border }]}>
      {advanceLabel && (
        <Button label={advanceLabel} kind="secondary" size="sm" fullWidth onPress={onAdvancePhase} />
      )}
      {phase === 'showdown' && (
        <Button label="Declare Winner" kind="primary" size="sm" fullWidth onPress={onDeclareWinner} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    padding: 12,
    borderTopWidth: 1,
    gap: 8,
  },
});
