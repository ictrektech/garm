import { describe, expect, it } from 'vitest';
import { normalizeLocale } from './index';
import enUS from './locales/en-US';
import zhCN from './locales/zh-CN';
import zhTW from './locales/zh-TW';

const bundles = { 'en-US': enUS, 'zh-CN': zhCN, 'zh-TW': zhTW };
const keys = Object.keys(enUS).sort();

function placeholders(text: string): string[] {
	return (text.match(/\{(\w+)\}/g) ?? []).sort();
}

describe('locale bundles', () => {
	for (const [code, bundle] of Object.entries(bundles)) {
		it(`${code} has every key, translated`, () => {
			expect(Object.keys(bundle).sort()).toEqual(keys);
			const empty = Object.entries(bundle)
				.filter(([, value]) => !value.trim())
				.map(([key]) => key);
			expect(empty).toEqual([]);
		});

		it(`${code} uses only placeholders en-US defines`, () => {
			// A translation may drop a placeholder (Chinese needs no `{item}`), but it
			// must never invent one: an unknown name renders literally as `{name}`.
			const unknown = keys
				.filter((key) =>
					placeholders(bundle[key]).some((name) => !placeholders(enUS[key]).includes(name))
				)
				.map((key) => `${key}: ${bundle[key]}`);
			expect(unknown).toEqual([]);
		});
	}
});

describe('normalizeLocale', () => {
	it('maps the tags VOS and browsers emit', () => {
		expect(normalizeLocale('zh-CN')).toBe('zh-CN');
		expect(normalizeLocale('zh-Hans-CN')).toBe('zh-CN');
		expect(normalizeLocale('zh')).toBe('zh-CN');
		expect(normalizeLocale('zh-TW')).toBe('zh-TW');
		expect(normalizeLocale('zh-HK')).toBe('zh-TW');
		expect(normalizeLocale('zh-Hant')).toBe('zh-TW');
		expect(normalizeLocale('en-US')).toBe('en-US');
		expect(normalizeLocale('en')).toBe('en-US');
		expect(normalizeLocale('de-DE')).toBeNull();
		expect(normalizeLocale(undefined)).toBeNull();
	});
});
