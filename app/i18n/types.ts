// tslint:disable
/* eslint-disable */
import {TitleKey} from '../constants';

export type LangCode =
  | 'ja'
  | 'en'
  | 'zh-Hans'
  | 'zh-Hant'
  | 'es'
  | 'pt'
  | 'fr'
  | 'de'
  | 'ko'
  | 'ru'
  | 'id'
  | 'vi'
  | 'th'
  | 'tr'
  | 'ar'
  | 'hi'
  | 'tl'
  | 'ms'
  | 'bn'
  | 'ur'
  | 'fa'
  | 'nl'
  | 'lo'
  | 'mn'
  | 'my';

export interface LangMeta {
  code: LangCode;
  nativeName: string;
  rtl: boolean;
}

export const SUPPORTED_LANGUAGES: readonly LangMeta[] = [
  {code: 'ja', nativeName: '日本語', rtl: false},
  {code: 'en', nativeName: 'English', rtl: false},
  {code: 'zh-Hans', nativeName: '简体中文', rtl: false},
  {code: 'zh-Hant', nativeName: '繁體中文', rtl: false},
  {code: 'es', nativeName: 'Español', rtl: false},
  {code: 'pt', nativeName: 'Português', rtl: false},
  {code: 'fr', nativeName: 'Français', rtl: false},
  {code: 'de', nativeName: 'Deutsch', rtl: false},
  {code: 'ko', nativeName: '한국어', rtl: false},
  {code: 'ru', nativeName: 'Русский', rtl: false},
  {code: 'id', nativeName: 'Bahasa Indonesia', rtl: false},
  {code: 'vi', nativeName: 'Tiếng Việt', rtl: false},
  {code: 'th', nativeName: 'ไทย', rtl: false},
  {code: 'tr', nativeName: 'Türkçe', rtl: false},
  {code: 'ar', nativeName: 'العربية', rtl: true},
  {code: 'hi', nativeName: 'हिन्दी', rtl: false},
  {code: 'tl', nativeName: 'Tagalog', rtl: false},
  {code: 'ms', nativeName: 'Bahasa Melayu', rtl: false},
  {code: 'bn', nativeName: 'বাংলা', rtl: false},
  {code: 'ur', nativeName: 'اردو', rtl: true},
  {code: 'fa', nativeName: 'فارسی', rtl: true},
  {code: 'nl', nativeName: 'Nederlands', rtl: false},
  {code: 'lo', nativeName: 'ລາວ', rtl: false},
  {code: 'mn', nativeName: 'Монгол', rtl: false},
  {code: 'my', nativeName: 'မြန်မာ', rtl: false},
] as const;

export const RTL_LANGS: ReadonlySet<LangCode> = new Set(['ar', 'ur', 'fa']);

export interface LocalizedQuestion {
  prompt: string;
  excess: string;
  moderate: string;
  modest: string;
}

export interface LocalizedTitle {
  name: string;
  advice: string;
}

export interface LocalePack {
  title: string;
  hook: string;
  start: string;
  retry: string;
  menu: string;
  resume: string;
  quitToMenu: string;
  howToPlay: string;
  close: string;
  sfxOn: string;
  sfxOff: string;
  musicOn: string;
  musicOff: string;
  assistOn: string;
  assistOff: string;
  languageTitle: string;
  calculating: string;
  resultHeading: string;
  balanceLabel: string;
  breakdownTitle: string;
  familyTip: string;
  loading: string;
  paused: string;
  excessShort: string;
  moderateShort: string;
  modestShort: string;
  howToPlaySteps: [string, string, string];
  questions: [
    LocalizedQuestion,
    LocalizedQuestion,
    LocalizedQuestion,
    LocalizedQuestion,
    LocalizedQuestion,
  ];
  titles: Record<TitleKey, LocalizedTitle>;
}

const VALID_CODES = new Set<string>(SUPPORTED_LANGUAGES.map((l) => l.code));

export function normalizeLanguageCode(raw?: string | null): LangCode | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/_/g, '-');
  const lower = cleaned.toLowerCase();

  if (
    lower === 'zh-tw' ||
    lower === 'zh-hk' ||
    lower === 'zh-mo' ||
    lower.startsWith('zh-hant')
  ) {
    return 'zh-Hant';
  }
  if (
    lower === 'zh' ||
    lower === 'zh-cn' ||
    lower === 'zh-sg' ||
    lower.startsWith('zh-hans')
  ) {
    return 'zh-Hans';
  }
  if (lower === 'fil' || lower.startsWith('fil-')) {
    return 'tl';
  }

  for (const code of VALID_CODES) {
    if (code.toLowerCase() === lower) {
      return code as LangCode;
    }
  }

  const prefix = lower.split('-')[0];
  if (prefix === 'fil') return 'tl';
  if (prefix === 'zh') return 'zh-Hans';
  if (VALID_CODES.has(prefix)) {
    return prefix as LangCode;
  }
  return null;
}

export function detectInitialLanguage(): LangCode {
  if (typeof navigator === 'undefined') return 'ja';
  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) {
    candidates.push(...navigator.languages);
  }
  if (navigator.language) {
    candidates.push(navigator.language);
  }
  for (const c of candidates) {
    const matched = normalizeLanguageCode(c);
    if (matched) return matched;
  }
  return 'en';
}

export function isRtlLanguage(code: LangCode): boolean {
  return RTL_LANGS.has(code);
}
