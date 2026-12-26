// tslint:disable
/* eslint-disable */
import {
  HelpCircle,
  Home,
  Menu,
  Play,
  RotateCw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AnimatedSprite,
  ASSETS_MANIFEST,
  BackdropCanvas,
  BACKGROUND_MUSIC_URL,
  ConfettiCanvas,
  MASCOT_SPRITE_CONFIG,
  MEDAL_SPRITE_CONFIG,
  SCALE_SPRITE_CONFIG,
  useActiveTouchMode,
  usePrefersReducedMotion,
} from './components/VisualEffects';
import {
  CHOICE_EMOJIS,
  DiagnosisResult,
  evaluateDiagnosis,
  getConfig,
  QUESTION_ICONS,
  Tendency,
  THEME,
  TITLE_STYLES,
} from './constants';
import {
  detectInitialLanguage,
  formatLocalizedNumber,
  formatPercent,
  isRtlLanguage,
  LangCode,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
} from './i18n';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  gameAudio,
  GameState,
  MenuOverlay,
  useAssets,
  usePageVisibility,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
} from './utils/usePlayground';

type PlaySubPhase = 'QUIZ' | 'CALCULATING';

const TENDENCY_ORDER: readonly Tendency[] = ['excess', 'moderate', 'modest'];

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;700;800&family=Noto+Sans+Arabic:wght@500;700;800&family=Noto+Sans+Bengali:wght@500;700&family=Noto+Sans+Devanagari:wght@500;700&family=Noto+Sans+JP:wght@500;700;900&family=Noto+Sans+KR:wght@500;700&family=Noto+Sans+Lao:wght@500;700&family=Noto+Sans+Myanmar:wght@500;700&family=Noto+Sans+SC:wght@500;700&family=Noto+Sans+TC:wght@500;700&family=Noto+Sans+Thai:wght@500;700&display=swap';

function GlobeIcon({size = 18}: {size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function MusicNoteIcon({size = 18, muted = false}: {size?: number; muted?: boolean}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
      {muted && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  );
}

function TendencyBadgeIcon({tendency}: {tendency: Tendency}) {
  if (tendency === 'excess') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 17L17 7" />
        <path d="M8 7h9v9" />
      </svg>
    );
  }
  if (tendency === 'moderate') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 7l10 10" />
      <path d="M17 8v9H8" />
    </svg>
  );
}

function CheckMarkIcon({size = 16}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

const TOTAL_QUESTIONS = 5;

export default function App() {
  // --- PLAYGROUND SDK ---
  const {sdk, isReady} = usePlayground();

  // --- ASSETS ---
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);
  const isPageVisible = usePageVisibility();
  const reducedMotion = usePrefersReducedMotion();
  const usingTouch = useActiveTouchMode();

  // --- LOCALIZATION & RTL ---
  const [lang, setLang] = useState<LangCode>(() => detectInitialLanguage());
  const t = TRANSLATIONS[lang];
  const isRtl = isRtlLanguage(lang);
  const currentLangMeta = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0],
    [lang],
  );

  // Inject Google Fonts & sync document lang/dir/title
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const id = 'hodohodo-google-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = GOOGLE_FONTS_URL;
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.title = t.title;
  }, [lang, isRtl, t.title]);

  // --- OVERLAY / MENU / AUDIO / ASSIST STATE ---
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const [assistOn, setAssistOn] = useState(false);

  // Sync default audio volume from CONFIG
  useEffect(() => {
    gameAudio.setVolume(getConfig('defaultSfxVolume'));
  }, []);

  // --- QUIZ & ANIMATION STATE ---
  const [subPhase, setSubPhase] = useState<PlaySubPhase>('QUIZ');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Tendency[]>([]);
  const [lockedChoice, setLockedChoice] = useState<Tendency | null>(null);
  const [mascotAction, setMascotAction] = useState<'idle' | 'jump' | 'other'>('idle');
  const [cardAnimKey, setCardAnimKey] = useState(0);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [displayPercent, setDisplayPercent] = useState(0);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  const advanceTimerRef = useRef<number | null>(null);
  const calcTimerRef = useRef<number | null>(null);
  const mascotTimerRef = useRef<number | null>(null);
  const countUpRafRef = useRef<number | null>(null);
  const isPaused = isGameMenuOpen || isHowToPlayOpen || isLangModalOpen;

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (calcTimerRef.current !== null) {
      window.clearTimeout(calcTimerRef.current);
      calcTimerRef.current = null;
    }
    if (mascotTimerRef.current !== null) {
      window.clearTimeout(mascotTimerRef.current);
      mascotTimerRef.current = null;
    }
    if (countUpRafRef.current !== null) {
      cancelAnimationFrame(countUpRafRef.current);
      countUpRafRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Do not remove: Playground save/resume
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        if (gameStateRef.current.status === 'START') {
          initGame();
        }
      },
    });

  const startLevel = Math.min(Math.max(1, initialLevel), TOTAL_QUESTIONS);
  const startScore = initialScore;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    score: startScore,
    level: startLevel,
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
    }
  }, [gameState.status]);

  useEffect(() => {
    const canHandleBackKey = gameState.status !== 'START' || isPaused;
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY', value: canHandleBackKey},
        '*',
      );
    }
  }, [gameState.status, isPaused]);

  // --- PLAYGROUND SDK SCORE & LIFECYCLE REPORTING ---
  usePlaygroundGameLifecycle(gameState, sdk);

  // --- CENTRALIZED RESET & RUN CONTROL ---
  const resetQuizState = useCallback(() => {
    clearTimers();
    setSubPhase('QUIZ');
    setQuestionIndex(0);
    setAnswers([]);
    setLockedChoice(null);
    setMascotAction('idle');
    setDiagnosis(null);
    setDisplayPercent(0);
    setCardAnimKey((k) => k + 1);
  }, [clearTimers]);

  const startRun = useCallback(
    (level: number, score: number) => {
      levelStartScoreRef.current = score;
      prevLevelRef.current = level;
      runWonRef.current = false;
      resetQuizState();
      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setIsLangModalOpen(false);
      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        level: 1,
        score: 0,
      }));
      if (sdk) {
        sdk.startGame();
      }
    },
    [resetQuizState, sdk],
  );

  const initGame = useCallback(() => {
    gameAudio.playConfirmSelect();
    if (persistenceEnabled && !runWonRef.current) {
      startRun(1, 0);
    } else {
      startRun(1, 0);
    }
  }, [startRun, persistenceEnabled]);

  const resetGame = useCallback(() => {
    gameAudio.playConfirmSelect();
    startRun(1, 0);
  }, [startRun]);

  const quitToTitle = useCallback(() => {
    gameAudio.playCrispClick();
    clearTimers();
    resetQuizState();
    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    setIsLangModalOpen(false);
    setGameState({
      status: 'START',
      level: 1,
      score: 0,
    });
  }, [clearTimers, resetQuizState]);

  // Auto-start support for ?autoplay
  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      assetsReady &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      startRun(1, 0);
    }
  }, [assetsReady, startRun]);

  // --- RESULT COUNT-UP & FANFARE ---
  useEffect(() => {
    if (gameState.status !== 'VICTORY' || !diagnosis) return;
    if (diagnosis.percent >= 75) {
      gameAudio.playLevelUpStinger();
    } else {
      gameAudio.playVictoryFanfare();
    }
    setConfettiTrigger((c) => c + 1);

    const target = diagnosis.percent;
    if (reducedMotion) {
      setDisplayPercent(target);
      return;
    }

    const durationMs = Math.max(300, getConfig('countUpDurationMs'));
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayPercent(Math.round(eased * target));
      if (p < 1) {
        countUpRafRef.current = requestAnimationFrame(tick);
      } else {
        countUpRafRef.current = null;
      }
    };
    setDisplayPercent(0);
    countUpRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (countUpRafRef.current !== null) {
        cancelAnimationFrame(countUpRafRef.current);
        countUpRafRef.current = null;
      }
    };
  }, [gameState.status, diagnosis, reducedMotion]);

  // --- ANSWER SELECTION ---
  const handleSelectChoice = useCallback(
    (tendency: Tendency) => {
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        subPhase !== 'QUIZ' ||
        lockedChoice !== null ||
        isPaused
      ) {
        return;
      }

      setLockedChoice(tendency);
      const nextAnswers = [...answers, tendency];
      setAnswers(nextAnswers);

      // Cheerful audio & mascot reaction
      if (tendency === 'moderate') {
        gameAudio.playCoinPickup();
        setMascotAction('jump');
      } else {
        gameAudio.playConfirmSelect();
        setMascotAction('other');
      }

      const runningResult = evaluateDiagnosis(nextAnswers);
      setGameState((prev) => ({
        ...prev,
        score: runningResult.percent,
        level: Math.min(TOTAL_QUESTIONS, nextAnswers.length + 1),
      }));

      const delayMs = reducedMotion ? 160 : getConfig('answerTransitionMs');
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        if (nextAnswers.length >= TOTAL_QUESTIONS) {
          const finalResult = evaluateDiagnosis(nextAnswers);
          setDiagnosis(finalResult);
          setSubPhase('CALCULATING');
          setMascotAction('jump');
          gameAudio.playPowerupChime();

        } else {
          setQuestionIndex(nextAnswers.length);
          setLockedChoice(null);
          setCardAnimKey((k) => k + 1);
          mascotTimerRef.current = window.setTimeout(() => {
            mascotTimerRef.current = null;
            setMascotAction('idle');
          }, 550);
        }
      }, delayMs);
    },
    [answers, isPaused, lockedChoice, reducedMotion, subPhase],
  );

  // Drive calculating transition cleanly with automatic pause/resume support
  useEffect(() => {
    if (
      gameState.status !== 'PLAYING' ||
      subPhase !== 'CALCULATING' ||
      isPaused ||
      !diagnosis
    ) {
      return;
    }
    const calcMs = reducedMotion
      ? 450
      : Math.max(300, getConfig('calculatingDurationMs'));
    const timerId = window.setTimeout(() => {
      calcTimerRef.current = null;
      setLockedChoice(null);
      setMascotAction('other');
      setGameState((prev) => ({
        ...prev,
        status: 'VICTORY',
        level: TOTAL_QUESTIONS,
        score: diagnosis.percent,
      }));
    }, calcMs);
    calcTimerRef.current = timerId;
    return () => {
      window.clearTimeout(timerId);
      if (calcTimerRef.current === timerId) {
        calcTimerRef.current = null;
      }
    };
  }, [diagnosis, gameState.status, isPaused, reducedMotion, subPhase]);

  // --- KEYBOARD SHORTCUTS (1/2/3, Esc, Enter/Space) ---
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

      if (e.key === 'Escape' || e.code === 'Escape') {
        e.preventDefault();
        if (isLangModalOpen) {
          gameAudio.playCrispClick();
          setIsLangModalOpen(false);
        } else if (isHowToPlayOpen) {
          gameAudio.playCrispClick();
          setIsHowToPlayOpen(false);
        } else {
          gameAudio.playCrispClick();
          setIsGameMenuOpen((open) => !open);
        }
        return;
      }

      if (isPaused) return;

      if (
        gameStateRef.current.status === 'PLAYING' &&
        subPhase === 'QUIZ' &&
        lockedChoice === null
      ) {
        if (e.key === '1') {
          e.preventDefault();
          handleSelectChoice('excess');
        } else if (e.key === '2') {
          e.preventDefault();
          handleSelectChoice('moderate');
        } else if (e.key === '3') {
          e.preventDefault();
          handleSelectChoice('modest');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleSelectChoice,
    isHowToPlayOpen,
    isLangModalOpen,
    isPaused,
    lockedChoice,
    subPhase,
  ]);

  // --- DERIVED RUNNING BALANCE ---
  const liveTiltDeg = useMemo(() => {
    const excess = answers.filter((a) => a === 'excess').length;
    const modest = answers.filter((a) => a === 'modest').length;
    return Math.max(-16, Math.min(16, (modest - excess) * 4.5));
  }, [answers]);

  const currentQuestion = t.questions[questionIndex] ?? t.questions[0];
  const currentQuestionEmoji = QUESTION_ICONS[questionIndex] ?? '🌿';
  const currentChoiceEmojis = CHOICE_EMOJIS[questionIndex] ?? CHOICE_EMOJIS[0];

  const isMusicPlaying = assetsReady && isPageVisible && !isPaused;
  const resultStyle = diagnosis ? TITLE_STYLES[diagnosis.titleKey] : TITLE_STYLES.master;
  const resultCopy = diagnosis ? t.titles[diagnosis.titleKey] : t.titles.master;

  const gaugeRadius = 56;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset =
    gaugeCircumference * (1 - Math.max(0, Math.min(100, displayPercent)) / 100);

  const toggleSfx = () => {
    const muted = gameAudio.toggleMute();
    setSfxMuted(muted);
    if (!muted) gameAudio.playCrispClick();
  };

  const toggleMusic = () => {
    gameAudio.playCrispClick();
    setIsMusicMuted((prev) => !prev);
  };

  const toggleAssist = () => {
    gameAudio.playCrispClick();
    setAssistOn((prev) => !prev);
  };

  const openLanguageModal = () => {
    gameAudio.playCrispClick();
    setIsLangModalOpen(true);
  };

  const selectLanguage = (code: LangCode) => {
    gameAudio.playConfirmSelect();
    setLang(code);
    setIsLangModalOpen(false);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{
        fontFamily: THEME.fontFamily,
        color: THEME.colors.ink,
        backgroundColor: THEME.colors.backdropFallback,
      }}
      className="fixed inset-0 overflow-hidden touch-none flex flex-col">
      {/* Inline subtle keyframes for storybook bounce & slide */}
      <style>{`
        @keyframes hodoPopIn {
          0% { opacity: 0; transform: translateY(12px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes hodoBounceDot {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
          40% { transform: translateY(-8px); opacity: 1; }
        }
        .hodo-pop-in {
          animation: hodoPopIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .hodo-card {
          background-color: #FFFDF7;
          border: 3px solid #E5DCC6;
          box-shadow: 0 18px 42px rgba(92, 70, 48, 0.14), 0 4px 10px rgba(92, 70, 48, 0.08);
        }
        @media (prefers-reduced-motion: reduce) {
          .hodo-pop-in { animation: none; }
        }
      `}</style>

      {/* Seamless Pastel Watercolor Backdrop */}
      <BackdropCanvas bgImg={assets['cozy_pastel_bg']} paused={isPaused} />

      {/* Celebratory Confetti on Result Screen */}
      <ConfettiCanvas
        active={gameState.status === 'VICTORY'}
        triggerKey={confettiTrigger}
        paused={isPaused}
      />

      {/* Cozy Loop Background Music */}
      <BackgroundMusic
        url={BACKGROUND_MUSIC_URL}
        isPlaying={isMusicPlaying}
        isMuted={isMusicMuted}
        volume={getConfig('defaultMusicVolume')}
      />

      {/* Loading Screen */}
      {!assetsReady && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-[#FDF8EC]">
          <div className="hodo-card rounded-[28px] px-8 py-6 flex flex-col items-center gap-3">
            <div className="text-4xl animate-bounce" aria-hidden="true">
              🌱
            </div>
            <div className="text-lg font-extrabold text-[#3C322A]">
              {t.loading}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Compact Top Header (<= 56px, fits 360px cleanly, Menu exclusive top-right) */}
      <header className="relative z-20 shrink-0 w-full max-w-full overflow-x-hidden flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 px-2.5 sm:px-4 py-1.5 [@media(max-height:450px)]:py-1 pointer-events-none">
        <div className="flex flex-wrap min-w-0 items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={openLanguageModal}
            aria-label={t.languageTitle}
            className="min-h-[40px] px-2.5 py-1 rounded-full bg-[#FFFDF7]/95 border-2 border-[#E5DCC6] shadow-sm flex items-center gap-1.5 text-xs font-bold text-[#3C322A] hover:bg-[#FFF5DD] active:scale-95 transition-transform whitespace-nowrap">
            <GlobeIcon size={15} />
            <span className="max-w-[110px] truncate">
              {currentLangMeta.nativeName}
            </span>
          </button>

          {gameState.status === 'PLAYING' && subPhase === 'QUIZ' && (
            <div className="px-2 py-0.5 rounded-full bg-[#EBF9F3]/95 border-2 border-[#9CE0C8] text-[11px] font-extrabold text-[#1E7A5F] whitespace-nowrap">
              {formatLocalizedNumber(lang, questionIndex + 1)} /{' '}
              {formatLocalizedNumber(lang, TOTAL_QUESTIONS)}
            </div>
          )}
        </div>

        {/* Top-Right EXCLUSIVE to Game Menu Button */}
        <div className="shrink-0 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              setIsGameMenuOpen(true);
            }}
            aria-label={t.menu}
            data-testid="menu-button"
            className="min-h-[40px] min-w-[40px] px-2.5 py-1 rounded-full bg-[#FFFDF7]/95 border-2 border-[#E5DCC6] shadow-sm flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#3C322A] hover:bg-[#FFF5DD] active:scale-95 transition-transform shrink-0 whitespace-nowrap">
            <Menu size={17} />
            <span className="max-[400px]:hidden">{t.menu}</span>
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      {assetsReady && (
        <main className="relative z-10 flex-1 w-full min-h-0 flex items-center justify-center p-3 sm:p-4 [@media(max-height:450px)]:p-2 overflow-y-auto touch-auto">
          {/* START SCREEN */}
          {gameState.status === 'START' && !autoStartPending && (
            <section className="hodo-pop-in hodo-card w-full max-w-[440px] [@media(max-height:450px)]:max-w-xl max-h-full overflow-y-auto rounded-[28px] p-5 sm:p-6 [@media(max-height:450px)]:p-3.5 flex flex-col items-center gap-3 [@media(max-height:450px)]:gap-2 text-center">
              <div className="flex items-center justify-center gap-3 [@media(max-height:450px)]:gap-2">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCoinPickup();
                    setMascotAction('jump');
                    if (mascotTimerRef.current !== null) {
                      window.clearTimeout(mascotTimerRef.current);
                    }
                    mascotTimerRef.current = window.setTimeout(() => {
                      setMascotAction('idle');
                    }, 900);
                  }}
                  aria-label={t.title}
                  className="focus:outline-none hover:scale-105 active:scale-95 transition-transform">
                  <AnimatedSprite
                    configs={MASCOT_SPRITE_CONFIG}
                    action={mascotAction}
                    assets={assets}
                    width={118}
                    height={146}
                    paused={isPaused}
                    fallbackEmoji="🌱"
                    className="[@media(max-height:450px)]:!w-[68px] [@media(max-height:450px)]:!h-[84px]"
                  />
                </button>
                <div className="[@media(max-height:450px)]:hidden">
                  <AnimatedSprite
                    configs={SCALE_SPRITE_CONFIG}
                    action="idle"
                    assets={assets}
                    width={108}
                    height={88}
                    paused={isPaused}
                    fallbackEmoji="⚖️"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <h1
                  style={{overflowWrap: 'break-word'}}
                  className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-extrabold tracking-tight text-[#3C322A] leading-tight">
                  {t.title}
                </h1>
                <p
                  style={{overflowWrap: 'break-word'}}
                  className="text-sm sm:text-base [@media(max-height:450px)]:text-xs font-bold text-[#6E6155] line-clamp-2">
                  {t.hook}
                </p>
              </div>

              {/* Primary Start CTA */}
              <button
                type="button"
                onClick={initGame}
                autoFocus
                data-testid="start-button"
                style={{
                  backgroundColor: THEME.colors.moderate,
                  borderColor: THEME.colors.moderateDark,
                }}
                className="w-full max-w-[300px] min-h-[56px] [@media(max-height:450px)]:min-h-[48px] px-6 py-3 rounded-[20px] border-b-[5px] text-white font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2.5 shadow-md hover:brightness-105 active:translate-y-[3px] active:border-b-[2px] transition-all">
                <Play size={22} />
                <span>{t.start}</span>
              </button>

              {/* Tendency Legend Dots */}
              <div className="flex flex-wrap items-center justify-center gap-2 [@media(max-height:450px)]:hidden pt-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF1EC] border border-[#F7C2B4] text-[#C44B32]">
                  <span>🔥</span>
                  {t.excessShort}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EBF9F3] border border-[#9CE0C8] text-[#1E7A5F]">
                  <span>✨</span>
                  {t.moderateShort}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#ECF6FD] border border-[#A9D5F2] text-[#276691]">
                  <span>🌱</span>
                  {t.modestShort}
                </span>
              </div>
            </section>
          )}

          {/* QUIZ SCREEN */}
          {gameState.status === 'PLAYING' && subPhase === 'QUIZ' && (
            <section className="hodo-pop-in hodo-card w-full max-w-[460px] [@media(max-height:450px)]:max-w-3xl max-h-full overflow-y-auto rounded-[28px] p-4 sm:p-5 [@media(max-height:450px)]:p-3 flex flex-col gap-2.5 [@media(max-height:450px)]:gap-2">
              {/* Top Bar inside card: Step Dots (left) + compact Mascot (short landscape only) + Balance Scale (right) */}
              <div className="flex items-center justify-between gap-2 pb-1.5 [@media(max-height:450px)]:pb-1 border-b-2 border-[#F1E9D8]">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="hidden [@media(max-height:450px)]:block shrink-0">
                    <AnimatedSprite
                      configs={MASCOT_SPRITE_CONFIG}
                      action={mascotAction}
                      assets={assets}
                      width={48}
                      height={60}
                      paused={isPaused}
                      fallbackEmoji="🌱"
                    />
                  </div>
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="text-xs font-extrabold text-[#6E6155] whitespace-nowrap">
                      {formatLocalizedNumber(lang, questionIndex + 1)} /{' '}
                      {formatLocalizedNumber(lang, TOTAL_QUESTIONS)}
                    </div>
                    <div
                      className="flex items-center gap-1.5"
                      aria-label={`${questionIndex + 1}/${TOTAL_QUESTIONS}`}>
                      {Array.from({length: TOTAL_QUESTIONS}).map((_, i) => {
                        const ans = answers[i];
                        const isCurrent = i === questionIndex;
                        let bg = '#EDE5D4';
                        let border = '#DFD5BE';
                        if (ans === 'excess') {
                          bg = THEME.colors.excess;
                          border = THEME.colors.excessDark;
                        } else if (ans === 'moderate') {
                          bg = THEME.colors.moderate;
                          border = THEME.colors.moderateDark;
                        } else if (ans === 'modest') {
                          bg = THEME.colors.modest;
                          border = THEME.colors.modestDark;
                        } else if (isCurrent) {
                          bg = THEME.colors.gold;
                          border = THEME.colors.goldDeep;
                        }
                        return (
                          <span
                            key={i}
                            style={{backgroundColor: bg, borderColor: border}}
                            className={`h-3 rounded-full border transition-all duration-300 ${
                              isCurrent ? 'w-7' : 'w-3.5'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live tilting balance scale prop */}
                <div className="shrink-0 overflow-hidden">
                  <AnimatedSprite
                    configs={SCALE_SPRITE_CONFIG}
                    action="idle"
                    assets={assets}
                    width={68}
                    height={56}
                    tiltDeg={liveTiltDeg}
                    paused={isPaused}
                    fallbackEmoji="⚖️"
                    className="[@media(max-height:450px)]:!w-[54px] [@media(max-height:450px)]:!h-[44px]"
                  />
                </div>
              </div>

              {/* Prominent Centered Guide Mascot Showcase Stage (Portrait & tall screens) */}
              <div className="[@media(max-height:450px)]:hidden w-full flex flex-col items-center justify-center py-1">
                <div className="relative flex flex-col items-center justify-center px-8 pt-2 pb-1.5 rounded-[26px] bg-gradient-to-b from-[#FAF5E6] to-[#EAF7F0] border-2 border-[#E7DEC8] shadow-inner overflow-hidden">
                  <AnimatedSprite
                    configs={MASCOT_SPRITE_CONFIG}
                    action={mascotAction}
                    assets={assets}
                    width={112}
                    height={138}
                    paused={isPaused}
                    fallbackEmoji="🌱"
                    ariaLabel={t.title}
                  />
                  <div
                    className="w-20 h-2.5 -mt-1.5 rounded-full bg-[#3C322A]/10"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Animated Question Prompt + 3 Big Emoji Choice Cards (re-pops per question without remounting mascot) */}
              <div
                key={cardAnimKey}
                className="hodo-pop-in flex flex-col gap-3 [@media(max-height:450px)]:gap-2">
                {/* Question Prompt */}
                <div className="flex flex-col [@media(max-height:450px)]:flex-row items-center justify-center gap-2 [@media(max-height:450px)]:gap-3 text-center [@media(max-height:450px)]:text-start px-1 py-0.5">
                  <div
                    className="w-14 h-14 [@media(max-height:450px)]:w-11 [@media(max-height:450px)]:h-11 rounded-2xl bg-[#FDF5E2] border-2 border-[#EFE0BE] flex items-center justify-center text-3xl [@media(max-height:450px)]:text-2xl shadow-inner shrink-0"
                    aria-hidden="true">
                    {currentQuestionEmoji}
                  </div>
                  <h2
                    style={{overflowWrap: 'break-word'}}
                    className="text-lg sm:text-xl [@media(max-height:450px)]:text-base font-extrabold text-[#3C322A] leading-snug">
                    {currentQuestion.prompt}
                  </h2>
                </div>

                {/* 3 Big Emoji Choice Cards (vertical in portrait, side-by-side in short landscape) */}
                <div className="grid grid-cols-1 [@media(max-height:450px)]:grid-cols-3 gap-2.5 [@media(max-height:450px)]:gap-2">
                  {TENDENCY_ORDER.map((tendency, idx) => {
                    const isSelected = lockedChoice === tendency;
                    const isDimmed = lockedChoice !== null && !isSelected;
                    const emoji = currentChoiceEmojis[tendency];
                    const label = currentQuestion[tendency];
                    const shortTag =
                      tendency === 'excess'
                        ? t.excessShort
                        : tendency === 'moderate'
                          ? t.moderateShort
                          : t.modestShort;

                    const palette =
                      tendency === 'excess'
                        ? {
                            bg: THEME.colors.excessBg,
                            border: THEME.colors.excessBorder,
                            lip: THEME.colors.excess,
                            badgeBg: THEME.colors.excess,
                            text: '#7A2716',
                          }
                        : tendency === 'moderate'
                          ? {
                              bg: THEME.colors.moderateBg,
                              border: THEME.colors.moderateBorder,
                              lip: THEME.colors.moderate,
                              badgeBg: THEME.colors.moderate,
                              text: '#135743',
                            }
                          : {
                              bg: THEME.colors.modestBg,
                              border: THEME.colors.modestBorder,
                              lip: THEME.colors.modest,
                              badgeBg: THEME.colors.modest,
                              text: '#194A6B',
                            };

                    return (
                      <button
                        key={tendency}
                        type="button"
                        disabled={lockedChoice !== null}
                        onClick={() => handleSelectChoice(tendency)}
                        onMouseEnter={() => {
                          if (lockedChoice === null) {
                            gameAudio.playHoverMicroTone();
                          }
                        }}
                        data-testid={`choice-${tendency}`}
                        style={{
                          backgroundColor: palette.bg,
                          borderColor: isSelected ? palette.lip : palette.border,
                          borderBottomColor: palette.lip,
                          color: palette.text,
                        }}
                        className={`group relative w-full min-h-[62px] [@media(max-height:450px)]:min-h-[96px] px-3.5 py-2 [@media(max-height:450px)]:px-2.5 [@media(max-height:450px)]:py-2 rounded-[20px] border-2 border-b-[5px] flex [@media(max-height:450px)]:flex-col items-center [@media(max-height:450px)]:justify-center gap-3 [@media(max-height:450px)]:gap-1.5 text-start [@media(max-height:450px)]:text-center transition-all duration-150 ${
                          isSelected
                            ? 'scale-[1.03] ring-4 ring-[#F5B942]/60 shadow-lg'
                            : isDimmed
                              ? 'opacity-45 scale-[0.97]'
                              : 'hover:-translate-y-0.5 hover:shadow-md active:translate-y-[2px] active:border-b-[2px]'
                        }`}>
                        {/* Large Emoji */}
                        <span
                          className="w-12 h-12 [@media(max-height:450px)]:w-10 [@media(max-height:450px)]:h-10 rounded-2xl bg-white/90 border border-black/5 shadow-sm flex items-center justify-center text-3xl [@media(max-height:450px)]:text-2xl shrink-0 group-hover:scale-110 transition-transform"
                          aria-hidden="true">
                          {emoji}
                        </span>

                        {/* Choice text */}
                        <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                          <span
                            style={{overflowWrap: 'break-word'}}
                            className="text-sm sm:text-base [@media(max-height:450px)]:text-xs font-extrabold leading-snug">
                            {label}
                          </span>
                          {assistOn && (
                            <span
                              style={{backgroundColor: palette.badgeBg}}
                              className="self-start [@media(max-height:450px)]:self-center inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-white">
                              <TendencyBadgeIcon tendency={tendency} />
                              <span>{shortTag}</span>
                            </span>
                          )}
                        </div>

                        {/* Tendency shape/arrow badge (colorblind affordance) */}
                        <span
                          style={{backgroundColor: palette.badgeBg}}
                          className="shrink-0 w-7 h-7 [@media(max-height:450px)]:hidden rounded-full text-white flex items-center justify-center shadow-sm">
                          <TendencyBadgeIcon tendency={tendency} />
                        </span>

                        {/* Desktop keyboard shortcut badge (hidden on touch) */}
                        {!usingTouch && (
                          <span
                            aria-hidden="true"
                            className="hidden sm:inline-flex items-center justify-center w-5 h-5 rounded-md bg-white/80 border border-black/10 text-[10px] font-extrabold text-[#6E6155] absolute top-1.5 end-1.5">
                            {idx + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* CALCULATING TRANSITION */}
          {gameState.status === 'PLAYING' && subPhase === 'CALCULATING' && (
            <section className="hodo-pop-in hodo-card w-full max-w-[380px] rounded-[28px] p-6 sm:p-8 flex flex-col items-center gap-4 text-center">
              <div className="flex items-end justify-center gap-3">
                <AnimatedSprite
                  configs={MASCOT_SPRITE_CONFIG}
                  action="jump"
                  assets={assets}
                  width={92}
                  height={114}
                  paused={isPaused}
                  fallbackEmoji="🌱"
                />
                <AnimatedSprite
                  configs={SCALE_SPRITE_CONFIG}
                  action="other"
                  assets={assets}
                  width={116}
                  height={94}
                  paused={isPaused}
                  fallbackEmoji="⚖️"
                />
              </div>

              <h2
                style={{overflowWrap: 'break-word'}}
                className="text-lg sm:text-xl font-extrabold text-[#3C322A]">
                {t.calculating}
              </h2>

              <div className="flex items-center justify-center gap-2.5">
                {[THEME.colors.excess, THEME.colors.moderate, THEME.colors.modest].map(
                  (col, idx) => (
                    <span
                      key={col}
                      style={{
                        backgroundColor: col,
                        animation: reducedMotion
                          ? 'none'
                          : `hodoBounceDot 0.9s ease-in-out ${idx * 0.16}s infinite`,
                      }}
                      className="w-3.5 h-3.5 rounded-full"
                    />
                  ),
                )}
              </div>
            </section>
          )}

          {/* RESULT SCREEN (VICTORY) */}
          {gameState.status === 'VICTORY' && diagnosis && (
            <section className="hodo-pop-in hodo-card w-full max-w-[460px] [@media(max-height:450px)]:max-w-3xl max-h-full overflow-y-auto rounded-[28px] p-4 sm:p-5 [@media(max-height:450px)]:p-3 flex flex-col gap-3 [@media(max-height:450px)]:gap-2">
              <div className="flex flex-col [@media(max-height:450px)]:flex-row items-center [@media(max-height:450px)]:items-stretch gap-3 [@media(max-height:450px)]:gap-4">
                {/* Left / Top Celebration Visual + % Ring */}
                <div className="flex flex-col items-center justify-center gap-2 shrink-0 [@media(max-height:450px)]:w-[210px]">
                  <div className="flex items-center justify-center gap-2">
                    <AnimatedSprite
                      configs={MEDAL_SPRITE_CONFIG}
                      action="other"
                      assets={assets}
                      width={78}
                      height={74}
                      paused={isPaused}
                      fallbackEmoji="🏅"
                      className="[@media(max-height:450px)]:!w-[56px] [@media(max-height:450px)]:!h-[52px]"
                    />
                    <div className="relative w-[132px] h-[132px] [@media(max-height:450px)]:w-[104px] [@media(max-height:450px)]:h-[104px] flex items-center justify-center shrink-0">
                      <svg
                        viewBox="0 0 132 132"
                        className="w-full h-full -rotate-90"
                        aria-hidden="true">
                        <circle
                          cx="66"
                          cy="66"
                          r={gaugeRadius}
                          fill="#FFF9EC"
                          stroke="#EDE4D2"
                          strokeWidth="12"
                        />
                        <circle
                          cx="66"
                          cy="66"
                          r={gaugeRadius}
                          fill="none"
                          stroke={resultStyle.gaugeColor}
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeDasharray={gaugeCircumference}
                          strokeDashoffset={gaugeOffset}
                          style={{transition: 'stroke-dashoffset 0.12s linear'}}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-[10px] font-extrabold text-[#6E6155] leading-none mb-0.5">
                          {t.balanceLabel}
                        </span>
                        <span
                          data-testid="result-percent"
                          style={{color: resultStyle.badgeText}}
                          className="text-3xl [@media(max-height:450px)]:text-2xl font-extrabold leading-none">
                          {formatPercent(lang, displayPercent)}
                        </span>
                      </div>
                    </div>
                    <AnimatedSprite
                      configs={MASCOT_SPRITE_CONFIG}
                      action="other"
                      assets={assets}
                      width={74}
                      height={84}
                      paused={isPaused}
                      fallbackEmoji="🌱"
                      className="[@media(max-height:450px)]:!w-[54px] [@media(max-height:450px)]:!h-[62px]"
                    />
                  </div>
                </div>

                {/* Right / Bottom Title Badge, Advice & Breakdown */}
                <div className="flex-1 min-w-0 flex flex-col items-center [@media(max-height:450px)]:items-start justify-center gap-2 text-center [@media(max-height:450px)]:text-start w-full">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-[#8F8173] flex items-center gap-1">
                    <Trophy size={13} />
                    <span>{t.resultHeading}</span>
                  </div>

                  {/* Original Title Badge */}
                  <div
                    style={{
                      backgroundColor: resultStyle.badgeBg,
                      borderColor: resultStyle.badgeBorder,
                      color: resultStyle.badgeText,
                      overflowWrap: 'break-word',
                    }}
                    data-testid="result-title"
                    className="w-full px-4 py-2 rounded-[18px] border-2 text-xl sm:text-2xl [@media(max-height:450px)]:text-lg font-extrabold flex items-center justify-center [@media(max-height:450px)]:justify-start gap-2 shadow-sm">
                    <span aria-hidden="true">{resultStyle.emoji}</span>
                    <span>{resultCopy.name}</span>
                  </div>

                  {/* Positive One-Line Advice */}
                  <p
                    style={{overflowWrap: 'break-word'}}
                    className="text-sm sm:text-[15px] [@media(max-height:450px)]:text-xs font-bold text-[#4A3F35] leading-relaxed px-1">
                    {resultCopy.advice}
                  </p>

                  {/* 5-Question Balance Breakdown */}
                  <div className="w-full rounded-2xl bg-[#FAF4E8] border-2 border-[#EAE0CC] p-2.5 [@media(max-height:450px)]:p-2 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#6E6155]">
                      <span>{t.breakdownTitle}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-0.5 text-[#C44B32]">
                          ● {formatLocalizedNumber(lang, diagnosis.excessCount)}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[#1E7A5F]">
                          ● {formatLocalizedNumber(lang, diagnosis.moderateCount)}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[#276691]">
                          ● {formatLocalizedNumber(lang, diagnosis.modestCount)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5">
                      {Array.from({length: TOTAL_QUESTIONS}).map((_, i) => {
                        const ans = answers[i] ?? 'moderate';
                        const bg =
                          ans === 'excess'
                            ? THEME.colors.excessBg
                            : ans === 'moderate'
                              ? THEME.colors.moderateBg
                              : THEME.colors.modestBg;
                        const border =
                          ans === 'excess'
                            ? THEME.colors.excess
                            : ans === 'moderate'
                              ? THEME.colors.moderate
                              : THEME.colors.modest;
                        const choiceEmoji = CHOICE_EMOJIS[i]?.[ans] ?? '✨';
                        return (
                          <div
                            key={i}
                            style={{backgroundColor: bg, borderColor: border}}
                            className="rounded-xl border-2 py-1 flex flex-col items-center justify-center gap-0.5">
                            <span className="text-base leading-none" aria-hidden="true">
                              {QUESTION_ICONS[i]}
                            </span>
                            <span className="text-xs leading-none" aria-hidden="true">
                              {choiceEmoji}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Family Share Note */}
              <p
                style={{overflowWrap: 'break-word'}}
                className="text-[11px] sm:text-xs font-bold text-[#7C6F61] text-center [@media(max-height:450px)]:hidden flex items-center justify-center gap-1">
                <Sparkles size={13} />
                <span>{t.familyTip}</span>
              </p>

              {/* Retry CTA */}
              <button
                type="button"
                onClick={resetGame}
                autoFocus
                data-testid="start-button"
                style={{
                  backgroundColor: THEME.colors.moderate,
                  borderColor: THEME.colors.moderateDark,
                }}
                className="w-full min-h-[56px] [@media(max-height:450px)]:min-h-[48px] px-6 py-3 rounded-[20px] border-b-[5px] text-white font-extrabold text-lg flex items-center justify-center gap-2 shadow-md hover:brightness-105 active:translate-y-[3px] active:border-b-[2px] transition-all">
                <RotateCw size={20} />
                <span>{t.retry}</span>
              </button>
            </section>
          )}
        </main>
      )}

      {/* GAME MENU OVERLAY (Contains Resume, Try Again, Title, SFX, Music, Assist, How to Play) */}
      {isGameMenuOpen && (
        <MenuOverlay tone="neutral" zIndex={45}>
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#FFFDF7] border-[3px] border-[#E5DCC6] rounded-[28px] p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-2xl text-[#3C322A]">
            <h2 className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl font-extrabold text-center leading-tight">
              {t.paused}
            </h2>

            {/* Full-width Primary Resume Button */}
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setIsGameMenuOpen(false);
              }}
              autoFocus
              style={{
                backgroundColor: THEME.colors.moderate,
                borderColor: THEME.colors.moderateDark,
              }}
              className="w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-[18px] border-b-[4px] text-white font-extrabold text-base sm:text-lg [@media(max-height:450px)]:text-sm flex items-center justify-center gap-2 hover:brightness-105 active:translate-y-[2px] active:border-b-[2px] transition-all">
              <Play size={18} />
              <span>{t.resume}</span>
            </button>

            {/* 2-Column Grid for ALL Secondary Controls */}
            <div className="w-full grid grid-cols-2 gap-2 [@media(max-height:450px)]:gap-1.5">
              <button
                type="button"
                onClick={toggleSfx}
                className="min-h-[48px] px-3 py-2 rounded-[16px] bg-[#FAF4E8] border-2 border-[#E3D8C1] text-xs sm:text-sm font-extrabold text-[#3C322A] flex items-center justify-center gap-1.5 hover:bg-[#F3E9D4] active:scale-[0.98] transition-all">
                {sfxMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                <span className="truncate">{sfxMuted ? t.sfxOff : t.sfxOn}</span>
              </button>

              <button
                type="button"
                onClick={toggleMusic}
                className="min-h-[48px] px-3 py-2 rounded-[16px] bg-[#FAF4E8] border-2 border-[#E3D8C1] text-xs sm:text-sm font-extrabold text-[#3C322A] flex items-center justify-center gap-1.5 hover:bg-[#F3E9D4] active:scale-[0.98] transition-all">
                <MusicNoteIcon size={16} muted={isMusicMuted} />
                <span className="truncate">
                  {isMusicMuted ? t.musicOff : t.musicOn}
                </span>
              </button>

              <button
                type="button"
                onClick={toggleAssist}
                className={`min-h-[48px] px-3 py-2 rounded-[16px] border-2 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all ${
                  assistOn
                    ? 'bg-[#EBF9F3] border-[#2CA582] text-[#14624B]'
                    : 'bg-[#FAF4E8] border-[#E3D8C1] text-[#3C322A] hover:bg-[#F3E9D4]'
                }`}>
                <Sparkles size={16} />
                <span className="truncate">
                  {assistOn ? t.assistOn : t.assistOff}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="min-h-[48px] px-3 py-2 rounded-[16px] bg-[#FAF4E8] border-2 border-[#E3D8C1] text-xs sm:text-sm font-extrabold text-[#3C322A] flex items-center justify-center gap-1.5 hover:bg-[#F3E9D4] active:scale-[0.98] transition-all">
                <HelpCircle size={16} />
                <span className="truncate">{t.howToPlay}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  setIsGameMenuOpen(false);
                  startRun(1, 0);
                }}
                className="min-h-[48px] px-3 py-2 rounded-[16px] bg-[#FFF1EC] border-2 border-[#F7C2B4] text-xs sm:text-sm font-extrabold text-[#9C311B] flex items-center justify-center gap-1.5 hover:bg-[#FFE4DB] active:scale-[0.98] transition-all">
                <RotateCw size={16} />
                <span className="truncate">{t.retry}</span>
              </button>

              <button
                type="button"
                onClick={quitToTitle}
                className="min-h-[48px] px-3 py-2 rounded-[16px] bg-[#ECF6FD] border-2 border-[#A9D5F2] text-xs sm:text-sm font-extrabold text-[#1B567D] flex items-center justify-center gap-1.5 hover:bg-[#DCEFFC] active:scale-[0.98] transition-all">
                <Home size={16} />
                <span className="truncate">{t.quitToMenu}</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* HOW TO PLAY NESTED MODAL */}
      {isHowToPlayOpen && (
        <MenuOverlay
          tone="neutral"
          zIndex={60}
          backdropClassName="bg-black/80">
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center bg-[#FFFDF7] border-[3px] border-[#E5DCC6] rounded-[28px] p-5 [@media(max-height:450px)]:p-3 gap-3 shadow-2xl text-[#3C322A]">
            <h2 className="text-2xl [@media(max-height:450px)]:text-xl font-extrabold text-center flex items-center gap-2">
              <HelpCircle size={22} />
              <span>{t.howToPlay}</span>
            </h2>

            <div className="w-full flex flex-col gap-2">
              {t.howToPlaySteps.map((step, i) => {
                const emojis = ['👆', '🎨', '🏅'];
                return (
                  <div
                    key={i}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#FAF4E8] border-2 border-[#EAE0CC]">
                    <span
                      className="text-2xl shrink-0"
                      aria-hidden="true">
                      {emojis[i]}
                    </span>
                    <p
                      style={{overflowWrap: 'break-word'}}
                      className="text-xs sm:text-sm font-bold text-[#3C322A] leading-snug">
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(false);
              }}
              autoFocus
              style={{
                backgroundColor: THEME.colors.moderate,
                borderColor: THEME.colors.moderateDark,
              }}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-[18px] border-b-[4px] text-white font-extrabold text-base flex items-center justify-center gap-2 hover:brightness-105 active:translate-y-[2px] active:border-b-[2px] transition-all">
              <X size={18} />
              <span>{t.close}</span>
            </button>
          </div>
        </MenuOverlay>
      )}

      {/* 25-LANGUAGE SELECTOR MODAL */}
      {isLangModalOpen && (
        <MenuOverlay
          tone="neutral"
          zIndex={65}
          backdropClassName="bg-black/75">
          <div className="w-full max-w-lg max-h-[calc(100dvh-20px)] overflow-y-auto flex flex-col items-center bg-[#FFFDF7] border-[3px] border-[#E5DCC6] rounded-[28px] p-4 sm:p-5 gap-3 shadow-2xl text-[#3C322A]">
            <div className="w-full flex items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                <GlobeIcon size={20} />
                <span>{t.languageTitle}</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsLangModalOpen(false);
                }}
                aria-label={t.close}
                className="min-w-[40px] min-h-[40px] rounded-full bg-[#FAF4E8] border-2 border-[#E3D8C1] flex items-center justify-center hover:bg-[#F3E9D4]">
                <X size={18} />
              </button>
            </div>

            <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SUPPORTED_LANGUAGES.map((item) => {
                const active = item.code === lang;
                return (
                  <button
                    key={item.code}
                    type="button"
                    dir={item.rtl ? 'rtl' : 'ltr'}
                    onClick={() => selectLanguage(item.code)}
                    style={{
                      backgroundColor: active ? THEME.colors.moderateBg : '#FAF4E8',
                      borderColor: active
                        ? THEME.colors.moderate
                        : '#E3D8C1',
                      color: active ? '#135743' : THEME.colors.ink,
                    }}
                    className="min-h-[48px] px-3 py-2 rounded-[14px] border-2 text-xs sm:text-sm font-extrabold flex items-center justify-between gap-1.5 hover:brightness-95 active:scale-[0.98] transition-all">
                    <span className="truncate">{item.nativeName}</span>
                    {active && (
                      <span className="shrink-0 text-[#2CA582]">
                        <CheckMarkIcon size={15} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setIsLangModalOpen(false);
              }}
              style={{
                backgroundColor: THEME.colors.moderate,
                borderColor: THEME.colors.moderateDark,
              }}
              className="w-full min-h-[48px] px-4 py-2 rounded-[16px] border-b-[4px] text-white font-extrabold text-sm sm:text-base hover:brightness-105 transition-all">
              {t.close}
            </button>
          </div>
        </MenuOverlay>
      )}
    </div>
  );
}
