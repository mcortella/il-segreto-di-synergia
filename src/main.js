// Entry point & UI wiring for Il Segreto di Synergia S.p.A.

import { RetroAudio } from './audio.js';
import { ROOMS } from './data/rooms.js';
import * as story from './data/story.js';
import { ScummEngine } from './engine.js';

const canvas = document.getElementById('scene-canvas');
const speechLayer = document.getElementById('speech-layer');
const roomBanner = document.getElementById('room-banner');
const actionLine = document.getElementById('action-line');
const verbInvPanel = document.getElementById('verb-inv-panel');
const dialogPanel = document.getElementById('dialog-panel');
const verbGrid = document.getElementById('verb-grid');
const invGrid = document.getElementById('inventory-grid');
const invUp = document.getElementById('inv-up');
const invDown = document.getElementById('inv-down');

const titleOverlay = document.getElementById('title-overlay');
const endingOverlay = document.getElementById('ending-overlay');
const endingStory = document.getElementById('ending-story');
const endingStats = document.getElementById('ending-stats');
const hintOverlay = document.getElementById('hint-overlay');
const hintText = document.getElementById('hint-text');

const btnStart = document.getElementById('btn-start');
const btnReplay = document.getElementById('btn-replay');
const btnAudio = document.getElementById('btn-audio');
const btnHint = document.getElementById('btn-hint');
const btnFs = document.getElementById('btn-fs');
const btnRotateFs = document.getElementById('btn-rotate-fs');
const btnCloseHint = document.getElementById('btn-close-hint');
const btnRestart = document.getElementById('btn-restart');

const isTouchDevice = () =>
  (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
  navigator.maxTouchPoints > 0;

async function enterFullscreenLandscape() {
  const el = document.documentElement;
  try {
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    }
  } catch {
    // Fullscreen can be restricted (e.g. iOS Safari) — continue gracefully
  }
  try {
    if (screen.orientation && screen.orientation.lock) {
      await screen.orientation.lock('landscape');
    }
  } catch {
    // Orientation lock unsupported on iOS/desktop — user rotates physically
  }
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await enterFullscreenLandscape();
    }
  } catch {
    // ignore
  }
}

const audio = new RetroAudio();

const engine = new ScummEngine({
  canvas,
  speechLayer,
  roomBanner,
  actionLine,
  verbInvPanel,
  dialogPanel,
  verbGrid,
  invGrid,
  invUp,
  invDown,
  audio,
  rooms: ROOMS,
  story,
  onVictory: ({ timeText, actions, hints, hasCandy }) => {
    endingStory.innerHTML =
      'Hai portato <strong>Synergia Cloud 4.0</strong> in produzione alle 17:58 di venerdì ' +
      'sopravvivendo alla burocrazia dell\'HR, a una stampante ostile e alla terribile email del cliente delle 17:59.' +
      (hasCandy ? '<br /><br /><em>Bonus sbloccato: hai anche riscosso la tua Caramella Welfare!</em>' : '');
    endingStats.textContent = `TEMPO: ${timeText}  •  AZIONI: ${actions}  •  AIUTI: ${hints}`;
    endingOverlay.classList.remove('hidden');
  },
});

// Attempt immediate autoplay of the upbeat logo intro theme on load;
// if the browser suspends AudioContext before first gesture, auto-resume seamlessly on the very first pointer/key event.
function tryAutoplayIntro() {
  audio.unlock();
  if (audio.ctx && audio.ctx.state === 'running' && !audio.inGameplay && !audio.introStarted) {
    audio.playTitleIntroTheme(true);
  }
}

const resumeOnce = () => {
  if (!audio.inGameplay && !audio.introStarted) {
    audio.unlock();
    setTimeout(() => {
      if (audio.ctx && audio.ctx.state === 'running' && !audio.inGameplay && !audio.introStarted) {
        audio.playTitleIntroTheme(true);
      }
    }, 30);
  }
  window.removeEventListener('pointerdown', resumeOnce);
  window.removeEventListener('keydown', resumeOnce);
};
window.addEventListener('pointerdown', resumeOnce);
window.addEventListener('keydown', resumeOnce);

btnStart.addEventListener('click', async () => {
  audio.unlock();
  audio.playClick();
  if (isTouchDevice()) {
    enterFullscreenLandscape();
  }
  titleOverlay.classList.add('hidden');
  await engine.playIntro();
});

if (btnFs) {
  btnFs.addEventListener('click', () => {
    audio.playClick();
    toggleFullscreen();
  });
}

if (btnRotateFs) {
  btnRotateFs.addEventListener('click', () => {
    audio.unlock();
    audio.playClick();
    enterFullscreenLandscape();
  });
}

document.addEventListener('fullscreenchange', () => {
  if (btnFs) {
    btnFs.innerHTML = document.fullscreenElement
      ? '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" style="display:block"><path d="M4 1v3H1M11 4H8V1M8 11V8h3M1 8h3v3"/></svg>'
      : '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" style="display:block"><path d="M1 4V1h3M8 1h3v3M11 8v3H8M4 11H1V8"/></svg>';
  }
});

btnReplay.addEventListener('click', async () => {
  audio.playClick();
  endingOverlay.classList.add('hidden');
  engine.resetState();
  engine.showRoomBanner(ROOMS.open_space.title);
  await engine.playIntro();
});

btnRestart.addEventListener('click', async () => {
  audio.playClick();
  endingOverlay.classList.add('hidden');
  hintOverlay.classList.add('hidden');
  engine.resetState();
  engine.showRoomBanner(ROOMS.open_space.title);
  await engine.playIntro();
});

btnAudio.addEventListener('click', () => {
  const on = audio.toggle();
  btnAudio.textContent = `AUDIO: ${on ? 'ON' : 'OFF'}`;
});

btnHint.addEventListener('click', () => {
  audio.playClick();
  engine.state.hintsUsed++;
  hintText.textContent = story.getCurrentHint(engine.state);
  hintOverlay.classList.remove('hidden');
});

btnCloseHint.addEventListener('click', () => {
  audio.playClick();
  hintOverlay.classList.add('hidden');
});

// Boot
engine.preloadAssets().then(() => {
  engine.start();
  tryAutoplayIntro();
});
