import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type SuggestionListProps = {
  suggestions: string[];
  onPick: (suggestion: string) => void;
  /** Read by screen readers for the list as a whole. */
  accessibilityLabel: string;
  /** Read by screen readers for each item, e.g. (s) => `Look up ${s}`. */
  itemAccessibilityLabel: (suggestion: string) => string;
};

/**
 * Autocomplete dropdown that floats under the field above it instead of
 * pushing the page down. Put it in a wrapper with the field and give that
 * wrapper a zIndex, so content after it doesn't draw over the list.
 */
export function SuggestionList({ suggestions, onPick, accessibilityLabel, itemAccessibilityLabel }: SuggestionListProps) {
  const theme = useTheme();
  if (suggestions.length === 0) {
    return null;
  }

  return (
    <View
      style={[styles.list, { backgroundColor: theme.surface, borderColor: theme.inputBorder }]}
      accessibilityLabel={accessibilityLabel}>
      {suggestions.map((suggestion, index) => (
        <Pressable
          key={suggestion}
          onPress={() => onPick(suggestion)}
          accessibilityRole="button"
          accessibilityLabel={itemAccessibilityLabel(suggestion)}
          style={({ pressed }) => [
            styles.item,
            index > 0 && { borderTopWidth: 1, borderTopColor: theme.inputBorder },
            pressed && { backgroundColor: theme.backgroundSelected },
          ]}>
          <ThemedText>{suggestion}</ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: Spacing.half,
    borderWidth: 1,
    borderRadius: Spacing.one,
    overflow: 'hidden',
    elevation: 6,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  },
  item: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
  },
});
