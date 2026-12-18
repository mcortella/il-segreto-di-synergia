// Classic SCUMM-style Point & Click Adventure Engine (640x256 virtual pixel scene)

import { ITEMS } from './data/items.js';
import { getSilviaDialogOptions } from './data/dialogs.js';

const VERB_LABELS = {
  vai: 'Vai a',
  dai: 'Dai',
  apri: 'Apri',
  chiudi: 'Chiudi',
  prendi: 'Prendi',
  esamina: 'Esamina',
  parla: 'Parla con',
  usa: 'Usa',
  spingi: 'Spingi',
  tira: 'Tira',
};

const TWO_OBJECT_VERBS = new Set(['dai', 'usa']);

export class ScummEngine {
  constructor({ canvas, speechLayer, roomBanner, actionLine, verbInvPanel, dialogPanel, verbGrid, invGrid, invUp, invDown, audio, rooms, story, onVictory }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.w = 640;
    this.h = 256;

    this.speechLayer = speechLayer;
    this.roomBanner = roomBanner;
    this.actionLine = actionLine;
    this.verbInvPanel = verbInvPanel;
    this.dialogPanel = dialogPanel;
    this.verbGrid = verbGrid;
    this.invGrid = invGrid;
    this.invUp = invUp;
    this.invDown = invDown;

    this.audio = audio;
    this.rooms = rooms;
    this.story = story;
    this.onVictory = onVictory;

    this.images = new Map();
    this.loaded = false;
    this.rafId = null;
    this.lastTime = 0;

    // Ambient floating dust motes
    this.dust = Array.from({ length: 18 }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * (this.h * 0.78),
      vx: 3 + Math.random() * 5,
      vy: 1 + Math.random() * 3,
      phase: Math.random() * Math.PI * 2,
      size: Math.random() > 0.7 ? 2 : 1,
    }));

    this.resetState();
    this.bindUI();
  }

  resetState() {
    this.state = {
      room: 'open_space',
      inventory: [],
      flags: {
        cabinetOpen: false,
        tookMug: false,
        ficusPushed: false,
        tookPod: false,
        podInserted: false,
        coffeeBrewed: false,
        printerJammed: true,
        tookForm: false,
        tookPassword: false,
        tookCandy: false,
        talkedToken: false,
        silviaAskedCandy: false,
        silviaHasCoffee: false,
        silviaHasForm: false,
        silviaGaveToken: false,
        tokenInserted: false,
        passwordEntered: false,
      },
      startTime: Date.now(),
      actionsCount: 0,
      hintsUsed: 0,
    };

    this.player = {
      x: 155,
      y: 234,
      targetX: 155,
      targetY: 234,
      face: 'right', // 'left' | 'right' | 'back' | 'front'
      walking: false,
      walkTimer: 0,
      walkFrame: 0,
      stepSoundAccum: 0,
      talking: false,
      talkTimer: 0,
      usingTimer: 0,
      idleTimer: 0,
      blinkTimer: 2.2,
      isBlinking: false,
    };

    this.silvia = {
      anim: 'idle', // 'idle' | 'talk' | 'happy' | 'sip' | 'stamp'
      timer: 0,
      holdTimer: 0,
    };

    this.ui = {
      verb: null, // null = default 'vai'
      selectedItem: null,
      hoverHotspot: null,
      hoverItem: null,
      invScroll: 0,
      busy: false,
      inDialog: false,
      fadeAlpha: 0,
    };

    this.speech = {
      active: false,
      who: null,
      text: '',
      el: null,
      resolve: null,
      timer: null,
    };

    this.pendingAction = null;
    this.bannerTimer = null;
    this.steamParticles = [];
    this.activePop = null; // brief visual flash/stamp feedback
    this.lockerAnim = 0; // 0 = closed, 1 = fully swung open
    this.clearSpeech();
    if (this.dialogPanel && this.verbInvPanel) {
      this.dialogPanel.classList.add('hidden');
      this.verbInvPanel.classList.remove('hidden');
    }
    this.renderInventory();
    this.updateVerbButtons();
    this.updateActionLine();
  }

  async preloadAssets() {
    const paths = [
      // Backgrounds
      'assets/backgrounds/open_space.png',
      'assets/backgrounds/hr_office.png',
      // Marco sprites (Gemini base + smooth steady lip-sync frames!)
      'assets/sprites/marco/idle_right.png',
      'assets/sprites/marco/idle_blink_right.png',
      'assets/sprites/marco/talk_right_1.png',
      'assets/sprites/marco/talk_right_2.png',
      'assets/sprites/marco/talk_closed.png',
      'assets/sprites/marco/talk_mid.png',
      'assets/sprites/marco/talk_open.png',
      'assets/sprites/marco/talk_oh.png',
      'assets/sprites/marco/walk_right_1.png',
      'assets/sprites/marco/walk_right_2.png',
      'assets/sprites/marco/walk_right_3.png',
      'assets/sprites/marco/walk_right_4.png',
      'assets/sprites/marco/use_right.png',
      'assets/sprites/marco/idle_back.png',
      'assets/sprites/marco/idle_front.png',
      // Silvia sprites (Gemini base + natural blink + 4 smooth real lip-sync frames!)
      'assets/sprites/silvia/idle_1.png',
      'assets/sprites/silvia/idle_2.png',
      'assets/sprites/silvia/talk_1.png',
      'assets/sprites/silvia/talk_2.png',
      'assets/sprites/silvia/talk_3.png',
      'assets/sprites/silvia/talk_4.png',
      'assets/sprites/silvia/happy.png',
      'assets/sprites/silvia/sip_coffee.png',
      'assets/sprites/silvia/stamp.png',
      // Item icons (upgraded 96x72 detailed pixel art)
      ...Object.values(ITEMS).map((it) => it.icon),
    ];

    await Promise.all(
      paths.map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images.set(src, img);
              resolve();
            };
            img.onerror = () => {
              console.warn('Missing asset:', src);
              resolve();
            };
            img.src = src;
          })
      )
    );
    this.loaded = true;
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    this.showRoomBanner(this.rooms[this.state.room].title);
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  async playIntro() {
    this.audio.enterGameplayBed('open_space');
    await this.sleep(300);
    this.player.face = 'front';
    await this.say('marco', 'Venerdì sera. Ore 17:48. Tutti sono già scappati… tranne me.');
    this.player.face = 'right';
    await this.say('marco', 'Il cliente esige il deploy entro le 18:00, ma il Token di produzione ce l\'ha l\'HR.');
    await this.say('marco', 'Facciamo un salto nell\'Ufficio HR… e magari troviamo un caffè vero.');
  }

  bindUI() {
    // Verb buttons
    this.verbGrid.querySelectorAll('.verb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.ui.busy || this.ui.inDialog) return;
        this.audio.playClick();
        const v = btn.dataset.verb;
        this.ui.verb = this.ui.verb === v ? null : v;
        if (!TWO_OBJECT_VERBS.has(this.ui.verb)) {
          this.ui.selectedItem = null;
        }
        this.updateVerbButtons();
        this.renderInventory();
        this.updateActionLine();
      });
    });

    this.invUp.addEventListener('click', () => {
      if (this.ui.invScroll > 0) {
        this.audio.playClick();
        this.ui.invScroll--;
        this.renderInventory();
      }
    });

    this.invDown.addEventListener('click', () => {
      const maxScroll = Math.max(0, Math.ceil((this.state.inventory.length - 8) / 4));
      if (this.ui.invScroll < maxScroll) {
        this.audio.playClick();
        this.ui.invScroll++;
        this.renderInventory();
      }
    });

    // Canvas hover & click
    this.canvas.addEventListener('mousemove', (e) => {
      const pt = this.clientToScene(e.clientX, e.clientY);
      const hs = this.findHotspotAt(pt.x, pt.y);
      this.ui.hoverHotspot = hs;
      this.canvas.style.cursor = hs ? 'pointer' : 'crosshair';
      this.updateActionLine();
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.ui.hoverHotspot = null;
      this.updateActionLine();
    });

    this.canvas.addEventListener('click', (e) => {
      this.audio.unlock();
      // Click anywhere skips current speech line
      if (this.speech.active) {
        this.finishSpeechNow();
        return;
      }
      if (this.ui.busy || this.ui.inDialog) return;

      const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const pt = this.clientToScene(e.clientX, e.clientY);
      const hs = this.findHotspotAt(pt.x, pt.y, isTouch ? 10 : 0);

      if (!hs) {
        // Walk to clicked floor point
        this.pendingAction = null;
        this.walkTo(pt.x, pt.y);
        return;
      }

      // Determine verb
      const verb = this.ui.verb || hs.defaultVerb || 'esamina';
      const item = this.ui.selectedItem;
      this.audio.playClick();
      this.triggerHotspotAction(hs, verb, item);
    });

    // Classic Monkey Island 2 right-click shortcut: quick examine / default action
    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (this.speech.active) {
        this.finishSpeechNow();
        return;
      }
      if (this.ui.busy || this.ui.inDialog) return;
      const pt = this.clientToScene(e.clientX, e.clientY);
      const hs = this.findHotspotAt(pt.x, pt.y);
      if (hs) {
        this.audio.playClick();
        this.triggerHotspotAction(hs, hs.defaultVerb || 'esamina', null);
      }
    });
  }

  clientToScene(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(this.w, ((clientX - rect.left) / rect.width) * this.w)),
      y: Math.max(0, Math.min(this.h, ((clientY - rect.top) / rect.height) * this.h)),
    };
  }

  findHotspotAt(x, y, pad = 0) {
    const room = this.rooms[this.state.room];
    // Iterate reverse so foreground / topmost hotspots win
    for (let i = room.hotspots.length - 1; i >= 0; i--) {
      const hs = room.hotspots[i];
      if (hs.visible && !hs.visible(this.state)) continue;
      if (x >= hs.x - pad && x <= hs.x + hs.w + pad && y >= hs.y - pad && y <= hs.y + hs.h + pad) {
        return hs;
      }
    }
    return null;
  }

  walkTo(x, y, onArrive = null) {
    const wb = this.rooms[this.state.room].walkBounds;
    const clampedX = Math.max(wb.minX, Math.min(wb.maxX, x));
    const clampedY = Math.max(wb.minY, Math.min(wb.maxY, y));
    this.player.targetX = clampedX;
    this.player.targetY = clampedY;
    this.player.walking = true;
    this.pendingAction = onArrive ? { callback: onArrive } : null;

    if (Math.hypot(clampedX - this.player.x, clampedY - this.player.y) < 6) {
      this.player.walking = false;
      if (onArrive) {
        this.pendingAction = null;
        onArrive();
      }
    }
  }

  async triggerHotspotAction(hs, verb, item) {
    this.state.actionsCount++;
    const standX = hs.standX ?? hs.x + hs.w / 2;
    const standY = hs.standY ?? this.rooms[this.state.room].walkBounds.maxY - 6;

    this.walkTo(standX, standY, async () => {
      if (hs.face) {
        this.player.face = hs.face;
      } else {
        const cx = hs.x + hs.w / 2;
        this.player.face = cx < this.player.x ? 'left' : 'right';
      }

      // Reset verb & selection for clean SCUMM flow
      this.ui.verb = null;
      this.ui.selectedItem = null;
      this.updateVerbButtons();
      this.renderInventory();
      this.updateActionLine();

      this.ui.busy = true;
      try {
        await this.story.handleAction(this.getContext(), this.state.room, hs.id, verb, item);
      } finally {
        this.ui.busy = false;
        this.updateActionLine();
      }
    });
  }

  handleInventoryClick(itemId, isRightClick = false) {
    if (this.ui.busy || this.ui.inDialog) return;
    if (this.speech.active) {
      this.finishSpeechNow();
      return;
    }

    const item = ITEMS[itemId];
    if (!item) return;
    this.audio.playClick();

    // Right click or Esamina verb directly examines item
    if (isRightClick || this.ui.verb === 'esamina' || !this.ui.verb) {
      if (this.ui.verb === 'esamina' || isRightClick) {
        this.ui.verb = null;
        this.ui.selectedItem = null;
        this.updateVerbButtons();
        this.renderInventory();
        this.runBusy(async () => {
          await this.say('marco', item.examine);
        });
        return;
      }
      // No verb active: clicking an inventory item selects "Usa <item> con..."
      this.ui.verb = 'usa';
      this.ui.selectedItem = itemId;
      this.updateVerbButtons();
      this.renderInventory();
      this.updateActionLine();
      return;
    }

    if (TWO_OBJECT_VERBS.has(this.ui.verb)) {
      if (!this.ui.selectedItem) {
        this.ui.selectedItem = itemId;
        this.renderInventory();
        this.updateActionLine();
      } else if (this.ui.selectedItem === itemId) {
        this.ui.selectedItem = null;
        this.renderInventory();
        this.updateActionLine();
      } else {
        // Combine two inventory items!
        const first = this.ui.selectedItem;
        this.ui.verb = null;
        this.ui.selectedItem = null;
        this.updateVerbButtons();
        this.renderInventory();
        this.runBusy(async () => {
          await this.story.handleItemCombine(this.getContext(), first, itemId);
        });
      }
    } else {
      // Single-object verb on inventory item
      const v = this.ui.verb;
      this.ui.verb = null;
      this.ui.selectedItem = null;
      this.updateVerbButtons();
      this.renderInventory();
      this.runBusy(async () => {
        if (v === 'prendi') {
          await this.say('marco', 'Ce l\'ho già in tasca. Tra l\'altro non so come ci entri tutto.');
        } else if (v === 'parla') {
          await this.say('marco', `Ehi ${item.name}, sei libero per una call di allineamento? Nessuna risposta.`);
        } else if (v === 'apri' || v === 'chiudi') {
          await this.say('marco', 'Non si apre né si chiude così facilmente.');
        } else {
          await this.say('marco', item.examine);
        }
      });
    }
  }

  async runBusy(fn) {
    this.ui.busy = true;
    try {
      await fn();
    } finally {
      this.ui.busy = false;
      this.updateActionLine();
    }
  }

  getContext() {
    return {
      state: this.state,
      audio: this.audio,
      say: (who, text, ms) => this.say(who, text, ms),
      addItem: (id) => this.addItem(id),
      removeItem: (id) => this.removeItem(id),
      hasItem: (id) => this.state.inventory.includes(id),
      playUseAnim: () => {
        this.player.usingTimer = 0.45;
      },
      setSilviaAnim: (anim, duration = 0) => {
        this.silvia.anim = anim;
        this.silvia.timer = 0;
        this.silvia.holdTimer = duration;
      },
      spawnSteam: (x, y) => this.spawnSteam(x, y),
      showStampEffect: (label, color = '#ff595e') => {
        this.activePop = { text: label, color, timer: 1.1 };
      },
      changeRoom: (roomId, entryX, entryY, face) => this.changeRoom(roomId, entryX, entryY, face),
      openSilviaDialog: () => this.openSilviaDialog(),
      unlockDialogFollowups: () => {},
      triggerVictory: () => this.triggerVictory(),
      sleep: (ms) => this.sleep(ms),
    };
  }

  addItem(id) {
    if (!this.state.inventory.includes(id)) {
      this.state.inventory.push(id);
      this.audio.playPickup();
      this.renderInventory();
    }
  }

  removeItem(id) {
    const idx = this.state.inventory.indexOf(id);
    if (idx !== -1) {
      this.state.inventory.splice(idx, 1);
      if (this.ui.selectedItem === id) this.ui.selectedItem = null;
      this.renderInventory();
    }
  }

  spawnSteam(x, y) {
    for (let i = 0; i < 10; i++) {
      this.steamParticles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + Math.random() * 4,
        vy: -14 - Math.random() * 14,
        vx: (Math.random() - 0.5) * 8,
        life: 1.1 + Math.random() * 0.6,
        maxLife: 1.7,
        size: 2 + Math.floor(Math.random() * 3),
      });
    }
  }

  async changeRoom(roomId, entryX, entryY, face = 'right') {
    this.audio.playDoor();
    // Fade out
    await this.fadeTo(1, 240);
    this.state.room = roomId;
    this.player.x = entryX;
    this.player.y = entryY;
    this.player.targetX = entryX;
    this.player.targetY = entryY;
    this.player.walking = false;
    this.player.face = face;
    this.ui.hoverHotspot = null;
    this.updateActionLine();
    this.steamParticles = [];
    this.audio.setTrack(roomId);
    this.showRoomBanner(this.rooms[roomId].title);
    await this.fadeTo(0, 260);
  }

  fadeTo(target, durationMs) {
    const start = this.ui.fadeAlpha;
    const t0 = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const p = Math.min(1, (now - t0) / durationMs);
        this.ui.fadeAlpha = start + (target - start) * p;
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(step);
    });
  }

  showRoomBanner(title) {
    if (!this.roomBanner) return;
    this.roomBanner.textContent = title;
    this.roomBanner.style.opacity = '1';
    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      this.roomBanner.style.opacity = '0.68';
    }, 2600);
  }

  async openSilviaDialog() {
    this.ui.inDialog = true;
    this.verbInvPanel.classList.add('hidden');
    this.dialogPanel.classList.remove('hidden');

    const renderChoices = () => {
      this.dialogPanel.innerHTML = '';
      const options = getSilviaDialogOptions(this.state);
      options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.className = 'dialog-choice';
        btn.textContent = `▸ ${opt.text}`;
        btn.addEventListener('click', async () => {
          if (this.ui.busy) return;
          this.audio.playClick();
          this.dialogPanel.innerHTML = '';
          this.ui.busy = true;
          try {
            await opt.run(this.getContext());
          } finally {
            this.ui.busy = false;
          }
          if (opt.endDialog) {
            this.closeDialog();
          } else {
            renderChoices();
          }
        });
        this.dialogPanel.appendChild(btn);
      });
    };

    this.actionLine.textContent = 'Parli con Silvia (HR Business Partner)';
    renderChoices();
  }

  closeDialog() {
    this.ui.inDialog = false;
    this.dialogPanel.classList.add('hidden');
    this.verbInvPanel.classList.remove('hidden');
    this.updateActionLine();
  }

  async triggerVictory() {
    this.audio.playWin();
    await this.sleep(450);
    const elapsedSec = Math.max(1, Math.round((Date.now() - this.state.startTime) / 1000));
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    if (this.onVictory) {
      this.onVictory({
        timeText: `${mins}m ${String(secs).padStart(2, '0')}s`,
        actions: this.state.actionsCount,
        hints: this.state.hintsUsed,
        hasCandy: this.state.flags.tookCandy,
      });
    }
  }

  say(who, text, customMs = null) {
    this.clearSpeech();
    return new Promise((resolve) => {
      const el = document.createElement('div');
      el.className = `speech-bubble speech-${who}`;
      el.textContent = text;
      this.speechLayer.appendChild(el);

      this.speech = {
        active: true,
        who,
        text,
        el,
        resolve,
        timer: null,
        voiceTimer: null,
      };

      if (who === 'marco') {
        this.player.talking = true;
        this.player.talkTimer = 0;
      } else if (who === 'silvia' && this.silvia.holdTimer <= 0) {
        this.silvia.anim = 'talk';
        this.silvia.timer = 0;
      }

      this.positionSpeechBubble();

      // Retro voice blips
      let ticks = 0;
      const maxTicks = Math.min(18, Math.max(3, Math.floor(text.length / 4)));
      this.audio.playVoice(who);
      this.speech.voiceTimer = setInterval(() => {
        ticks++;
        if (ticks >= maxTicks || !this.speech.active) {
          clearInterval(this.speech.voiceTimer);
          return;
        }
        this.audio.playVoice(who);
      }, 95);

      const duration = customMs ?? Math.max(1900, Math.min(5400, 1250 + text.length * 48));
      this.speech.timer = setTimeout(() => {
        this.finishSpeechNow();
      }, duration);
    });
  }

  positionSpeechBubble() {
    if (!this.speech.active || !this.speech.el) return;
    let sx = 320;
    let sy = 80;
    if (this.speech.who === 'marco') {
      const scale = this.getPlayerScale();
      sx = this.player.x;
      sy = this.player.y - Math.round(108 * scale);
    } else if (this.speech.who === 'silvia' && this.rooms[this.state.room].silviaPos) {
      sx = this.rooms[this.state.room].silviaPos.x;
      sy = this.rooms[this.state.room].silviaPos.y - 98;
    } else {
      sx = 320;
      sy = 66;
    }
    // Clamp inside visible scene viewport so wide bubbles never clip off left/right/top edges
    sx = Math.max(156, Math.min(this.w - 156, sx));
    sy = Math.max(58, Math.min(this.h - 32, sy));
    this.speech.el.style.left = `${(sx / this.w) * 100}%`;
    this.speech.el.style.top = `${(sy / this.h) * 100}%`;
  }

  finishSpeechNow() {
    if (!this.speech.active) return;
    const res = this.speech.resolve;
    this.clearSpeech();
    if (res) res();
  }

  clearSpeech() {
    if (this.speech.timer) clearTimeout(this.speech.timer);
    if (this.speech.voiceTimer) clearInterval(this.speech.voiceTimer);
    if (this.speech.el && this.speech.el.parentNode) {
      this.speech.el.parentNode.removeChild(this.speech.el);
    }
    if (this.speech.who === 'marco') {
      this.player.talking = false;
    } else if (this.speech.who === 'silvia' && this.silvia.anim === 'talk') {
      this.silvia.anim = this.state.flags.silviaGaveToken ? 'happy' : 'idle';
    }
    this.speech = { active: false, who: null, text: '', el: null, resolve: null, timer: null, voiceTimer: null };
  }

  updateVerbButtons() {
    this.verbGrid.querySelectorAll('.verb-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.verb === this.ui.verb);
    });
  }

  renderInventory() {
    this.invGrid.innerHTML = '';
    const start = this.ui.invScroll * 4;
    const visibleSlots = 8;

    for (let i = 0; i < visibleSlots; i++) {
      const itemId = this.state.inventory[start + i];
      const slot = document.createElement('div');
      if (!itemId) {
        slot.className = 'inv-slot empty';
        this.invGrid.appendChild(slot);
        continue;
      }
      const item = ITEMS[itemId];
      slot.className = `inv-slot${this.ui.selectedItem === itemId ? ' selected' : ''}`;
      slot.title = item.name;

      const img = document.createElement('img');
      img.src = item.icon;
      img.alt = item.name;
      slot.appendChild(img);

      const label = document.createElement('span');
      label.className = 'inv-label';
      label.textContent = item.name;
      slot.appendChild(label);

      slot.addEventListener('mouseenter', () => {
        this.ui.hoverItem = itemId;
        this.updateActionLine();
      });
      slot.addEventListener('mouseleave', () => {
        this.ui.hoverItem = null;
        this.updateActionLine();
      });
      slot.addEventListener('click', () => this.handleInventoryClick(itemId, false));
      slot.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.handleInventoryClick(itemId, true);
      });

      this.invGrid.appendChild(slot);
    }

    const maxScroll = Math.max(0, Math.ceil((this.state.inventory.length - 8) / 4));
    this.invUp.disabled = this.ui.invScroll <= 0;
    this.invDown.disabled = this.ui.invScroll >= maxScroll;
  }

  updateActionLine() {
    if (this.ui.inDialog) return;

    const v = this.ui.verb;
    const sel = this.ui.selectedItem ? ITEMS[this.ui.selectedItem]?.name : null;
    const hovItem = this.ui.hoverItem ? ITEMS[this.ui.hoverItem]?.name : null;
    const hovHs = this.ui.hoverHotspot;

    let text = 'Vai a';
    let ready = false;

    if (sel && v === 'dai') {
      if (hovHs) {
        text = `Dai ${sel} a ${hovHs.name}`;
        ready = true;
      } else if (hovItem && this.ui.hoverItem !== this.ui.selectedItem) {
        text = `Dai ${sel} a ${hovItem}`;
        ready = true;
      } else {
        text = `Dai ${sel} a...`;
      }
    } else if (sel && v === 'usa') {
      if (hovHs) {
        text = `Usa ${sel} con ${hovHs.name}`;
        ready = true;
      } else if (hovItem && this.ui.hoverItem !== this.ui.selectedItem) {
        text = `Usa ${sel} con ${hovItem}`;
        ready = true;
      } else {
        text = `Usa ${sel} con...`;
      }
    } else if (v) {
      if (hovHs) {
        text = `${VERB_LABELS[v]} ${hovHs.name}`;
        ready = true;
      } else if (hovItem) {
        text = `${VERB_LABELS[v]} ${hovItem}`;
        ready = true;
      } else {
        text = VERB_LABELS[v];
      }
    } else if (hovHs) {
      const def = hovHs.defaultVerb || 'esamina';
      text = `${VERB_LABELS[def]} ${hovHs.name}`;
      ready = true;
    } else if (hovItem) {
      text = `Usa ${hovItem}`;
      ready = true;
    }

    this.actionLine.textContent = text;
    this.actionLine.classList.toggle('ready', ready);
  }

  getPlayerScale() {
    const wb = this.rooms[this.state.room].walkBounds;
    const t = (this.player.y - wb.minY) / Math.max(1, wb.maxY - wb.minY);
    return 0.88 + Math.max(0, Math.min(1, t)) * 0.16;
  }

  update(dt) {
    // Player walking
    if (this.player.walking) {
      const dx = this.player.targetX - this.player.x;
      const dy = this.player.targetY - this.player.y;
      const dist = Math.hypot(dx, dy);
      const speed = 135;

      if (Math.abs(dx) > 1) {
        this.player.face = dx < 0 ? 'left' : 'right';
      }

      if (dist <= speed * dt) {
        this.player.x = this.player.targetX;
        this.player.y = this.player.targetY;
        this.player.walking = false;
        this.player.walkFrame = 0;
        if (this.pendingAction) {
          const cb = this.pendingAction.callback;
          this.pendingAction = null;
          cb();
        }
      } else {
        this.player.x += (dx / dist) * speed * dt;
        this.player.y += (dy / dist) * speed * dt;
        this.player.walkTimer += dt;
        if (this.player.walkTimer >= 0.145) {
          this.player.walkTimer = 0;
          this.player.walkFrame = (this.player.walkFrame + 1) % 4;
        }
        this.player.stepSoundAccum += dt;
        if (this.player.stepSoundAccum >= 0.29) {
          this.player.stepSoundAccum = 0;
          this.audio.playStep();
        }
      }
    }

    // Marco timers
    if (this.player.usingTimer > 0) this.player.usingTimer -= dt;
    if (this.player.talking) {
      this.player.talkTimer += dt;
    } else {
      this.player.blinkTimer -= dt;
      if (this.player.blinkTimer <= 0) {
        this.player.isBlinking = !this.player.isBlinking;
        this.player.blinkTimer = this.player.isBlinking ? 0.14 : 2.6 + Math.random() * 2.4;
      }
    }

    // Silvia timers (preserve 'sip' & 'stamp' hero poses for their full holdTimer!)
    this.silvia.timer += dt;
    if (this.silvia.holdTimer > 0) {
      this.silvia.holdTimer -= dt;
      if (this.silvia.holdTimer <= 0) {
        this.silvia.holdTimer = 0;
        this.silvia.anim = this.state.flags.silviaHasCoffee || this.state.flags.silviaGaveToken ? 'happy' : 'idle';
        this.silvia.timer = 0;
      }
    }

    // Keep speech bubble anchored if character moved
    if (this.speech.active) {
      this.positionSpeechBubble();
    }

    // Floating dust motes
    for (const d of this.dust) {
      d.x += d.vx * dt;
      d.y += Math.sin(performance.now() * 0.001 + d.phase) * d.vy * dt;
      if (d.x > this.w + 4) d.x = -4;
      if (d.y < 10) d.y = this.h * 0.7;
      if (d.y > this.h * 0.85) d.y = 20;
    }

    // Steam particles
    for (let i = this.steamParticles.length - 1; i >= 0; i--) {
      const p = this.steamParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.steamParticles.splice(i, 1);
    }

    // Smooth locker door swing animation (0 = closed, 1 = swung open)
    const targetOpen = this.state.flags.cabinetOpen ? 1 : 0;
    if (Math.abs(targetOpen - this.lockerAnim) > 0.005) {
      const rate = 2.6;
      if (targetOpen > this.lockerAnim) {
        this.lockerAnim = Math.min(1, this.lockerAnim + dt * rate);
      } else {
        this.lockerAnim = Math.max(0, this.lockerAnim - dt * rate);
      }
    }

    if (this.activePop) {
      this.activePop.timer -= dt;
      if (this.activePop.timer <= 0) this.activePop = null;
    }
  }

  getMarcoSpriteKey() {
    if (this.player.usingTimer > 0) return 'assets/sprites/marco/use_right.png';
    if (this.player.walking) {
      const seq = [
        'assets/sprites/marco/walk_right_1.png',
        'assets/sprites/marco/walk_right_2.png',
        'assets/sprites/marco/walk_right_3.png',
        'assets/sprites/marco/walk_right_2.png',
      ];
      return seq[this.player.walkFrame % seq.length];
    }
    if (this.player.talking) {
      // Smooth lip-sync strictly on the steady big-head raised-hand body!
      const seq = [
        'assets/sprites/marco/talk_closed.png',
        'assets/sprites/marco/talk_mid.png',
        'assets/sprites/marco/talk_oh.png',
        'assets/sprites/marco/talk_mid.png',
      ];
      const frame = Math.floor(this.player.talkTimer * 6.5) % seq.length;
      return seq[frame];
    }
    if (this.player.face === 'back') return 'assets/sprites/marco/idle_back.png';
    if (this.player.face === 'front') return 'assets/sprites/marco/idle_front.png';
    return this.player.isBlinking
      ? 'assets/sprites/marco/idle_blink_right.png'
      : 'assets/sprites/marco/idle_right.png';
  }

  getSilviaSpriteKey() {
    const a = this.silvia.anim;
    if (a === 'talk') {
      // Smooth 4-frame sculpted lip-sync on Silvia's steady head & body
      const seq = [
        'assets/sprites/silvia/talk_1.png',
        'assets/sprites/silvia/talk_2.png',
        'assets/sprites/silvia/talk_3.png',
        'assets/sprites/silvia/talk_4.png',
        'assets/sprites/silvia/talk_1.png',
      ];
      const f = Math.floor(this.silvia.timer * 7.2) % seq.length;
      return seq[f];
    }
    if (a === 'happy') return 'assets/sprites/silvia/happy.png';
    if (a === 'sip') return 'assets/sprites/silvia/sip_coffee.png';
    if (a === 'stamp') return 'assets/sprites/silvia/stamp.png';
    // Natural crisp eye-blink idle (ZERO up/down bobbing!)
    const cycle = this.silvia.timer % 3.6;
    return cycle > 3.44 ? 'assets/sprites/silvia/idle_2.png' : 'assets/sprites/silvia/idle_1.png';
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    const room = this.rooms[this.state.room];
    const bg = this.images.get(room.background);
    if (bg) {
      ctx.drawImage(bg, 0, 0, this.w, this.h);
    } else {
      ctx.fillStyle = '#152030';
      ctx.fillRect(0, 0, this.w, this.h);
    }

    // Room-specific live pixel-art overlays (state changes like glowing lights, open cabinet, hidden pod glint, missing post-it)
    this.renderRoomOverlays(ctx, room);

    // Draw Silvia in HR Office (depth sorted against Marco)
    const drawables = [];
    if (room.silviaPos) {
      drawables.push({
        y: room.silviaPos.y,
        draw: () => this.drawSilvia(ctx, room.silviaPos.x, room.silviaPos.y),
      });
    }
    drawables.push({
      y: this.player.y,
      draw: () => this.drawMarco(ctx),
    });
    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach((d) => d.draw());

    // Steam particles
    for (const p of this.steamParticles) {
      ctx.fillStyle = `rgba(255, 248, 224, ${Math.max(0, p.life / p.maxLife) * 0.7})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Subtle floating dust motes (modern Thimbleweed Park atmosphere)
    for (const d of this.dust) {
      ctx.fillStyle = 'rgba(255, 224, 150, 0.22)';
      ctx.fillRect(Math.round(d.x), Math.round(d.y), d.size, d.size);
    }

    // Subtle hotspot hover outline so interactive objects are readable without spoiling pixel art
    if (this.ui.hoverHotspot && !this.ui.inDialog && !this.ui.busy) {
      const hs = this.ui.hoverHotspot;
      ctx.strokeStyle = 'rgba(255, 225, 130, 0.52)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(Math.round(hs.x) + 0.5, Math.round(hs.y) + 0.5, Math.round(hs.w) - 1, Math.round(hs.h) - 1);
      ctx.setLineDash([]);
    } else if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && !this.ui.inDialog && !this.ui.busy) {
      // On touch devices (no mouse hover), show tiny subtle glints on key interactive hotspots
      const pulse = 0.25 + 0.35 * Math.sin(performance.now() * 0.004);
      ctx.fillStyle = `rgba(255, 232, 138, ${pulse})`;
      for (const hs of room.hotspots) {
        if (hs.visible && !hs.visible(this.state)) continue;
        const cx = Math.round(hs.x + hs.w / 2);
        const cy = Math.round(hs.y + hs.h / 2);
        ctx.fillRect(cx - 1, cy - 1, 3, 3);
      }
    }

    // Stamp / visual pop badge (positioned in upper band so it never collides with speech text)
    if (this.activePop) {
      ctx.save();
      ctx.font = '400 16px "Karma Suture", "Pixelify Sans", "VT323", sans-serif';
      ctx.textAlign = 'center';
      ctx.translate(320, 34);
      ctx.rotate(-0.035);
      ctx.fillStyle = 'rgba(10, 12, 20, 0.92)';
      ctx.fillRect(-104, -14, 208, 25);
      ctx.strokeStyle = this.activePop.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(-104, -14, 208, 25);
      ctx.fillStyle = this.activePop.color;
      ctx.fillText(this.activePop.text, 0, 5);
      ctx.restore();
    }

    // Subtle edge vignette for cinematic mood
    const vig = ctx.createRadialGradient(this.w / 2, this.h / 2, 160, this.w / 2, this.h / 2, 410);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(6, 9, 18, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.w, this.h);

    // Room fade transition
    if (this.ui.fadeAlpha > 0.01) {
      ctx.fillStyle = `rgba(6, 8, 15, ${this.ui.fadeAlpha})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }
  }

  renderRoomOverlays(ctx, room) {
    const t = performance.now() * 0.001;
    const f = this.state.flags;

    if (room.id === 'open_space') {
      // Blinking status light on deploy workstation
      const blink = Math.sin(t * 5) > 0;
      const monColor = f.tokenInserted && f.passwordEntered ? '#38e89e' : '#ff4d5a';
      ctx.fillStyle = blink ? monColor : 'rgba(255,77,90,0.3)';
      ctx.fillRect(room.fx.deployLedX, room.fx.deployLedY, 4, 4);

      // Subtle golden glint if coffee pod is revealed behind ficus and not taken yet
      if (f.ficusPushed && !f.tookPod) {
        const pulse = 0.55 + 0.45 * Math.sin(t * 6);
        const podImg = this.images.get('assets/items/cialda.png?v=3');
        if (podImg) {
          ctx.drawImage(podImg, room.fx.podX - 10, room.fx.podY - 8, 20, 15);
        }
        ctx.fillStyle = `rgba(255, 224, 102, ${pulse})`;
        ctx.fillRect(room.fx.podX - 1, room.fx.podY - 11, 2, 2);
      }

      // Animated perspective locker door swinging open on its left hinge (x=27)
      // Matches exact painted left door trapezoid from open_space.png: (27,17)-(56,23)-(56,219)-(27,233)
      if (this.lockerAnim > 0.01) {
        const bgImg = this.images.get(room.background);
        const p = 1 - Math.pow(1 - this.lockerAnim, 3); // smooth ease-out

        // Exact opening trapezoid coordinates
        const hx = 27;
        const hTop = 17;
        const hBot = 233;
        const rx = 56;
        const rTop = 23;
        const rBot = 219;

        // 1) Deep recessed perspective locker cavity
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(hx, hTop);
        ctx.lineTo(rx, rTop);
        ctx.lineTo(rx, rBot);
        ctx.lineTo(hx, hBot);
        ctx.closePath();
        ctx.fillStyle = '#141c27';
        ctx.fill();
        ctx.clip();

        // Dark depth wall shading (back wall slightly lighter slate, inner right return wall darker)
        const grad = ctx.createLinearGradient(hx, 0, rx, 0);
        grad.addColorStop(0, '#0e141c');
        grad.addColorStop(0.55, '#1e2836');
        grad.addColorStop(0.85, '#151d28');
        grad.addColorStop(1, '#263344');
        ctx.fillStyle = grad;
        ctx.fillRect(hx, hTop, rx - hx, hBot - hTop);

        // Perspective-angled metal shelves inside
        const drawShelf = (t) => {
          const yL = hTop + (hBot - hTop) * t;
          const yR = rTop + (rBot - rTop) * t;
          // shelf underside shadow
          ctx.fillStyle = '#0d121a';
          ctx.beginPath();
          ctx.moveTo(hx, yL + 4);
          ctx.lineTo(rx, yR + 4);
          ctx.lineTo(rx, yR + 10);
          ctx.lineTo(hx, yL + 10);
          ctx.closePath();
          ctx.fill();
          // metallic shelf face
          ctx.fillStyle = '#4c5b6e';
          ctx.beginPath();
          ctx.moveTo(hx, yL);
          ctx.lineTo(rx, yR);
          ctx.lineTo(rx, yR + 4);
          ctx.lineTo(hx, yL + 4);
          ctx.closePath();
          ctx.fill();
          // highlight lip
          ctx.fillStyle = '#708299';
          ctx.beginPath();
          ctx.moveTo(hx, yL);
          ctx.lineTo(rx, yR);
          ctx.lineTo(rx, yR + 1.5);
          ctx.lineTo(hx, yL + 1.5);
          ctx.closePath();
          ctx.fill();
        };

        drawShelf(0.24);
        drawShelf(0.50);
        drawShelf(0.76);

        // Dusty binders & Windows Vista manual on top shelf
        ctx.fillStyle = '#3c7a7e';
        ctx.fillRect(32, 39, 6, 30);
        ctx.fillStyle = '#6c4f73';
        ctx.fillRect(39, 43, 6, 26);
        ctx.fillStyle = '#c89e4c';
        ctx.fillRect(46, 46, 5, 24);
        ctx.fillStyle = '#ebe4ce';
        ctx.fillRect(33, 46, 4, 8);

        // Tiny yellow sticky note taped inside middle-right back wall
        ctx.fillStyle = '#e5c85c';
        ctx.fillRect(33, 86, 8, 8);
        ctx.fillStyle = '#444b5a';
        ctx.fillRect(34, 89, 6, 1);

        // High-detail mug waiting on the middle shelf until picked up!
        if (!f.tookMug) {
          const mugImg = this.images.get('assets/items/tazza.png?v=3');
          if (mugImg) {
            ctx.drawImage(mugImg, 32, 102, 22, 17);
          }
        }

        // Coiled grey ethernet cable on bottom shelf
        ctx.strokeStyle = '#5c728a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(41, 168, 8, 5, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp dark inner frame border
        ctx.strokeStyle = '#0c1016';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hx, hTop);
        ctx.lineTo(rx, rTop);
        ctx.lineTo(rx, rBot);
        ctx.lineTo(hx, hBot);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        // 2) Swing the REAL painted left door out toward the viewer/left around hinge x=27!
        if (bgImg) {
          const doorW = rx - hx; // 29px source width
          // Foreshorten smoothly as it opens: at p=0 width is +29px right of hinge;
          // passes 0 around p=0.45 and swings out to the left (-22px) at p=1!
          const angle = p * Math.PI * 0.82;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          const edgeX = hx + Math.round(doorW * cosA);
          const tiltY = Math.round(sinA * 10);

          const slices = 12;
          for (let s = 0; s < slices; s++) {
            const u0 = s / slices;
            const u1 = (s + 1) / slices;
            const sx = hx + u0 * doorW;
            const sw = Math.max(1, (u1 - u0) * doorW);

            const srcTop = hTop + (rTop - hTop) * u0;
            const srcBot = hBot + (rBot - hBot) * u0;
            const srcH = srcBot - srcTop;

            const dx0 = hx + (edgeX - hx) * u0;
            const dx1 = hx + (edgeX - hx) * u1;
            const dstTop = hTop + (rTop - hTop) * u0 - tiltY * u0;
            const dstBot = hBot + (rBot - hBot) * u0 + tiltY * u0;

            const drawX = Math.min(dx0, dx1);
            const drawW = Math.max(1, Math.abs(dx1 - dx0) + 0.6);

            ctx.drawImage(bgImg, sx, srcTop, sw, srcH, drawX, dstTop, drawW, dstBot - dstTop);
          }

          // Subtle shading & outer rim on the swung door so it reads as solid 3D steel
          ctx.fillStyle = `rgba(10, 14, 22, ${0.28 * sinA})`;
          ctx.beginPath();
          ctx.moveTo(hx, hTop);
          ctx.lineTo(edgeX, rTop - tiltY);
          ctx.lineTo(edgeX, rBot + tiltY);
          ctx.lineTo(hx, hBot);
          ctx.closePath();
          ctx.fill();

          // Dark metallic door edge thickness
          ctx.fillStyle = '#303b48';
          ctx.beginPath();
          ctx.moveTo(edgeX, rTop - tiltY);
          ctx.lineTo(edgeX + (cosA >= 0 ? 2 : -3), rTop - tiltY);
          ctx.lineTo(edgeX + (cosA >= 0 ? 2 : -3), rBot + tiltY);
          ctx.lineTo(edgeX, rBot + tiltY);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Paper sheet sticking out of printer when unjammed / waiting to be picked up
      if (!f.printerJammed && !f.tookForm) {
        ctx.fillStyle = '#f8f4e3';
        ctx.fillRect(room.fx.printerPaperX, room.fx.printerPaperY, 16, 10);
        ctx.fillStyle = '#334155';
        ctx.fillRect(room.fx.printerPaperX + 2, room.fx.printerPaperY + 2, 10, 1);
        ctx.fillRect(room.fx.printerPaperX + 2, room.fx.printerPaperY + 5, 12, 1);
      }
      // Subtle amber LED on coffee machine when pod is inserted
      if (f.podInserted && !f.coffeeBrewed) {
        ctx.fillStyle = Math.sin(t * 7) > 0 ? '#ffd166' : '#8a6200';
        ctx.fillRect(room.fx.coffeeLedX, room.fx.coffeeLedY, 4, 4);
      }
    }

    if (room.id === 'hr_office') {
      // Subtle shimmer on the painted yellow password post-it while not taken; cover with cork once taken
      if (!f.tookPassword) {
        const pulse = 0.28 + 0.32 * Math.sin(t * 4);
        ctx.strokeStyle = `rgba(255, 240, 150, ${pulse})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(room.fx.postitX + 0.5, room.fx.postitY + 0.5, room.fx.postitW - 1, room.fx.postitH - 1);
      } else {
        // Cover the background's painted yellow sticky note cleanly with corkboard tone
        ctx.fillStyle = '#a47952';
        ctx.fillRect(room.fx.postitX, room.fx.postitY, room.fx.postitW, room.fx.postitH);
        ctx.fillStyle = '#906742';
        ctx.fillRect(room.fx.postitX + 2, room.fx.postitY + 2, 3, 2);
        ctx.fillRect(room.fx.postitX + 12, room.fx.postitY + 14, 4, 2);
        ctx.fillRect(room.fx.postitX + 6, room.fx.postitY + 18, 3, 2);
      }
    }
  }

  drawMarco(ctx) {
    const scale = this.getPlayerScale();
    const img = this.images.get(this.getMarcoSpriteKey()) || this.images.get('assets/sprites/marco/idle_right.png');
    const footX = Math.round(this.player.x);
    const footY = Math.round(this.player.y);

    // Contact shadow
    ctx.fillStyle = 'rgba(5, 8, 16, 0.44)';
    ctx.beginPath();
    ctx.ellipse(footX, footY - 1, Math.round(20 * scale), Math.round(5 * scale), 0, 0, Math.PI * 2);
    ctx.fill();

    if (!img) return;
    const dw = Math.round(img.width * scale);
    const dh = Math.round(img.height * scale);

    ctx.save();
    if (this.player.face === 'left') {
      ctx.translate(footX, footY);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -Math.round(dw / 2), -dh + 2, dw, dh);
    } else {
      ctx.drawImage(img, footX - Math.round(dw / 2), footY - dh + 2, dw, dh);
    }
    ctx.restore();
  }

  drawSilvia(ctx, x, y) {
    const img = this.images.get(this.getSilviaSpriteKey()) || this.images.get('assets/sprites/silvia/idle_1.png');
    const footX = Math.round(x);
    const footY = Math.round(y);

    ctx.fillStyle = 'rgba(5, 8, 16, 0.40)';
    ctx.beginPath();
    ctx.ellipse(footX, footY - 1, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!img) return;
    ctx.drawImage(img, footX - Math.round(img.width / 2), footY - img.height + 2, img.width, img.height);
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
