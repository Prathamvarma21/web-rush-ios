import Phaser from 'phaser';
import { loadSave } from '../../storage/saveData';

export type SfxId =
  | 'jump'
  | 'shoot'
  | 'attach'
  | 'release'
  | 'wind'
  | 'land'
  | 'coin'
  | 'hurt'
  | 'win'
  | 'gameover'
  | 'click';

class AudioManagerImpl {
  private soundMgr: Phaser.Sound.BaseSoundManager | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private bgmPausedByLifecycle = false;
  private unlocked = false;
  private interruptionBound = false;

  attach(scene: Phaser.Scene): void {
    this.soundMgr = scene.sound;
    this.unlockContextIfNeeded();
    if (!this.unlocked && scene.sound instanceof Phaser.Sound.WebAudioSoundManager) {
      scene.input.on('pointerdown', () => {
        this.unlocked = true;
        this.unlockContextIfNeeded();
        this.syncBgm();
      });
    }
    if (!this.interruptionBound && typeof window !== 'undefined') {
      this.interruptionBound = true;
      window.addEventListener('pageshow', () => this.resumeFromBackground());
      window.addEventListener('focus', () => this.resumeFromBackground());
    }
    this.syncBgm();
  }

  private unlockContextIfNeeded(): void {
    if (!this.soundMgr) return;
    if (this.soundMgr instanceof Phaser.Sound.WebAudioSoundManager) {
      const ctx = this.soundMgr.context;
      const state = ctx.state as string;
      // Handle both iOS Safari/WKWebView 'suspended' and audio-call 'interrupted' states
      if (state === 'suspended' || state === 'interrupted') {
        void ctx.resume().catch(() => {});
      }
    }
  }

  playSfx(id: SfxId, volume = 0.55): void {
    if (!this.soundMgr || !loadSave().settings.sfx) return;
    this.unlockContextIfNeeded();
    const key = `sfx_${id}`;
    if (!this.soundMgr.game.cache.audio.exists(key)) return;
    try {
      this.soundMgr.play(key, { volume });
    } catch {
      // Ignore audio errors prior to user gesture unlock
    }
  }

  syncBgm(): void {
    if (!this.soundMgr) return;
    const musicOn = loadSave().settings.music;
    if (!musicOn) {
      if (this.bgm && this.bgm.isPlaying) this.bgm.stop();
      return;
    }
    if (!this.soundMgr.game.cache.audio.exists('bgm_city')) return;
    if (!this.bgm) {
      this.bgm = this.soundMgr.add('bgm_city', { loop: true, volume: 0.28 });
    }
    if (!this.bgm.isPlaying && !this.bgmPausedByLifecycle) {
      try {
        this.unlockContextIfNeeded();
        this.bgm.play();
      } catch {
        // Will play once gesture unlocks audio context
      }
    }
  }

  pauseForBackground(): void {
    this.bgmPausedByLifecycle = true;
    if (this.bgm && this.bgm.isPlaying) {
      this.bgm.pause();
    }
  }

  resumeFromBackground(): void {
    this.bgmPausedByLifecycle = false;
    this.unlockContextIfNeeded();
    if (loadSave().settings.music && this.bgm && this.bgm.isPaused) {
      this.bgm.resume();
    } else {
      this.syncBgm();
    }
  }
}

export const AudioManager = new AudioManagerImpl();
