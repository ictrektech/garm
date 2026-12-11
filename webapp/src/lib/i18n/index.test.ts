import { get } from 'svelte/store';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initLocale, locale, preference, setPreference, t } from './index';

describe('locale store', () => {
	beforeEach(() => {
		localStorage.clear();
		document.cookie = 'vos_locale=; Max-Age=0; Path=/';
	});

	it('pins a language, persists it, and applies it to the document', () => {
		setPreference('zh-TW');
		expect(get(preference)).toBe('zh-TW');
		expect(get(locale)).toBe('zh-TW');
		expect(get(t)('nav.runners')).toBe('執行器');
		expect(localStorage.getItem('locale')).toBe('zh-TW');
		expect(document.documentElement.lang).toBe('zh-TW');
	});

	it('auto falls back to the browser language', () => {
		setPreference('zh-CN');
		setPreference('auto');
		expect(get(preference)).toBe('auto');
		expect(get(locale)).toBe('en-US');
	});

	it('auto follows the vos_locale cookie', () => {
		document.cookie = 'vos_locale=zh-TW; Path=/';
		setPreference('auto');
		expect(get(locale)).toBe('zh-TW');
		expect(get(t)('nav.runners')).toBe('執行器');
	});

	it('boots from the saved preference', async () => {
		localStorage.setItem('locale', 'zh-CN');
		vi.resetModules();
		const fresh = await import('./index');

		expect(get(fresh.preference)).toBe('zh-CN');
		fresh.initLocale();
		expect(get(fresh.locale)).toBe('zh-CN');
		expect(get(fresh.t)('nav.pools')).toBe('资源池');
	});

	it('shows the key when a translation is missing', () => {
		initLocale();
		expect(get(t)('no.such.key')).toBe('no.such.key');
	});
});
