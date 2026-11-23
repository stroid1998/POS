/**
 * Electronic Weighing Scale Hardware Driver (WebSerial RS-232 / USB)
 * Compatible with standard industrial and retail electronic balances:
 * (Essae, Phoenix, Citizen, Sansui, CAS, Avery Berkel, Wenser, Contech)
 */

export interface WeighingScaleReading {
  weightKg: number;
  weightGm: number;
  isStable: boolean;
  unit: 'KG' | 'GM';
  rawString: string;
}

export type ScaleConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR';

export class WeighingScaleService {
  private port: any = null;
  private reader: any = null;
  private status: ScaleConnectionStatus = 'DISCONNECTED';
  private latestReading: WeighingScaleReading = {
    weightKg: 0,
    weightGm: 0,
    isStable: false,
    unit: 'KG',
    rawString: '',
  };
  private listeners: Array<(reading: WeighingScaleReading) => void> = [];

  public isWebSerialSupported(): boolean {
    return typeof navigator !== 'undefined' && 'serial' in (navigator as any);
  }

  public getStatus(): ScaleConnectionStatus {
    return this.status;
  }

  public getLatestReading(): WeighingScaleReading {
    return { ...this.latestReading };
  }

  public subscribe(cb: (reading: WeighingScaleReading) => void): () => void {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((fn) => fn !== cb);
    };
  }

  /**
   * Parse continuous ASCII stream output from weighing scale
   * Common formats:
   * 1. "ST,GS,+001.250kg\r\n" (Essae / CAS / Standard)
   * 2. "  1.250 KG  \r\n"     (Simple ASCII)
   * 3. "WN:002.500kg\r\n"     (Phoenix)
   */
  public parseScaleOutput(raw: string): WeighingScaleReading | null {
    if (!raw || !raw.trim()) return null;
    const clean = raw.trim();

    // Check stability indicators
    const isStable = clean.includes('ST') || !clean.includes('US');

    // Extract numbers and decimals
    const match = clean.match(/[-+]?\s*([0-9]+\.?[0-9]*)/);
    if (!match) return null;

    const val = parseFloat(match[1]);
    if (isNaN(val)) return null;

    const isGram = clean.toLowerCase().includes('gm') || clean.toLowerCase().includes('g ');
    const weightKg = isGram ? val / 1000 : val;
    const weightGm = isGram ? val : val * 1000;

    return {
      weightKg: Math.round(weightKg * 1000) / 1000,
      weightGm: Math.round(weightGm),
      isStable,
      unit: isGram ? 'GM' : 'KG',
      rawString: clean,
    };
  }

  /**
   * Connect to scale via WebSerial dialog
   */
  public async connect(baudRate: number = 9600): Promise<{ success: boolean; message: string }> {
    if (!this.isWebSerialSupported()) {
      return { success: false, message: 'WebSerial API is not supported in this browser.' };
    }

    try {
      this.status = 'CONNECTING';
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate });
      this.port = port;
      this.status = 'CONNECTED';

      // Start background read loop
      this.startReadingLoop();
      return { success: true, message: `Connected to Electronic Scale (${baudRate} baud)` };
    } catch (err: any) {
      this.status = 'ERROR';
      return { success: false, message: err.message || 'Could not connect to Weighing Scale' };
    }
  }

  /**
   * Continuous stream reader
   */
  private async startReadingLoop(): Promise<void> {
    if (!this.port || !this.port.readable) return;

    try {
      const textDecoder = new (window as any).TextDecoderStream();
      this.port.readable.pipeTo(textDecoder.writable);
      this.reader = textDecoder.readable.getReader();

      let buffer = '';
      while (true) {
        const { value, done } = await this.reader.read();
        if (done) break;
        if (value) {
          buffer += value;
          const lines = buffer.split(/[\r\n]+/);
          buffer = lines.pop() || '';

          for (const line of lines) {
            const parsed = this.parseScaleOutput(line);
            if (parsed) {
              this.latestReading = parsed;
              this.listeners.forEach((fn) => fn(parsed));
            }
          }
        }
      }
    } catch (err) {
      console.warn('Weighing scale reading terminated:', err);
    } finally {
      this.status = 'DISCONNECTED';
    }
  }

  /**
   * Disconnect port
   */
  public async disconnect(): Promise<void> {
    try {
      if (this.reader) {
        await this.reader.cancel();
      }
      if (this.port && this.port.readable) {
        await this.port.close();
      }
    } catch (_) {
    } finally {
      this.port = null;
      this.reader = null;
      this.status = 'DISCONNECTED';
    }
  }
}

export const weighingScaleService = new WeighingScaleService();
