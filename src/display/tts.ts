import { HandoffItem, Priority } from '../types';
import { getAudioHelper } from './audio-helper';

export type TTSMode = 'web' | 'node';

export class TTSController {
  private mode: TTSMode = 'node';
  private enabled: boolean = true;
  private volume: number = 1.0;
  private rate: number = 1.0;
  private speaking: boolean = false;

  constructor(mode: TTSMode = 'node') {
    this.mode = mode;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setVolume(level: number): void {
    this.volume = Math.max(0, Math.min(2, level));
    const audioHelper = getAudioHelper();
    audioHelper.setVolume(level);
  }

  setRate(rate: number): void {
    this.rate = Math.max(0.5, Math.min(2.0, rate));
    const audioHelper = getAudioHelper();
    audioHelper.setRate(rate);
  }

  isSpeaking(): boolean {
    return this.speaking;
  }

  /**
   * Speak text - web mode sends to browser, node mode uses system TTS
   */
  speak(text: string): void {
    if (!this.enabled) {
      console.log(`[TTS] 静音模式，跳过: ${text}`);
      return;
    }

    console.log(`[TTS] 播报: ${text}`);

    if (this.mode === 'web') {
      // In web mode, we would use postMessage to communicate with the browser
      // This code runs in Node.js context, so we just log
      console.log(`[TTS:WEB] 发送消息: ${text}`);
    } else {
      // Node mode - use system TTS
      this.speaking = true;
      const audioHelper = getAudioHelper();
      audioHelper.speak(text).finally(() => {
        this.speaking = false;
      });
    }
  }

  /**
   * Speak high priority handoff items
   */
  speakItems(items: HandoffItem[]): void {
    const highPriority = items
      .filter(item => item.priority === Priority.HIGH)
      .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

    if (highPriority.length === 0) {
      console.log('[TTS] 没有高优先级项目需要播报');
      return;
    }

    console.log(`[TTS] 开始播报 ${highPriority.length} 个高优先级项目`);

    for (const item of highPriority) {
      const text = `注意：患者 ${item.patientName}，床号 ${item.bedNumber}，${item.content}`;
      this.speak(text);
    }
  }

  stop(): void {
    this.speaking = false;
    console.log('[TTS] 停止播报');
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    console.log(`[TTS] 切换为 ${this.enabled ? '开启' : '静音'} 模式`);
    return this.enabled;
  }
}

// Singleton for node mode
let ttsInstance: TTSController | null = null;

export function getTTSController(mode: TTSMode = 'node'): TTSController {
  if (!ttsInstance) {
    ttsInstance = new TTSController(mode);
  }
  return ttsInstance;
}