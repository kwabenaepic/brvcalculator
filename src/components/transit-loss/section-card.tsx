import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Spacing } from '@/constants/theme';

export type SectionCardProps = PropsWithChildren<{
  title: string;
  style?: StyleProp<ViewStyle>;
}>;

export function SectionCard({ title, style, children }: SectionCardProps) {
  return (
    <ThemedView type="backgroundElement" style={[styles.card, style]}>
      <ThemedText type="smallBold">{title}</ThemedText>
      <View style={styles.body}>{children}</View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  body: {
    gap: Spacing.two,
  },
});
