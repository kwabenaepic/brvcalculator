import { useEffect, useRef, useState } from 'react';

import { suggestRegNumbers } from '@/utils/vehicle-lookup';

const SUGGEST_DEBOUNCE_MS = 250;

/**
 * Saved reg numbers matching `text`, fetched after a short pause in typing.
 * Pass enabled=false to stop asking (e.g. once a vehicle has been picked).
 */
export function useRegNumberSuggestions(text: string, enabled: boolean): string[] {
  const [suggestions, setSuggestions] = useState<{ text: string; regNumbers: string[] }>({ text: '', regNumbers: [] });
  // Responses can land out of order while someone types; only the latest counts.
  const requestId = useRef(0);
  const query = text.trim();

  useEffect(() => {
    if (!enabled || !query) {
      return;
    }
    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      const regNumbers = await suggestRegNumbers(query);
      if (id === requestId.current) {
        setSuggestions({ text: query, regNumbers });
      }
    }, SUGGEST_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, enabled]);

  // Results for older text stay up while the next ones load, so the list
  // doesn't flicker on every key press; nothing shows once it's switched off.
  return enabled && query ? suggestions.regNumbers : [];
}
