/**
 * US-002 | AC-16 (amendment 2): The warning for a note that goes to the
 * fallback renderer although the user did not choose it.
 *
 * Returns the warning, naming `notePath` as given, only when the reading view
 * has no `rerender` (`hasRerender` false) and the setting
 * `useFallbackRenderer` is off; otherwise (the user chose the fallback, or the
 * note takes the main path) `undefined`. Only returns text: the caller logs it.
 */
export function unaskedFallbackWarning(
	notePath: string,
	hasRerender: boolean,
	useFallbackRenderer: boolean,
): string | undefined {
	if (hasRerender || useFallbackRenderer) return undefined;
	return `Rendered with the fallback renderer (the reading view cannot re-render): ${notePath}`;
}
