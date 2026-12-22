import { SectionCard } from '@/components/transit-loss/section-card';
import { SummaryRow } from '@/components/transit-loss/summary-row';
import { observedDiffLabel, type TransitLossSummary } from '@/utils/transit-loss';

export type TotalsSectionProps = {
  summary: TransitLossSummary;
};

export function TotalsSection({ summary }: TotalsSectionProps) {
  return (
    <SectionCard title="Totals">
      <SummaryRow label="Total Loaded" value={summary.totalLoaded} unit="L" large />
      <SummaryRow label="Total Received" value={summary.totalReceived} unit="L" large />
      <SummaryRow
        label={observedDiffLabel(summary.observedDiff)}
        value={summary.observedDiff}
        unit="L"
        emphasize
        colorBySign
        large
      />
    </SectionCard>
  );
}
