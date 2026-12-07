/**
 * Saved progress, so closing the app never loses her place.
 * Stored on the phone (localStorage). The home screen reads it to pick the right task card.
 */

import type { RealAnswer } from './review';

export type BatchState = 'none' | 'started' | 'submitted';

export interface Progress {
  /** Last step she was on (1–6 training, 7 real batch, 8–9 results). 0 = never started. */
  step: number;
  batch: BatchState;
  /** Real clips finished (submitted or skipped) in the current batch, 0–5. */
  done: number;
  /** What she typed in each real clip of the batch (for the review). */
  answers: RealAnswer[];
  resultsReady: boolean;
  /** When she earned the transcription certificate (ms), or 0. Only a restart clears it. */
  certificateAt: number;
  /** When she last used the app (ms). */
  lastSeen: number;
}

export type HomeCard = 'fresh' | 'training' | 'trainingDone' | 'midBatch' | 'checking' | 'results';

export const TRAINING_STEPS = 6;
export const BATCH_SIZE = 5;

const KEY = 'learnhub.progress.v1';
const EMPTY: Progress = { step: 0, batch: 'none', done: 0, answers: [], resultsReady: false, certificateAt: 0, lastSeen: 0 };
let mem: Progress = { ...EMPTY };

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) mem = { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    /* private mode: keep the in-memory copy */
  }
  return mem;
}

export function saveProgress(patch: Partial<Progress>): Progress {
  mem = { ...loadProgress(), ...patch, lastSeen: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(mem));
  } catch {
    /* ignore */
  }
  return mem;
}

export function resetProgress() {
  mem = { ...EMPTY };
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Progress implied by arriving on a step (also used when a reviewer jumps around). */
export function progressForStep(step: number, current: Progress): Partial<Progress> {
  if (step <= 0) return {};
  if (step <= TRAINING_STEPS) return { step, batch: 'none', done: 0, answers: [], resultsReady: false };
  if (step === TRAINING_STEPS + 1) {
    // Staying on the batch keeps her place; arriving fresh (or after a finished batch) starts at clip 1.
    const keep = current.step === step && current.batch === 'started';
    return { step, batch: keep ? 'started' : 'none', done: keep ? current.done : 0, answers: keep ? current.answers : [], resultsReady: false };
  }
  return { step, batch: 'submitted', done: BATCH_SIZE, resultsReady: true };
}

/** Which task card the home screen shows. */
export function homeCard(p: Progress): HomeCard {
  if (p.resultsReady) return 'results';
  if (p.batch === 'submitted') return 'checking';
  if (p.step === TRAINING_STEPS + 1) return p.batch === 'started' ? 'midBatch' : 'trainingDone';
  if (p.step >= 1 && p.step <= TRAINING_STEPS) return 'training';
  return 'fresh';
}

/** Where tapping the home card takes her. null = nothing to tap (waiting for review). */
export function resumeStep(p: Progress): number | null {
  switch (homeCard(p)) {
    case 'fresh':
      return 1;
    case 'training':
      return p.step;
    case 'trainingDone':
    case 'midBatch':
      return TRAINING_STEPS + 1;
    case 'checking':
      return null;
    case 'results':
      return TRAINING_STEPS + 3; // the review screen
  }
}
