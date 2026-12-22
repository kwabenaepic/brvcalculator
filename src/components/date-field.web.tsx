import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatIsoDateDayFirst, isoDateToLocalDate } from '@/utils/date-format';
import type { DateFieldProps } from './date-field';

/**
 * Web version of DateField. Browsers lay out <input type="date"> in the
 * order of the user's language settings (month first in US English), so the
 * field draws its own DD/MM/YYYY text and lays an invisible date input over
 * it: clicking anywhere opens the browser's calendar, which reads and writes
 * YYYY-MM-DD.
 */
export function DateField({ label, value, onChange }: DateFieldProps) {
  const theme = useTheme();
  const hasDate = isoDateToLocalDate(value) !== null;

  return (
    <View style={styles.container}>
      <ThemedText type="small">{label}</ThemedText>
      <View style={[styles.field, { backgroundColor: theme.surface, borderColor: theme.inputBorder }]}>
        <ThemedText themeColor={hasDate ? 'text' : 'textSecondary'} style={styles.fieldText}>
          {hasDate ? formatIsoDateDayFirst(value) : 'DD/MM/YYYY'}
        </ThemedText>
        <input
          type="date"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onClick={(event) => {
            // Desktop browsers only open the calendar from their own icon;
            // open it from a click anywhere on the field instead.
            try {
              event.currentTarget.showPicker?.();
            } catch {
              // Older browsers without showPicker still focus the input.
            }
          }}
          aria-label={label}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
            cursor: 'pointer',
            border: 'none',
            padding: 0,
            margin: 0,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.half,
    flexGrow: 1,
  },
  field: {
    position: 'relative',
    borderWidth: 1,
    borderRadius: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  fieldText: {
    fontSize: 16,
  },
});
