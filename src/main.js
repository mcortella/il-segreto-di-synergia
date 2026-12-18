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
const btnCloseHint = document.getElementById('btn-close-hint');
const btnRestart = document.getElementById('btn-restart');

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
  titleOverlay.classList.add('hidden');
  await engine.playIntro();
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
