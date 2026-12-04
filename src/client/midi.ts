import { atlasSynth } from './audio';
import { isOfflineRuntime } from './navUrl';

export type MidiNoteListener = (activeNotes: ReadonlySet<number>) => void;

export interface MidiBridge {
  inject: (status: number, note: number, velocity: number) => void;
  clear: () => void;
  getActiveNotes: () => number[];
}

declare global {
  interface Window {
    __harmonyAtlasMidi?: MidiBridge;
  }
}

class MidiController {
  private initialized = false;
  private statusText = 'Web MIDI ready';
  private activeNotes = new Set<number>();
  private listeners = new Set<MidiNoteListener>();
  private statusListeners = new Set<(msg: string) => void>();
  private soundEnabled = true;

  public setSoundEnabled(on: boolean): void {
    this.soundEnabled = on;
  }

  public onNotesChange(fn: MidiNoteListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public onStatusChange(fn: (msg: string) => void): () => void {
    this.statusListeners.add(fn);
    fn(this.statusText);
    return () => this.statusListeners.delete(fn);
  }

  private emitNotes(): void {
    for (const fn of this.listeners) {
      fn(this.activeNotes);
    }
  }

  private setStatus(msg: string): void {
    this.statusText = msg;
    for (const fn of this.statusListeners) {
      fn(msg);
    }
  }

  public processMidiMessage = (data: Uint8Array | readonly number[]): void => {
    if (data.length < 2) return;
    const status = data[0]! & 0xf0;
    const note = data[1]!;
    const vel = data[2] ?? 0;

    if (status === 0x90 && vel > 0) {
      this.activeNotes.add(note);
      if (this.soundEnabled) {
        void atlasSynth.noteOn(note, Math.max(0.2, vel / 127));
      }
      this.emitNotes();
    } else if (status === 0x80 || (status === 0x90 && vel === 0)) {
      this.activeNotes.delete(note);
      atlasSynth.noteOff(note);
      this.emitNotes();
    }
  };

  public clearAll(): void {
    this.activeNotes.clear();
    atlasSynth.allNotesOff();
    this.emitNotes();
  }

  public toggleSimulatedNote(note: number): boolean {
    if (this.activeNotes.has(note)) {
      this.processMidiMessage([0x80, note, 0]);
      return false;
    }
    this.processMidiMessage([0x90, note, 100]);
    return true;
  }

  public async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    window.__harmonyAtlasMidi = {
      inject: (status: number, note: number, velocity: number) => {
        this.processMidiMessage([status, note, velocity]);
      },
      clear: () => this.clearAll(),
      getActiveNotes: () => [...this.activeNotes],
    };

    window.addEventListener('harmony-atlas:midi', (ev) => {
      const detail = (ev as CustomEvent<{ data?: number[] }>).detail;
      if (detail?.data) this.processMidiMessage(detail.data);
    });

    if (typeof navigator === 'undefined' || !('requestMIDIAccess' in navigator)) {
      this.setStatus(
        isOfflineRuntime()
          ? 'Web MIDI requires HTTPS or a local server — click keys or use QWERTY here, or open the live site / Launch.cmd 7 for USB MIDI'
          : 'Click keys or QWERTY (Web MIDI unavailable)'
      );
      return;
    }

    try {
      const access = await navigator.requestMIDIAccess();
      const bindInputs = () => {
        const count = access.inputs.size;
        access.inputs.forEach((input) => {
          input.onmidimessage = (e) => {
            if (e.data) this.processMidiMessage(e.data);
          };
        });
        this.setStatus(
          count > 0
            ? `MIDI connected (${count} device${count === 1 ? '' : 's'})`
            : 'MIDI ready — plug in a controller or click keys'
        );
      };
      bindInputs();
      access.onstatechange = bindInputs;
    } catch {
      this.setStatus(
        isOfflineRuntime()
          ? 'Web MIDI is blocked on file:// — click keys or use QWERTY here, or open the live site / Launch.cmd 7 for USB MIDI'
          : 'Click keys or QWERTY (MIDI permission denied)'
      );
    }
  }
}

export const atlasMidi = new MidiController();
