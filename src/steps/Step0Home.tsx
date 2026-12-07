import { useRef, useState } from 'react';
import { useApp, useSay, useSpeaking, useStopOnUnmount, useSub } from '../AppContext';
import { PROMPTS, subtitleFor, type PromptKey } from '../content/prompts';
import { audio } from '../lib/audio';
import { TRAINING_STEPS, homeCard, type HomeCard } from '../lib/progress';
import { Bell, Check, Clipboard, Clock, Headphones, Menu, Speaker } from '../components/Icons';
import { BigButton, KaraokeLine, Sub } from '../components/ui';
import { CertificatesPage, MenuDrawer, NotificationsPage } from '../components/HomeMenu';
import { log } from '../lib/events';

function RoundIcon({ children, label, sub, dot, onClick }: { children: React.ReactNode; label: string; sub?: string; dot?: boolean; onClick?: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} data-nav className="relative flex flex-col items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
      <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-teal-ring bg-teal-dark/60">{children}</span>
      {dot && <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full bg-[#E5252A]" data-bell-dot />}
      {sub && <span className="-mt-3 text-[10px] font-bold leading-none">{sub}</span>}
    </button>
  );
}

/** What the guide says on the first tap, per card. */
const LINE: Record<HomeCard, PromptKey> = {
  fresh: 'home_1',
  training: 'home_resume',
  trainingDone: 'home_resume',
  midBatch: 'home_resume',
  checking: 'home_checking',
  results: 'home_2',
};

/**
 * The worker's dashboard. The task card follows her saved progress, so closing the app
 * never loses her place. `nextDay` forces the "results ready" state (the morning after her batch).
 */
export function Home({ nextDay = false }: { nextDay?: boolean }) {
  const { t, next, lang, progress, resume } = useApp();
  const card: HomeCard = nextDay ? 'results' : homeCard(progress);
  const line = LINE[card];
  const say = useSay();
  const sub = useSub();
  const speaking = useSpeaking();
  const heard = useRef(false);
  const [word, setWord] = useState(-1);
  const [showLine, setShowLine] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState<'home' | 'notifications' | 'certificates'>('home');
  useStopOnUnmount();

  const playHello = (replay = false) => {
    audio.unlock();
    setShowLine(true);
    void say(line, { onWord: setWord, replay });
  };

  // First tap anywhere unlocks audio and plays the prompt (browsers block autoplay).
  const onFirstTap = (e: React.PointerEvent) => {
    if (heard.current) return;
    if ((e.target as HTMLElement).closest('[data-start],[data-speaker],[data-nav],[data-menu],[data-page]')) return; // these handle their own tap
    heard.current = true;
    playHello();
  };

  const go = () => {
    audio.unlock();
    heard.current = true;
    if (nextDay) next();
    else resume();
  };

  const openPage = (p: 'notifications' | 'certificates') => {
    audio.stop();
    setMenuOpen(false);
    setPage(p);
    log(p === 'notifications' ? 'notifications_opened' : 'certificates_opened', { card });
  };

  if (page === 'certificates') return <CertificatesPage onBack={() => setPage('home')} />;
  if (page === 'notifications')
    return (
      <NotificationsPage
        onBack={() => setPage('home')}
        onResults={card === 'results' ? go : undefined}
        onCertificates={() => openPage('certificates')}
      />
    );

  const taskIcon = (
    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-teal text-mint-banner">
      <Headphones size={28} />
    </span>
  );

  return (
    <div className="relative flex h-full flex-col bg-pattern" onPointerDownCapture={onFirstTap} data-home-card={card}>
      {menuOpen && <MenuDrawer onClose={() => setMenuOpen(false)} onCertificates={() => openPage('certificates')} />}
      <header className="flex items-center justify-between bg-teal px-4 py-3 text-white">
        <button
          type="button"
          aria-label={t('menu')}
          data-nav
          onClick={() => {
            audio.stop();
            setMenuOpen(true);
            log('menu_opened', { card });
          }}
          className="flex w-12 flex-col items-center gap-0.5"
        >
          <Menu size={26} />
          <span className="text-[10px]">{t('menu')}</span>
        </button>
        <h1 className="text-[18px] font-semibold">{t('dashboard')}</h1>
        <div className="flex gap-2">
          <RoundIcon label={t('notifications')} dot={card === 'results'} onClick={() => openPage('notifications')}>
            <Bell size={22} />
          </RoundIcon>
          <RoundIcon label={t('help')} sub={t('help')}>
            <span className="-mt-2 text-[22px] font-bold leading-none">?</span>
          </RoundIcon>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pb-4">
        {nextDay && (
          <p className="mx-auto mt-3 w-fit rounded-full bg-teal/10 px-3 py-0.5 text-[12px] font-semibold uppercase tracking-wide text-teal" data-next-day>
            {t('nextDay')}
          </p>
        )}
        <div className="flex items-start justify-between pt-3">
          <div>
            <p className="text-[15px] text-ink-soft">{t('greeting')}</p>
            <p className="text-[24px] font-medium leading-tight text-ink">{t('workerName')}</p>
          </div>
          <span className="rounded-md border-2 border-pill bg-white px-3 py-1.5 text-[14px] font-semibold text-ink">{t('payments')}</span>
        </div>

        {/* Completed profile task, so it feels like the real dashboard */}
        <section className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-[0_1px_6px_rgba(0,0,0,.08)]">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal">
            <Clipboard size={20} />
          </span>
          <span className="flex-1 text-[15px] font-semibold">{t('profileTask')}</span>
          <span className="flex items-center gap-1 rounded-full border border-brand bg-brand-light px-2.5 py-0.5 text-[12px] font-semibold text-brand-dark">
            <Check size={14} /> {t('completed')} · 1/1
          </span>
        </section>

        {card === 'results' ? (
          <>
            {/* Results are in: the one thing to do today */}
            <section className="relative mt-5 rounded-2xl bg-white p-4 shadow-[0_4px_18px_rgba(0,135,90,.22)] ring-2 ring-brand-soft motion-safe:animate-rise" data-results-card>
              <span className="absolute -top-2.5 right-4 rounded-full bg-[#E5252A] px-3 py-0.5 text-[12px] font-bold text-white shadow">{t('newBadge')}</span>
              <div className="flex items-center gap-3">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand text-white">
                  <Check size={28} />
                </span>
                <h2 className="text-[18px] font-semibold leading-snug text-ink">{t('checkedCard')}</h2>
              </div>
              <div className="mt-4" data-start>
                <BigButton onClick={go} hint>
                  {t('seeResults')}
                </BigButton>
              </div>
            </section>
            <section className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-[0_1px_6px_rgba(0,0,0,.08)]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal text-mint-banner">
                <Headphones size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{t('trialTask')}</span>
                <span className="block text-[13px] text-ink-soft">{t('trialDone')}</span>
              </span>
            </section>
          </>
        ) : (
          <section className="relative mt-5 rounded-2xl bg-white p-4 shadow-[0_4px_18px_rgba(0,135,90,.22)] ring-2 ring-brand-soft motion-safe:animate-rise" data-task-card>
            {card === 'fresh' && (
              <span className="absolute -top-2.5 right-4 rounded-full bg-[#F2B233] px-3 py-0.5 text-[12px] font-bold text-teal-dark shadow">{t('newBadge')}</span>
            )}
            <div className="flex items-center gap-3">
              {taskIcon}
              <div className="min-w-0">
                <h2 className="text-[18px] font-semibold leading-snug text-ink">
                  {card === 'fresh' || card === 'training' ? t('learnTask') : t('trialTask')}
                </h2>
                <p className="text-[13px] text-ink-soft">{t('assignedBy')}</p>
              </div>
            </div>

            {/* State line: where she is */}
            <div className="mt-3">
              {card === 'fresh' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-pill bg-pill-bg px-3 py-0.5 text-[13px] font-semibold text-pill">
                  <Clock size={15} /> {t('aboutTime')}
                </span>
              )}
              {card === 'training' && (
                <div>
                  <p className="text-[15px] font-semibold text-teal" data-state-line>
                    {t('cardContinueStep').replace('{n}', String(progress.step))}
                  </p>
                  <div className="mt-2 flex gap-1" aria-hidden>
                    {Array.from({ length: TRAINING_STEPS }, (_, i) => (
                      <span key={i} className={`h-1.5 flex-1 rounded-full ${i < progress.step - 1 ? 'bg-brand' : i === progress.step - 1 ? 'bg-brand-soft' : 'bg-[#D3E6F5]'}`} />
                    ))}
                  </div>
                </div>
              )}
              {card === 'trainingDone' && (
                <div data-state-line>
                  <p className="text-[15px] font-semibold text-brand-dark">{t('cardTrainingDone')}</p>
                  <p className="text-[14px] text-ink-soft">{t('cardStartReal')}</p>
                </div>
              )}
              {card === 'midBatch' && (
                <p className="text-[15px] font-semibold text-[#8A5A12]" data-state-line>
                  {t('cardRealOf').replace('{n}', String(progress.done))}
                </p>
              )}
              {card === 'checking' && (
                <p className="flex items-center gap-2 rounded-xl bg-pill-bg px-3 py-2 text-[15px] font-semibold text-teal" data-state-line>
                  <Clock size={18} /> {t('cardChecking')}
                </p>
              )}
            </div>

            {/* Nothing to tap while her work is being checked: work pauses until it's reviewed. */}
            {card !== 'checking' && (
              <div className="mt-4" data-start>
                <BigButton onClick={go} hint>
                  {card === 'fresh' ? t('start') : card === 'trainingDone' ? t('startRealBtn') : t('continue')}
                </BigButton>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="flex flex-col items-center gap-2 px-4 pb-4 pt-1">
        {showLine && (
          <div className="w-full rounded-xl bg-mint-banner px-4 py-2.5 text-center text-[16px] font-medium text-teal-dark shadow-sm motion-safe:animate-rise" aria-live="polite">
            <KaraokeLine text={PROMPTS[line][lang]} active={word} />
            <Sub>{sub(subtitleFor(line))}</Sub>
          </div>
        )}
        {/* Pulsing speaker invites the first tap */}
        <button
          type="button"
          data-speaker
          onClick={() => {
            heard.current = true;
            playHello(showLine);
          }}
          aria-label={t('tapToListen')}
          className="flex items-center gap-2 rounded-full bg-teal py-2 pl-2 pr-5 text-white shadow-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-brand"
        >
          <span className={`grid h-12 w-12 place-items-center rounded-full bg-brand ${speaking || !showLine ? 'motion-safe:animate-ring' : ''}`}>
            <Speaker size={24} />
          </span>
          <span className="text-[15px] font-semibold">{t('tapToListen')}</span>
        </button>
      </footer>
    </div>
  );
}

export default function Step0Home() {
  return <Home />;
}

