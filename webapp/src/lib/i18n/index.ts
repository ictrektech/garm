import { derived, get, writable } from 'svelte/store';
import enUS from './locales/en-US';
import zhCN from './locales/zh-CN';
import zhTW from './locales/zh-TW';

export type LocaleCode = 'zh-CN' | 'zh-TW' | 'en-US';

/**
 * `auto` follows the VOS shell (and the browser language when GARM runs
 * standalone). A concrete code pins the language, whatever the shell says.
 */
export type LocalePreference = 'auto' | LocaleCode;

/** Menu entries for the language picker. */
export const LOCALES: ReadonlyArray<{ code: LocaleCode; label: string }> = [
	{ code: 'zh-CN', label: '简体中文' },
	{ code: 'zh-TW', label: '繁體中文' },
	{ code: 'en-US', label: 'English' }
];

const STORAGE_KEY = 'locale';

const MESSAGES: Record<LocaleCode, Record<string, string>> = {
	'zh-CN': zhCN,
	'zh-TW': zhTW,
	'en-US': enUS
};

/**
 * Maps a language tag to one of our three locales. Same normalization the VOS
 * gateway applies, so the shell locale and ours never disagree.
 */
export function normalizeLocale(value?: string | null): LocaleCode | null {
	const tag = String(value ?? '');
	if (/^zh-(tw|hk|hant)/i.test(tag)) return 'zh-TW';
	if (/^zh/i.test(tag)) return 'zh-CN';
	if (/^en/i.test(tag)) return 'en-US';
	return null;
}

type Vars = Record<string, string | number | null | undefined>;

function lookup(code: LocaleCode, key: string): string | undefined {
	return MESSAGES[code][key] ?? MESSAGES['en-US'][key];
}

/**
 * Looks a key up in the active locale, then in English, then shows the key
 * itself so a missing translation is visible while developing.
 */
function translate(code: LocaleCode, key: string, vars?: Vars): string {
	// Plural: `<key>.one` / `<key>.other`, chosen by `vars.count`.
	const variant =
		typeof vars?.count === 'number' ? `${key}.${vars.count === 1 ? 'one' : 'other'}` : '';
	const text = (variant && lookup(code, variant)) || lookup(code, key) || key;
	if (!vars) return text;
	return text.replace(/\{(\w+)\}/g, (match, name: string) =>
		name in vars ? String(vars[name] ?? '') : match
	);
}

function readCookie(name: string): string {
	const entry = document.cookie
		.split(';')
		.map((part) => part.trim())
		.find((part) => part.startsWith(`${name}=`));
	// No decoding: a language tag is never percent-encoded, and decodeURIComponent
	// throws on a stray '%', which would break the import of this module.
	return entry ? entry.slice(name.length + 1) : '';
}

function shell(): any {
	return (window as any).vos_platform;
}

/** Locale the VOS shell reports right now, when it answers synchronously. */
function shellLocale(): string | null {
	try {
		const state = shell()?.getState?.();
		return state && typeof state.then !== 'function' ? state.locale : null;
	} catch {
		return null;
	}
}

async function shellLocaleAsync(): Promise<string | null> {
	try {
		const state = await shell()?.getState?.();
		return state?.locale ?? null;
	} catch {
		return null;
	}
}

function resolveAuto(): LocaleCode {
	return (
		normalizeLocale(shellLocale()) ??
		normalizeLocale(readCookie('vos_locale')) ??
		normalizeLocale(typeof navigator === 'undefined' ? '' : navigator.language) ??
		'en-US'
	);
}

function readSavedPreference(): LocalePreference {
	if (typeof localStorage === 'undefined') return 'auto';
	const saved = localStorage.getItem(STORAGE_KEY);
	return saved === 'zh-CN' || saved === 'zh-TW' || saved === 'en-US' ? saved : 'auto';
}

export const preference = writable<LocalePreference>(readSavedPreference());
export const locale = writable<LocaleCode>(
	get(preference) === 'auto' ? resolveAuto() : (get(preference) as LocaleCode)
);

/** `$t('key')` / `$t('key', { count: 3 })` in components. */
export const t = derived(locale, (code) => (key: string, vars?: Vars) =>
	translate(code, key, vars)
);

function apply(code: LocaleCode) {
	if (typeof document !== 'undefined') document.documentElement.lang = code;
	if (get(locale) !== code) locale.set(code);
}

function refreshFromShell() {
	if (get(preference) !== 'auto') return;
	shellLocaleAsync().then((tag) => {
		const code = normalizeLocale(tag);
		if (code) apply(code);
	});
}

/** Applies the saved preference and starts following the shell. Idempotent. */
let initStarted = false;

export function initLocale() {
	if (!initStarted) {
		initStarted = true;
		try {
			shell()?.broadcast?.on?.('locale-change', refreshFromShell);
		} catch {
			// Older shells have no broadcast channel; changes then arrive on reload.
		}
	}
	apply(get(preference) === 'auto' ? resolveAuto() : (get(preference) as LocaleCode));
	refreshFromShell();
}

export function setPreference(next: LocalePreference) {
	preference.set(next);
	try {
		localStorage.setItem(STORAGE_KEY, next);
	} catch {
		// Private mode: the choice then only lasts for this page load.
	}
	apply(next === 'auto' ? resolveAuto() : next);
	refreshFromShell();
}
