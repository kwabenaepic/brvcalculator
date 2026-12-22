import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatIsoDateDayFirst, isoDateToLocalDate, localDateToIsoDate } from '@/utils/date-format';

export type DateFieldProps = {
  label: string;
  /** The selected day as YYYY-MM-DD, or '' when none is picked. */
  value: string;
  onChange: (isoDate: string) => void;
};

/**
 * A labelled field that shows its date day first (DD/MM/YYYY) and opens the
 * platform date picker when tapped: a dialog on Android, a calendar under the
 * field on iOS.
 */
export function DateField({ label, value, onChange }: DateFieldProps) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const selected = isoDateToLocalDate(value);

  const onPick = (date: Date) => {
    setIsOpen(false);
    onChange(localDateToIsoDate(date));
  };

  return (
    <View style={styles.container}>
      <ThemedText type="small">{label}</ThemedText>
      <Pressable
        onPress={() => setIsOpen((open) => !open)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected ? formatIsoDateDayFirst(value) : 'not set'}`}
        style={[styles.field, { backgroundColor: theme.surface, borderColor: isOpen ? theme.accent : theme.inputBorder }]}>
        <ThemedText themeColor={selected ? 'text' : 'textSecondary'} style={styles.fieldText}>
          {selected ? formatIsoDateDayFirst(value) : 'DD/MM/YYYY'}
        </ThemedText>
      </Pressable>
      {isOpen ? (
        <DateTimePicker
          value={selected ?? new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          locale="en_GB"
          accentColor={theme.accent}
          themeVariant="light"
          onValueChange={(_event, date) => onPick(date)}
          onDismiss={() => setIsOpen(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.half,
    flexGrow: 1,
  },
  field: {
    borderWidth: 1,
    borderRadius: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  fieldText: {
    fontSize: 16,
  },
});
