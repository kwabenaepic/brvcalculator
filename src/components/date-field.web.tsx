import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { DateFieldProps } from './date-field';

/**
 * Web version of DateField: the browser's own date picker. It reads and
 * writes YYYY-MM-DD; the browser decides the display order from the
 * user's language settings (day first for en-GB and most of the world).
 */
export function DateField({ label, value, onChange }: DateFieldProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <ThemedText type="small">{label}</ThemedText>
      <input
        type="date"
        lang="en-GB"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        style={{
          fontSize: 16,
          fontFamily: 'inherit',
          color: theme.text,
          backgroundColor: theme.surface,
          border: `1px solid ${theme.inputBorder}`,
          borderRadius: Spacing.one,
          padding: `${Spacing.one}px ${Spacing.two}px`,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.half,
    flexGrow: 1,
  },
});
