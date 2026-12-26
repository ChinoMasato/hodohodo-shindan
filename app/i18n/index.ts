// tslint:disable
/* eslint-disable */
import {LOCALES_A} from './localesA';
import {LOCALES_B} from './localesB';
import {LangCode, LocalePack} from './types';

export * from './types';

export const TRANSLATIONS: Record<LangCode, LocalePack> = {
  ...LOCALES_A,
  ...LOCALES_B,
};

export function formatLocalizedNumber(lang: LangCode, value: number): string {
  try {
    return new Intl.NumberFormat(lang).format(Math.round(value));
  } catch {
    return String(Math.round(value));
  }
}

export function formatPercent(lang: LangCode, value: number): string {
  try {
    return new Intl.NumberFormat(lang, {
      style: 'percent',
      maximumFractionDigits: 0,
    }).format(Math.max(0, Math.min(100, Math.round(value))) / 100);
  } catch {
    return `${Math.round(value)}%`;
  }
}
