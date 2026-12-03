import { describe, expect, it } from 'vitest';
import { unaskedFallbackWarning } from '../../src/core/render/fallback';

// US-002 AC-16 (amendment 2): a note that goes to the fallback renderer
// although the user did not choose it gets one warning naming its path.
// The decision for all four combinations; the wiring is checked in
// tests/tooling/us-002-repository.test.ts, the runs in the integration test.

const NOTE = 'Composed/Big Page.md';

describe('US-002 AC-16: the warning for a fallback nobody asked for', () => {
	it('US-002 AC-16: no rerender, setting off: the warning with the note path (the example of the AC)', () => {
		expect(unaskedFallbackWarning(NOTE, false, false)).toBe(
			'Rendered with the fallback renderer (the reading view cannot re-render): Composed/Big Page.md',
		);
	});

	it('US-002 AC-16: no rerender, setting on: no warning (the user chose the fallback)', () => {
		expect(unaskedFallbackWarning(NOTE, false, true)).toBeUndefined();
	});

	it('US-002 AC-16: rerender present, setting on: no warning (the user chose the fallback)', () => {
		expect(unaskedFallbackWarning(NOTE, true, true)).toBeUndefined();
	});

	it('US-002 AC-16: rerender present, setting off: no warning (the main path)', () => {
		expect(unaskedFallbackWarning(NOTE, true, false)).toBeUndefined();
	});

	it('US-002 AC-16: the path is given as it is (spaces, nested folders, non-ASCII)', () => {
		expect(unaskedFallbackWarning('A b/Ünter Ordner/Note (2).md', false, false)).toMatch(
			/: A b\/Ünter Ordner\/Note \(2\)\.md$/,
		);
	});
});
