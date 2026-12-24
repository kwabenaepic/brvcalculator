import { Pressable, StyleSheet, View } from 'react-native';

import { MessageModal } from '@/components/message-modal';
import { ThemedText } from '@/components/themed-text';
import { Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { HistorySaveStatus } from '@/hooks/use-transit-loss-history';

export type SaveRecordButtonProps = {
  disabled: boolean;
  status: HistorySaveStatus;
  onPress: () => void;
  /** Closes the save result dialog. */
  onDismiss: () => void;
};

type SaveResult = { title: string; titleColor: ThemeColor; message: string };

function saveResult(status: HistorySaveStatus): SaveResult | null {
  switch (status) {
    case 'saved':
      return { title: 'Record saved', titleColor: 'positive', message: 'This calculation has been saved to history.' };
    case 'queued':
      return {
        title: 'Saved on this device',
        titleColor: 'warning',
        message: 'No connection right now. The record will upload to history automatically when you’re back online.',
      };
    case 'error':
      return {
        title: 'Couldn’t save',
        titleColor: 'negative',
        message: 'The record wasn’t saved. Check your connection and try again.',
      };
    case 'not-configured':
      return { title: 'Couldn’t save', titleColor: 'negative', message: 'History isn’t set up for this app yet.' };
    default:
      return null;
  }
}

export function SaveRecordButton({ disabled, status, onPress, onDismiss }: SaveRecordButtonProps) {
  const theme = useTheme();
  const isSaving = status === 'saving';
  const result = saveResult(status);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPress}
        disabled={disabled || isSaving}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.accent },
          (pressed || isSaving || disabled) && styles.buttonPressed,
        ]}>
        <ThemedText type="smallBold" style={styles.buttonText}>
          {isSaving ? 'Saving…' : 'Save Record'}
        </ThemedText>
      </Pressable>
      <MessageModal
        visible={result !== null}
        title={result?.title ?? ''}
        titleColor={result?.titleColor}
        message={result?.message ?? ''}
        onClose={onDismiss}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
    alignItems: 'flex-start',
  },
  button: {
    borderRadius: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  buttonPressed: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
  },
});
