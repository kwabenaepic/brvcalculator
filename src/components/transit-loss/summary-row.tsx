import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatLiters } from '@/utils/transit-loss';

export type SummaryRowProps = {
  label: string;
  value: number | string | null;
  unit?: string;
  emphasize?: boolean;
  colorBySign?: boolean;
  /** Text 2 points larger than the standard row (16 instead of 14). */
  large?: boolean;
};

/** Litre amounts always show 2 decimal places; other values show as given. */
function formatValue(value: number | string, unit: string | undefined): string {
  return typeof value === 'number' && unit === 'L' ? formatLiters(value) : String(value);
}

export function SummaryRow({
  label,
  value,
  unit,
  emphasize = false,
  colorBySign = false,
  large = false,
}: SummaryRowProps) {
  const theme = useTheme();

  const isNegative = colorBySign && typeof value === 'number' && value < 0;
  const isPositive = colorBySign && typeof value === 'number' && value > 0;

  const displayValue =
    value === null
      ? '—'
      : isNegative
        ? `(${formatValue(Math.abs(value as number), unit)}${unit ? ` ${unit}` : ''})`
        : `${formatValue(value, unit)}${unit ? ` ${unit}` : ''}`;

  const valueColor = isNegative ? theme.negative : isPositive ? theme.positive : undefined;

  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary" style={large ? styles.large : undefined}>
        {label}
      </ThemedText>
      <ThemedText
        type={emphasize ? 'smallBold' : 'small'}
        style={[large && styles.large, valueColor ? { color: valueColor } : undefined]}>
        {displayValue}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  large: {
    fontSize: 16,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
});
