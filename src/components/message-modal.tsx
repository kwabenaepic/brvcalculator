import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type MessageModalProps = {
  visible: boolean;
  title: string;
  titleColor?: ThemeColor;
  message: string;
  error?: string | null;
  onClose: () => void;
  /** Adds a destructive action beside Cancel, instead of a lone OK button. */
  destructiveAction?: { label: string; onPress: () => void };
  /** While true the dialog can't be closed or its action repeated. */
  isBusy?: boolean;
};

/** A centered dialog: a message with OK, or a destructive action to confirm. */
export function MessageModal({
  visible,
  title,
  titleColor = 'positive',
  message,
  error,
  onClose,
  destructiveAction,
  isBusy = false,
}: MessageModalProps) {
  const theme = useTheme();
  const close = () => {
    if (!isBusy) {
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <ThemedView type="surface" style={styles.card}>
          <ThemedText type="smallBold" themeColor={titleColor} style={styles.title}>
            {title}
          </ThemedText>
          <ThemedText type="small">{message}</ThemedText>
          {error ? (
            <ThemedText type="small" themeColor="negative">
              {error}
            </ThemedText>
          ) : null}
          <View style={styles.buttons}>
            <Pressable
              onPress={close}
              disabled={isBusy}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: destructiveAction ? theme.backgroundSelected : theme.accent },
                (pressed || isBusy) && styles.buttonPressed,
              ]}>
              <ThemedText type="smallBold" style={destructiveAction ? undefined : styles.buttonText}>
                {destructiveAction ? 'Cancel' : 'OK'}
              </ThemedText>
            </Pressable>
            {destructiveAction ? (
              <Pressable
                onPress={destructiveAction.onPress}
                disabled={isBusy}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  { backgroundColor: theme.negative },
                  (pressed || isBusy) && styles.buttonPressed,
                ]}>
                <ThemedText type="smallBold" style={styles.buttonText}>
                  {destructiveAction.label}
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: Spacing.two,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  button: {
    flex: 1,
    borderRadius: Spacing.one,
    paddingVertical: Spacing.two,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
  },
});
