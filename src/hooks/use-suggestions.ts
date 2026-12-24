import { useEffect, useRef, useState } from 'react';

const SUGGEST_DEBOUNCE_MS = 250;

/**
 * Autocomplete suggestions for `text`, fetched after a short pause in typing.
 * `fetchSuggestions` must be stable (a module-level function), or every
 * render would ask again. Pass enabled=false to stop asking, e.g. once a
 * suggestion has been picked.
 */
export function useSuggestions(
  text: string,
  enabled: boolean,
  fetchSuggestions: (text: string) => Promise<string[]>,
): string[] {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  // Responses can land out of order while someone types; only the latest counts.
  const requestId = useRef(0);
  const query = text.trim();

  useEffect(() => {
    if (!enabled || !query) {
      return;
    }
    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      const results = await fetchSuggestions(query);
      if (id === requestId.current) {
        setSuggestions(results);
      }
    }, SUGGEST_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, enabled, fetchSuggestions]);

  // Results for older text stay up while the next ones load, so the list
  // doesn't flicker on every key press; nothing shows once it's switched off.
  return enabled && query ? suggestions : [];
}
