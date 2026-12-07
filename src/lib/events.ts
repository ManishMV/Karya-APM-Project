/**
 * Event log. Every event has a timestamp and session ID, persisted to localStorage
 * (falls back to memory if storage is blocked). Shape is ready for the Phase 2 coordinator dashboard.
 */

export type EventType =
  | 'session_started'
  | 'keyboard_check'
  | 'type_mode_changed'
  | 'suggestion_picked'
  | 'language_selected'
  | 'step_started'
  | 'step_completed'
  | 'audio_played'
  | 'audio_replayed'
  | 'slow_toggled'
  | 'cant_hear_pressed'
  | 'cant_hear_choice'
  | 'mistake_card_seen'
  | 'clip_skipped'
  | 'match_attempt'
  | 'tiles_check'
  | 'typing_check'
  | 'answer_shown'
  | 'real_clip_submitted'
  | 'trial_batch_submitted'
  | 'results_opened'
  | 'certificate_downloaded'
  | 'certificate_earned'
  | 'certificate_viewed'
  | 'menu_opened'
  | 'notifications_opened'
  | 'certificates_opened'
  | 'refresher_completed'
  | 'second_trial_offered'
  | 'practice_again'
  | 'app_resumed'
  | 'reviewer_outcome'
  | 'session_completed'
  | 'review_viewed';

export interface LogEvent {
  id: number;
  session: string;
  type: EventType;
  ts: number; // epoch ms
  iso: string;
  step: number | null;
  data?: Record<string, unknown>;
}

const KEY = 'learnhub.events.v1';
const MAX = 2000;

let memory: LogEvent[] = [];
let storageOk = true;
let session = '';
let currentStep: number | null = null;
let seq = 0;
const listeners = new Set<(e: LogEvent[]) => void>();

function readAll(): LogEvent[] {
  if (!storageOk) return memory;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as LogEvent[]) : [];
  } catch {
    storageOk = false;
    return memory;
  }
}

function writeAll(all: LogEvent[]) {
  memory = all;
  if (!storageOk) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(all.slice(-MAX)));
  } catch {
    storageOk = false;
  }
}

function newId(): string {
  try {
    return crypto.randomUUID().slice(0, 8);
  } catch {
    return Math.random().toString(36).slice(2, 10);
  }
}

export function startSession(lang: string): string {
  session = newId();
  currentStep = null;
  log('session_started', { lang, viewport: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : undefined });
  return session;
}

export function setStep(step: number | null) {
  currentStep = step;
}

export function log(type: EventType, data?: Record<string, unknown>): LogEvent {
  const ts = Date.now();
  const e: LogEvent = { id: ++seq, session, type, ts, iso: new Date(ts).toISOString(), step: currentStep, data };
  const all = readAll();
  all.push(e);
  writeAll(all);
  const mine = sessionEvents();
  listeners.forEach((fn) => fn(mine));
  return e;
}

export function sessionEvents(): LogEvent[] {
  return readAll().filter((e) => e.session === session);
}

export function subscribe(fn: (e: LogEvent[]) => void): () => void {
  listeners.add(fn);
  fn(sessionEvents());
  return () => listeners.delete(fn);
}

export function sessionId() {
  return session;
}

export function storageAvailable() {
  return storageOk;
}

export function exportSession(): string {
  const events = sessionEvents();
  return JSON.stringify({ session, exported_at: new Date().toISOString(), summary: summarize(events), events }, null, 2);
}

export function downloadSession() {
  const blob = new Blob([exportSession()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `learnhub-session-${session}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface Summary {
  clipsDone: number;
  clipsSkipped: number;
  replays: number;
  slowUses: number;
  cantHear: number;
  answersShown: number;
  realCer: number | null;
  durationSec: number;
}

export function summarize(events: LogEvent[] = sessionEvents()): Summary {
  const count = (t: EventType, pred: (e: LogEvent) => boolean = () => true) => events.filter((e) => e.type === t && pred(e)).length;
  const real = events.find((e) => e.type === 'real_clip_submitted');
  const typingDone = new Set(
    events
      .filter((e) => (e.type === 'typing_check' && e.data?.band === 'great') || e.type === 'answer_shown')
      .map((e) => e.data?.clip),
  );
  return {
    clipsDone: typingDone.size + (real ? 1 : 0),
    clipsSkipped: count('clip_skipped'),
    replays: count('audio_replayed', (e) => e.data?.kind === 'clip'),
    slowUses: count('slow_toggled', (e) => e.data?.on === true),
    cantHear: count('cant_hear_pressed'),
    answersShown: count('answer_shown'),
    realCer: real ? Number(real.data?.cer) : null,
    durationSec: events.length ? Math.round((events[events.length - 1].ts - events[0].ts) / 1000) : 0,
  };
}
