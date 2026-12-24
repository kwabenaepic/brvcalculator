import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatLiters, formatLitersGrouped, parseOptionalDecimal } from '@/utils/transit-loss';

export type CompartmentRowProps = {
  index: number;
  nominalCapacityLiters: number;
  loadedUllage: string;
  onChangeLoadedUllage: (text: string) => void;
  loadedVolume: number | null;
  receivedUllage: string;
  onChangeReceivedUllage: (text: string) => void;
  receivedVolume: number | null;
  /** Lowest and highest ullage in this compartment's calibration table, if it has one. */
  calibrationRange: { minCm: number; maxCm: number } | null;
  /** Draws a divider above every row but the first. */
  showDivider: boolean;
};

/** Column widths shared by the header and every row, so they line up. */
export const compartmentColumnStyles = StyleSheet.create({
  name: {
    flexGrow: 0.8,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 70,
  },
  value: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 90,
    borderLeftWidth: 3,
    paddingLeft: Spacing.two,
  },
});

/** Column headings for the compartments table: shown once above the rows. */
export function CompartmentHeader() {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={compartmentColumnStyles.name}>
        Compartment
      </ThemedText>
      <ThemedText
        type="small"
        themeColor="textSecondary"
        style={[compartmentColumnStyles.value, { borderLeftColor: theme.loadedAccent }]}>
        Loaded Ullage (cm)
      </ThemedText>
      <ThemedText
        type="small"
        themeColor="textSecondary"
        style={[compartmentColumnStyles.value, { borderLeftColor: theme.receivedAccent }]}>
        Received Ullage (cm)
      </ThemedText>
    </View>
  );
}

/**
 * Note shown under a volume when the ullage is outside the calibration table,
 * so an extended (not measured) figure is never mistaken for a table value.
 */
function beyondTableNote(ullageText: string, range: { minCm: number; maxCm: number } | null): string | null {
  const ullageCm = parseOptionalDecimal(ullageText);
  if (ullageCm === null || range === null || (ullageCm >= range.minCm && ullageCm <= range.maxCm)) {
    return null;
  }
  return `Beyond table (${range.minCm}–${range.maxCm} cm)`;
}

/** One compartment: its name and nominal capacity, then loaded and received ullage with the volume under each. */
export function CompartmentRow({
  index,
  nominalCapacityLiters,
  loadedUllage,
  onChangeLoadedUllage,
  loadedVolume,
  receivedUllage,
  onChangeReceivedUllage,
  receivedVolume,
  calibrationRange,
  showDivider,
}: CompartmentRowProps) {
  const theme = useTheme();
  const loadedNote = beyondTableNote(loadedUllage, calibrationRange);
  const receivedNote = beyondTableNote(receivedUllage, calibrationRange);
  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.surface, borderColor: theme.inputBorder },
  ];

  return (
    <View
      style={[styles.row, showDivider && { borderTopWidth: 1, borderTopColor: theme.border, paddingTop: Spacing.two }]}>
      <View style={compartmentColumnStyles.name}>
        <ThemedText type="smallBold">{`C${index}`}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {`${formatLitersGrouped(nominalCapacityLiters)} L`}
        </ThemedText>
      </View>
      <View style={[compartmentColumnStyles.value, styles.cell, { borderLeftColor: theme.loadedAccent }]}>
        <TextInput
          style={inputStyle}
          value={loadedUllage}
          onChangeText={onChangeLoadedUllage}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel={`Compartment ${index} loaded ullage in centimetres`}
        />
        <ThemedText
          type={loadedVolume === null ? 'small' : 'smallBold'}
          themeColor="textSecondary"
          style={loadedVolume === null ? undefined : styles.volume}>
          {loadedVolume === null ? '—' : `${formatLiters(loadedVolume)} L`}
        </ThemedText>
        {loadedNote ? (
          <ThemedText type="small" themeColor="warning">
            {loadedNote}
          </ThemedText>
        ) : null}
      </View>
      <View style={[compartmentColumnStyles.value, styles.cell, { borderLeftColor: theme.receivedAccent }]}>
        <TextInput
          style={inputStyle}
          value={receivedUllage}
          onChangeText={onChangeReceivedUllage}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel={`Compartment ${index} received ullage in centimetres`}
        />
        <ThemedText
          type={receivedVolume === null ? 'small' : 'smallBold'}
          themeColor="textSecondary"
          style={receivedVolume === null ? undefined : styles.volume}>
          {receivedVolume === null ? '—' : `${formatLiters(receivedVolume)} L`}
        </ThemedText>
        {receivedNote ? (
          <ThemedText type="small" themeColor="warning">
            {receivedNote}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  cell: {
    gap: Spacing.half,
  },
  // A calculated volume: bold and 1 point above the standard small text (14).
  volume: {
    fontSize: 15,
  },
  input: {
    minWidth: 0,
    borderWidth: 1,
    borderRadius: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    fontSize: 16,
  },
});
