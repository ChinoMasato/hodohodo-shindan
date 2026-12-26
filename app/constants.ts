// tslint:disable
/* eslint-disable */
import {SpriteConfig} from './utils/helper';

/**
 * Cozy-wholesome storybook palette and design tokens for 「ほどほど診断」.
 */
export const THEME = {
  fontFamily:
    "'M PLUS Rounded 1c', 'Noto Sans JP', 'Noto Sans SC', 'Noto Sans TC', 'Noto Sans KR', 'Noto Sans Arabic', 'Noto Sans Devanagari', 'Noto Sans Thai', 'Noto Sans Bengali', 'Noto Sans Lao', 'Noto Sans Myanmar', system-ui, -apple-system, sans-serif",
  colors: {
    backdropFallback: '#F6F3E8',
    cardSurface: '#FFFDF7',
    cardBorder: '#E5DCC6',
    ink: '#3C322A',
    inkSoft: '#6E6155',
    inkMuted: '#8F8173',
    creamWarm: '#FDF8EC',
    gold: '#F0B43C',
    goldDeep: '#C98A1C',
    goldSoft: '#FFF3CC',
    excess: '#EB6D52',
    excessDark: '#C44B32',
    excessBg: '#FFF1EC',
    excessBorder: '#F7C2B4',
    moderate: '#2CA582',
    moderateDark: '#1E7A5F',
    moderateBg: '#EBF9F3',
    moderateBorder: '#9CE0C8',
    modest: '#3B8DC2',
    modestDark: '#276691',
    modestBg: '#ECF6FD',
    modestBorder: '#A9D5F2',
    purple: '#8D6ED6',
    purpleBg: '#F4F0FD',
    purpleBorder: '#CBBDF0',
    shadowWarm: 'rgba(92, 70, 48, 0.14)',
  },
  radii: {
    card: '28px',
    button: '20px',
    pill: '9999px',
  },
  confettiColors: [
    '#F5B942',
    '#2CA582',
    '#EB6D52',
    '#3B8DC2',
    '#A88CE8',
    '#F9C9D4',
    '#7FD8BE',
  ],
} as const;

/**
 * Configuration for the game (single source of truth for playground_config.json).
 */
export const CONFIG = {
  // Core game initialization values
  title: {
    value: 'ほどほど診断',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },
  baseCanvasWidth: {
    value: 1376,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 768,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },

  // System Constants for the animation/render loop
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },

  // Thematic elements enforcing the unique game aesthetic
  backgroundColor: {
    value: '#F6F3E8',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#2CA582',
    type: 'color',
    label: 'Primary Color',
    group: 'THEME',
  },
  fontFamily: {
    value: THEME.fontFamily,
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },

  // Rules & Pacing
  totalQuestions: {
    value: 5,
    type: 'number',
    label: 'Total Questions',
    group: 'Rules',
  },
  moderatePoints: {
    value: 20,
    type: 'number',
    label: 'Moderate Choice Points',
    group: 'Rules',
  },
  calculatingDurationMs: {
    value: 1200,
    type: 'number',
    label: 'Result Transition (ms)',
    group: 'Rules',
  },
  answerTransitionMs: {
    value: 340,
    type: 'number',
    label: 'Question Advance Delay (ms)',
    group: 'Rules',
  },
  countUpDurationMs: {
    value: 1100,
    type: 'number',
    label: 'Score Count-Up (ms)',
    group: 'Rules',
  },
  enableConfetti: {
    value: true,
    type: 'boolean',
    label: 'Celebration Confetti',
    group: 'Rules',
  },
  confettiCount: {
    value: 56,
    type: 'number',
    label: 'Confetti Particle Count',
    group: 'Rules',
  },

  // Standard audio levels
  defaultMusicVolume: {
    value: 0.22,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.6,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },

  // Asset aspect ratios & source dimensions (derived directly from read_assets_metadata)
  assetCozyBgAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Cozy Backdrop Aspect Ratio',
    group: 'ASSETS',
  },
  assetCozyBgWidth: {
    value: 1376,
    type: 'number',
    label: 'Cozy Backdrop Width',
    group: 'ASSETS',
  },
  assetCozyBgHeight: {
    value: 768,
    type: 'number',
    label: 'Cozy Backdrop Height',
    group: 'ASSETS',
  },
  assetMascotIdleAspectRatio: {
    value: 0.811,
    type: 'number',
    label: 'Mascot Idle Aspect Ratio',
    group: 'ASSETS',
  },
  assetMascotIdleWidth: {
    value: 318,
    type: 'number',
    label: 'Mascot Idle Width',
    group: 'ASSETS',
  },
  assetMascotIdleHeight: {
    value: 392,
    type: 'number',
    label: 'Mascot Idle Height',
    group: 'ASSETS',
  },
  assetMascotJumpAspectRatio: {
    value: 0.774,
    type: 'number',
    label: 'Mascot Jump Aspect Ratio',
    group: 'ASSETS',
  },
  assetMascotOtherAspectRatio: {
    value: 0.885,
    type: 'number',
    label: 'Mascot Celebrate Aspect Ratio',
    group: 'ASSETS',
  },
  assetScaleAspectRatio: {
    value: 1.231,
    type: 'number',
    label: 'Balance Scale Aspect Ratio',
    group: 'ASSETS',
  },
  assetScaleWidth: {
    value: 431,
    type: 'number',
    label: 'Balance Scale Width',
    group: 'ASSETS',
  },
  assetScaleHeight: {
    value: 350,
    type: 'number',
    label: 'Balance Scale Height',
    group: 'ASSETS',
  },
  assetMedalAspectRatio: {
    value: 1.066,
    type: 'number',
    label: 'Harmony Medal Aspect Ratio',
    group: 'ASSETS',
  },
  assetMedalWidth: {
    value: 419,
    type: 'number',
    label: 'Harmony Medal Width',
    group: 'ASSETS',
  },
  assetMedalHeight: {
    value: 393,
    type: 'number',
    label: 'Harmony Medal Height',
    group: 'ASSETS',
  },
};

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

/**
 * Type helper for reading values in game code.
 */
export type ConfigKey = keyof typeof CONFIG;

/**
 * Gets a configuration value by key.
 */
export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

export const PRESETS = {};

export type Tendency = 'excess' | 'moderate' | 'modest';

export type TitleKey =
  | 'master'
  | 'meister'
  | 'apprentice'
  | 'challenger'
  | 'careful'
  | 'rollercoaster';

export const QUESTION_ICONS: readonly string[] = ['📱', '🍪', '🌙', '🎮', '🛍️'];

export const CHOICE_EMOJIS: ReadonlyArray<Record<Tendency, string>> = [
  {excess: '🔥', moderate: '⏰', modest: '🌱'},
  {excess: '🧁', moderate: '🍵', modest: '🥗'},
  {excess: '🦉', moderate: '😴', modest: '🌅'},
  {excess: '🚀', moderate: '🎵', modest: '📚'},
  {excess: '🎉', moderate: '💬', modest: '🧘'},
];

export const TITLE_STYLES: Record<
  TitleKey,
  {
    emoji: string;
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    gaugeColor: string;
  }
> = {
  master: {
    emoji: '👑',
    badgeBg: '#FFF3CC',
    badgeBorder: '#F0B43C',
    badgeText: '#8C5B05',
    gaugeColor: '#F0B43C',
  },
  meister: {
    emoji: '🌿',
    badgeBg: '#E6F8F1',
    badgeBorder: '#2CA582',
    badgeText: '#14624B',
    gaugeColor: '#2CA582',
  },
  apprentice: {
    emoji: '✨',
    badgeBg: '#EAF9F5',
    badgeBorder: '#5EC4A8',
    badgeText: '#1E6B56',
    gaugeColor: '#5EC4A8',
  },
  challenger: {
    emoji: '🔥',
    badgeBg: '#FFF0EC',
    badgeBorder: '#EB6D52',
    badgeText: '#9C311B',
    gaugeColor: '#EB6D52',
  },
  careful: {
    emoji: '☁️',
    badgeBg: '#EBF5FC',
    badgeBorder: '#3B8DC2',
    badgeText: '#1B567D',
    gaugeColor: '#3B8DC2',
  },
  rollercoaster: {
    emoji: '🎢',
    badgeBg: '#F4EEFD',
    badgeBorder: '#8D6ED6',
    badgeText: '#513594',
    gaugeColor: '#8D6ED6',
  },
};

export interface DiagnosisResult {
  percent: number;
  titleKey: TitleKey;
  excessCount: number;
  moderateCount: number;
  modestCount: number;
  tiltAngleDeg: number;
}

/**
 * Computes the moderation percentage (0-100) and original title from the 5 answers.
 */
export function evaluateDiagnosis(answers: Tendency[]): DiagnosisResult {
  const excessCount = answers.filter((a) => a === 'excess').length;
  const moderateCount = answers.filter((a) => a === 'moderate').length;
  const modestCount = answers.filter((a) => a === 'modest').length;

  const moderatePts = getConfig('moderatePoints');
  const pairs = Math.min(excessCount, modestCount);
  const unpaired = Math.abs(excessCount - modestCount);

  let raw = moderateCount * moderatePts + pairs * 16;
  if (unpaired === 1) {
    raw += pairs > 0 ? 4 : 10;
  } else if (unpaired === 2) {
    raw += 10;
  } else if (unpaired === 3 || unpaired === 4) {
    raw += 8;
  } else if (unpaired >= 5) {
    raw += 10;
  }

  const percent = Math.max(0, Math.min(100, Math.round(raw)));

  let titleKey: TitleKey;
  if (percent >= 95) {
    titleKey = 'master';
  } else if (percent >= 75) {
    titleKey = 'meister';
  } else if (percent >= 55) {
    titleKey = 'apprentice';
  } else if (excessCount >= 2 && modestCount >= 2) {
    titleKey = 'rollercoaster';
  } else if (excessCount > modestCount) {
    titleKey = 'challenger';
  } else {
    titleKey = 'careful';
  }

  // Negative tilts left (excess coral pan heavier), positive tilts right (modest sky pan heavier)
  const tiltAngleDeg = Math.max(-18, Math.min(18, (modestCount - excessCount) * 4.5));

  return {
    percent,
    titleKey,
    excessCount,
    moderateCount,
    modestCount,
    tiltAngleDeg,
  };
}
