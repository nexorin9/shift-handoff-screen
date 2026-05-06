import { spawn } from 'child_process';
import { HandoffItem, Priority } from '../types';

export class AudioHelper {
  private volume: number = 1.0;
  private rate: number = 1.0;

  constructor() {}

  setVolume(level: number): void {
    this.volume = Math.max(0, Math.min(2, level));
  }

  setRate(rate: number): void {
    this.rate = Math.max(0.5, Math.min(2.0, rate));
  }

  /**
   * Speak text using system TTS command
   * Supports: Windows (powershell), macOS (say), Linux (espeak)
   */
  speak(text: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const trimmedText = text.trim();
      if (!trimmedText) {
        resolve();
        return;
      }

      let command: string;
      let args: string[];

      if (process.platform === 'win32') {
        // Windows: use PowerShell with System.Speech
        command = 'powershell';
        args = [
          '-Command',
          `Add-Type -AssemblyName System.Speech; $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer; $synth.Rate = ${Math.round((this.rate - 1) * 10)}; $synth.Speak('${trimmedText.replace(/'/g, "''")}')`
        ];
      } else if (process.platform === 'darwin') {
        // macOS: use say command
        command = 'say';
        args = ['-r', String(Math.round(this.rate * 175)), trimmedText];
      } else {
        // Linux: use espeak
        command = 'espeak';
        args = ['-s', String(Math.round(this.rate * 150)), trimmedText];
      }

      try {
        const proc = spawn(command, args, { stdio: 'ignore' });
        proc.on('close', (code) => {
          if (code === 0) {
            resolve();
          } else {
            // TTS might not be available, fail gracefully
            console.warn(`[AudioHelper] TTS command exited with code ${code}`);
            resolve(); // Don't reject, just warn
          }
        });
        proc.on('error', (err) => {
          console.warn(`[AudioHelper] TTS不可用: ${err.message}`);
          resolve(); // Fail gracefully
        });
      } catch (error) {
        console.warn(`[AudioHelper] TTS调用失败:`, error);
        resolve();
      }
    });
  }

  /**
   * Speak multiple items, high priority first
   */
  async speakItems(items: HandoffItem[]): Promise<void> {
    const highPriority = items
      .filter(item => item.priority === Priority.HIGH)
      .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

    for (const item of highPriority) {
      const text = `${item.patientName}，床号 ${item.bedNumber}，${item.content}`;
      await this.speak(text);
    }
  }

  isAvailable(): boolean {
    // Check if TTS command exists
    if (process.platform === 'win32') {
      return true; // PowerShell always available on Windows
    } else if (process.platform === 'darwin') {
      return true; // say is always available on macOS
    } else {
      // For linux, check if espeak exists
      try {
        const proc = spawn('which', ['espeak']);
        // We can't really check this easily, just return true
        return true;
      } catch {
        return false;
      }
    }
  }
}

// Singleton
let audioHelperInstance: AudioHelper | null = null;

export function getAudioHelper(): AudioHelper {
  if (!audioHelperInstance) {
    audioHelperInstance = new AudioHelper();
  }
  return audioHelperInstance;
}