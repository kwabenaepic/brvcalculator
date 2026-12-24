import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LabeledTextInput } from '@/components/labeled-text-input';
import { SuggestionList } from '@/components/suggestion-list';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SectionCard } from '@/components/transit-loss/section-card';
import { SummaryRow } from '@/components/transit-loss/summary-row';
import { Spacing } from '@/constants/theme';
import { useSuggestions } from '@/hooks/use-suggestions';
import { useTheme } from '@/hooks/use-theme';
import type { VehicleDataSource, VehicleLookupStatus } from '@/hooks/use-transit-loss-calculator';
import { normalizeRegNumber, suggestRegNumbers, type VehicleDetails } from '@/utils/vehicle-lookup';

export type VehicleInfoSectionProps = {
  regNumber: string;
  onChangeRegNumber: (text: string) => void;
  /** Looks up the typed reg number, or `regNumber` when a suggestion is picked. */
  onLookup: (regNumber?: string) => void;
  vehicleDetails: VehicleDetails | null;
  lookupStatus: VehicleLookupStatus;
  dataSource: VehicleDataSource;
  /** When the device copy in use was fetched, if known. */
  savedAt: string | null;
  showOfflineExpiredWarning: boolean;
};

function savedCopyMessage(savedAt: string | null): string {
  return savedAt
    ? `No connection — using the copy saved on this device ${new Date(savedAt).toLocaleString()}.`
    : 'No connection — using the copy saved on this device.';
}

export function VehicleInfoSection({
  regNumber,
  onChangeRegNumber,
  onLookup,
  vehicleDetails,
  lookupStatus,
  dataSource,
  savedAt,
  showOfflineExpiredWarning,
}: VehicleInfoSectionProps) {
  const theme = useTheme();
  const isLoading = lookupStatus === 'loading';
  const notFound = lookupStatus === 'not-found';
  const offlineUnavailable = lookupStatus === 'offline-unavailable';

  // Suggestions show while typing and close once a lookup starts, until the
  // reg number is edited again.
  const [isTyping, setIsTyping] = useState(false);
  const suggestions = useSuggestions(regNumber, isTyping, suggestRegNumbers).filter(
    (suggestion) => suggestion !== normalizeRegNumber(regNumber),
  );

  const onChangeText = (text: string) => {
    setIsTyping(true);
    onChangeRegNumber(text);
  };

  const lookup = (pickedRegNumber?: string) => {
    setIsTyping(false);
    onLookup(pickedRegNumber);
  };

  const fallbackText = offlineUnavailable
    ? "Can't verify — offline, and this vehicle isn't saved on this device"
    : notFound
      ? 'Not found'
      : null;

  return (
    // Raised above the cards after it, which would otherwise draw over the
    // suggestion list where it hangs past this card's bottom edge.
    <SectionCard title="Vehicle Info" style={styles.raised}>
      <View style={styles.regField}>
        <View style={styles.regRow}>
          <LabeledTextInput
            label="Reg. Number"
            value={regNumber}
            onChangeText={onChangeText}
            placeholder="e.g. GN5285-26"
            autoCapitalize="characters"
            compact
          />
          <Pressable
            onPress={() => lookup()}
            disabled={isLoading}
            style={({ pressed }) => [
              styles.lookupButton,
              { backgroundColor: theme.accent },
              (pressed || isLoading) && styles.lookupButtonPressed,
            ]}>
            <ThemedText type="smallBold" style={styles.lookupButtonText}>
              {isLoading ? 'Looking up…' : 'Look Up'}
            </ThemedText>
          </Pressable>
        </View>

        <SuggestionList
          suggestions={suggestions}
          onPick={(suggestion) => lookup(suggestion)}
          accessibilityLabel="Saved vehicles"
          itemAccessibilityLabel={(suggestion) => `Look up ${suggestion}`}
        />
      </View>

      <SummaryRow label="Cert No" value={fallbackText ?? vehicleDetails?.certNo ?? null} />
      <SummaryRow label="Bulk No" value={fallbackText ?? vehicleDetails?.bulkNo ?? null} />
      <SummaryRow label="Expiry Date" value={fallbackText ?? vehicleDetails?.expiryDate ?? null} />

      {lookupStatus === 'found' && dataSource === 'cache' ? (
        <ThemedText type="small" themeColor="textSecondary">
          {savedCopyMessage(savedAt)}
        </ThemedText>
      ) : null}

      {showOfflineExpiredWarning ? (
        <ThemedView style={[styles.warningBanner, { backgroundColor: theme.warningBackground }]}>
          <ThemedText type="smallBold" style={{ color: theme.warning }}>
            Certificate expired — showing last-known offline data. Verify before proceeding.
          </ThemedText>
        </ThemedView>
      ) : null}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  regRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  lookupButton: {
    borderRadius: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  lookupButtonPressed: {
    opacity: 0.6,
  },
  lookupButtonText: {
    color: '#FFFFFF',
  },
  raised: {
    zIndex: 10,
  },
  // Holds the reg row and its suggestion list, above the rows that follow.
  regField: {
    zIndex: 1,
  },
  warningBanner: {
    borderRadius: Spacing.two,
    padding: Spacing.two,
  },
});
