/**
 * Hardware Printer Service
 * Connects directly to Thermal Receipt Printers via WebUSB, WebSerial, or WebBluetooth
 * Bypasses the OS print dialog for ultra-fast (sub-200ms) silent receipts.
 */

import { EscPosOptions, buildEscPosReceipt } from '../lib/escpos';

export type PrinterConnectionType = 'usb' | 'serial' | 'bluetooth' | 'browser';

export interface PrinterDeviceStatus {
  connected: boolean;
  type: PrinterConnectionType;
  deviceName?: string;
  vendorId?: number;
  productId?: number;
}

class ThermalPrinterService {
  private usbDevice: any = null;
  private serialPort: any = null;
  private bluetoothServer: any = null;
  private bluetoothCharacteristic: any = null;
  private status: PrinterDeviceStatus = {
    connected: false,
    type: 'browser',
    deviceName: 'Standard Browser Print',
  };

  constructor() {
    this.restoreSavedPrinter();
  }

  /**
   * Check if WebUSB is supported by this browser (Chrome / Edge / Opera)
   */
  public isWebUsbSupported(): boolean {
    return typeof navigator !== 'undefined' && 'usb' in navigator;
  }

  /**
   * Check if WebSerial is supported
   */
  public isWebSerialSupported(): boolean {
    return typeof navigator !== 'undefined' && 'serial' in (navigator as any);
  }

  /**
   * Check if WebBluetooth is supported (Chrome Android / Windows / Mac)
   */
  public isWebBluetoothSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  /**
   * Get current hardware printer connection state
   */
  public getStatus(): PrinterDeviceStatus {
    return { ...this.status };
  }

  /**
   * Pair a WebUSB Thermal Printer (Prompts user to select from connected USB devices)
   */
  public async requestUsbPrinter(): Promise<{ success: boolean; message: string; deviceName?: string }> {
    if (!this.isWebUsbSupported()) {
      return { success: false, message: 'WebUSB is not supported in this browser. Use Chrome or Edge on Windows/Mac/Android.' };
    }

    try {
      // Standard USB thermal printer vendor classes: Printer Class 0x07 or Vendor Specific 0xFF
      const device = await (navigator as any).usb.requestDevice({
        filters: [
          { classCode: 0x07 }, // USB Printer Class
          { classCode: 0xff }, // Vendor-specific printer adapters
        ],
      });

      if (!device) {
        return { success: false, message: 'No USB printer selected' };
      }

      await device.open();
      if (device.configuration === null) {
        await device.selectConfiguration(1);
      }
      await device.claimInterface(0);

      this.usbDevice = device;
      const deviceName = device.productName || `USB Printer (0x${device.vendorId.toString(16)})`;
      this.status = {
        connected: true,
        type: 'usb',
        deviceName,
        vendorId: device.vendorId,
        productId: device.productId,
      };

      // Save device info in localStorage
      localStorage.setItem('dukaanhq_printer_type', 'usb');
      localStorage.setItem('dukaanhq_printer_name', deviceName);

      return { success: true, message: `Connected to ${deviceName}`, deviceName };
    } catch (err: any) {
      console.warn('WebUSB printer pairing failed:', err);
      return { success: false, message: err.message || 'Could not connect to USB printer' };
    }
  }

  /**
   * Pair a WebSerial POS Printer (Common for Virtual COM / USB-to-Serial POS cables)
   */
  public async requestSerialPrinter(baudRate: number = 9600): Promise<{ success: boolean; message: string; deviceName?: string }> {
    if (!this.isWebSerialSupported()) {
      return { success: false, message: 'WebSerial is not supported in this browser.' };
    }

    try {
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate });
      this.serialPort = port;

      const deviceName = `Serial Thermal Printer (${baudRate} baud)`;
      this.status = {
        connected: true,
        type: 'serial',
        deviceName,
      };

      localStorage.setItem('dukaanhq_printer_type', 'serial');
      localStorage.setItem('dukaanhq_printer_name', deviceName);

      return { success: true, message: `Connected to ${deviceName}`, deviceName };
    } catch (err: any) {
      console.warn('WebSerial printer pairing failed:', err);
      return { success: false, message: err.message || 'Could not connect to Serial port' };
    }
  }

  /**
   * Pair a WebBluetooth Portable POS Thermal Printer (Common for mobile Android 58mm/80mm belt printers)
   */
  public async requestBluetoothPrinter(): Promise<{ success: boolean; message: string; deviceName?: string }> {
    if (!this.isWebBluetoothSupported()) {
      return { success: false, message: 'WebBluetooth is not supported in this browser. Use Chrome on Android, Windows or Mac.' };
    }

    try {
      // Standard Bluetooth Serial Port Profile (SPP) / Printer GATT service UUIDs
      const device = await (navigator as any).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb', // Standard POS Printer Service
          'e7810a71-73ae-499d-8c15-faa9aef0c3f2', // Common Chinese mini-printer service
          '49535343-fe7d-4ae5-8fa9-9fafd205e455', // ISSC Transparent Service
          '0000ff00-0000-1000-8000-00805f9b34fb',
        ],
      });

      if (!device) {
        return { success: false, message: 'No Bluetooth printer chosen.' };
      }

      const server = await device.gatt.connect();
      this.bluetoothServer = server;

      // Locate writable characteristic
      const services = await server.getPrimaryServices();
      let writeChar: any = null;

      for (const service of services) {
        const characteristics = await service.getCharacteristics();
        for (const char of characteristics) {
          if (char.properties.write || char.properties.writeWithoutResponse) {
            writeChar = char;
            break;
          }
        }
        if (writeChar) break;
      }

      if (!writeChar) {
        return { success: false, message: 'Bluetooth printer found, but no writable print service characteristic.' };
      }

      this.bluetoothCharacteristic = writeChar;
      const deviceName = device.name || 'Bluetooth Thermal Printer';
      this.status = {
        connected: true,
        type: 'bluetooth',
        deviceName,
      };

      localStorage.setItem('dukaanhq_printer_type', 'bluetooth');
      localStorage.setItem('dukaanhq_printer_name', deviceName);

      return { success: true, message: `Connected to ${deviceName}`, deviceName };
    } catch (err: any) {
      console.warn('Bluetooth printer pairing failed:', err);
      return { success: false, message: err.message || 'Could not connect to Bluetooth printer' };
    }
  }

  /**
   * Disconnect current hardware printer and revert to browser print
   */
  public async disconnect(): Promise<void> {
    try {
      if (this.usbDevice && this.usbDevice.opened) {
        await this.usbDevice.close();
      }
      if (this.serialPort && this.serialPort.readable) {
        await this.serialPort.close();
      }
      if (this.bluetoothServer && this.bluetoothServer.connected) {
        this.bluetoothServer.disconnect();
      }
    } catch (err) {
      console.warn('Error closing printer connection:', err);
    } finally {
      this.usbDevice = null;
      this.serialPort = null;
      this.bluetoothServer = null;
      this.bluetoothCharacteristic = null;
      this.status = {
        connected: false,
        type: 'browser',
        deviceName: 'Standard Browser Print',
      };
      localStorage.removeItem('dukaanhq_printer_type');
      localStorage.removeItem('dukaanhq_printer_name');
    }
  }

  /**
   * Attempt to re-establish connection to a previously paired USB device without prompting
   */
  private async restoreSavedPrinter(): Promise<void> {
    const savedType = localStorage.getItem('dukaanhq_printer_type');
    if (savedType === 'usb' && this.isWebUsbSupported()) {
      try {
        const devices = await (navigator as any).usb.getDevices();
        if (devices && devices.length > 0) {
          const device = devices[0];
          await device.open();
          if (device.configuration === null) {
            await device.selectConfiguration(1);
          }
          await device.claimInterface(0);
          this.usbDevice = device;
          this.status = {
            connected: true,
            type: 'usb',
            deviceName: device.productName || 'Paired USB Thermal Printer',
            vendorId: device.vendorId,
            productId: device.productId,
          };
        }
      } catch (err) {
        console.warn('Could not auto-reconnect USB printer:', err);
      }
    }
  }

  /**
   * Silent raw ESC/POS print to paired USB / Serial printer
   * If no hardware is paired, returns fallback: true so UI can call window.print()
   */
  public async printSale(
    sale: any,
    options: EscPosOptions
  ): Promise<{ success: boolean; silent: boolean; message: string }> {
    // 1. Check WebUSB
    if (this.usbDevice && this.usbDevice.opened) {
      try {
        const rawBytes = buildEscPosReceipt(sale, options);

        // Find bulk OUT endpoint (usually endpoint 1 or 2)
        const iface = this.usbDevice.configuration?.interfaces[0];
        const alt = iface?.alternates[0];
        const outEndpoint = alt?.endpoints.find((ep: any) => ep.direction === 'out');
        const endpointNumber = outEndpoint ? outEndpoint.endpointNumber : 1;

        await this.usbDevice.transferOut(endpointNumber, rawBytes);
        return { success: true, silent: true, message: 'Printed instantly via USB Thermal Printer' };
      } catch (err: any) {
        console.error('USB print failed, falling back:', err);
      }
    }

    // 2. Check WebSerial
    if (this.serialPort && this.serialPort.writable) {
      try {
        const rawBytes = buildEscPosReceipt(sale, options);
        const writer = this.serialPort.writable.getWriter();
        await writer.write(rawBytes);
        writer.releaseLock();
        return { success: true, silent: true, message: 'Printed instantly via Serial Thermal Printer' };
      } catch (err: any) {
        console.error('Serial print failed, falling back:', err);
      }
    }

    // 3. Check WebBluetooth
    if (this.bluetoothCharacteristic) {
      try {
        const rawBytes = buildEscPosReceipt(sale, options);
        // Bluetooth BLE MTU typically limits writes to chunks of 100-512 bytes
        const CHUNK_SIZE = 128;
        for (let i = 0; i < rawBytes.length; i += CHUNK_SIZE) {
          const chunk = rawBytes.slice(i, i + CHUNK_SIZE);
          await this.bluetoothCharacteristic.writeValue(chunk);
        }
        return { success: true, silent: true, message: 'Printed instantly via Bluetooth Thermal Printer' };
      } catch (err: any) {
        console.error('Bluetooth print failed, falling back:', err);
      }
    }

    // 4. Fallback: Browser Print
    return {
      success: true,
      silent: false,
      message: 'No silent USB printer connected. Launching browser print preview...',
    };
  }
}

export const printerService = new ThermalPrinterService();
