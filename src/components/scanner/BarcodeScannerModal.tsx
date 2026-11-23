import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { findProductByBarcode, searchLocalProducts } from '../../lib/db';
import { useCartStore } from '../../store/useCartStore';
import { playBeep, triggerHaptic } from '../../lib/sound';
import { Product } from '../../types/database';
import { formatINR } from '../../lib/utils';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({ isOpen, onClose }) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastScannedProduct, setLastScannedProduct] = useState<Product | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [hasUserConsented, setHasUserConsented] = useState<boolean>(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScanTimeRef = useRef<number>(0);
  const lastScannedCodeRef = useRef<string>('');

  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    if (!isOpen) {
      cleanupScanner();
      setHasUserConsented(false);
      return;
    }

    if (!hasUserConsented) {
      return;
    }

    let isMounted = true;
    const scannerId = 'camera-barcode-reader';

    const startScanner = async () => {
      try {
        setErrorMessage(null);
        setLastScannedProduct(null);

        // Small delay to ensure DOM element exists
        await new Promise((resolve) => setTimeout(resolve, 200));
        if (!isMounted) return;

        const html5QrCode = new Html5Qrcode(scannerId);
        scannerRef.current = html5QrCode;

        const config = {
          fps: 15,
          qrbox: { width: 280, height: 160 },
          aspectRatio: 1.0,
        };

        await html5QrCode.start(
          { facingMode: 'environment' },
          config,
          async (decodedText) => {
            const now = Date.now();
            // Debounce same barcode within 1.8 seconds
            if (
              decodedText === lastScannedCodeRef.current &&
              now - lastScanTimeRef.current < 1800
            ) {
              return;
            }

            lastScanTimeRef.current = now;
            lastScannedCodeRef.current = decodedText;

            // Resolve from Dexie
            let product = await findProductByBarcode(decodedText);
            if (!product) {
              const matches = await searchLocalProducts(decodedText);
              if (matches.length > 0) product = matches[0];
            }

            if (product) {
              playBeep(1800, 80);
              triggerHaptic(70);
              addItem(product);
              setLastScannedProduct(product);
            } else {
              playBeep(400, 150);
              setErrorMessage(`Barcode "${decodedText}" not found in catalog.`);
            }
          },
          () => {
            // Frame scan failure is normal during scanning
          }
        );

        if (isMounted) setIsScanning(true);
      } catch (err: any) {
        console.error('Camera initialization failed:', err);
        if (isMounted) {
          setErrorMessage(
            err?.message || 'Camera permission denied or camera not available on this device.'
          );
          setIsScanning(false);
        }
      }
    };

    startScanner();

    return () => {
      isMounted = false;
      cleanupScanner();
    };
  }, [isOpen]);

  const cleanupScanner = () => {
    if (scannerRef.current) {
      if (scannerRef.current.isScanning) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch((err) => console.warn('Error stopping scanner:', err));
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Camera Barcode Scanner</h3>
              <p className="text-[11px] text-slate-400">Point phone camera at pesticide bottle barcode</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder Camera Area */}
        <div className="relative bg-black flex-1 min-h-[300px] flex items-center justify-center overflow-hidden">
          {!hasUserConsented ? (
            <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <Camera className="w-7 h-7 stroke-[2]" />
              </div>
              <div className="space-y-1 max-w-xs">
                <h4 className="text-sm font-bold text-white">Enable Camera Access</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Kanwar POS uses your camera locally in the browser to scan SKU barcodes and add items to your cart. No images are stored or uploaded.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHasUserConsented(true)}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-900/30 transition-all cursor-pointer flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>Start Camera Scanner</span>
              </button>
            </div>
          ) : (
            <>
              <div id="camera-barcode-reader" className="w-full h-full" />

              {/* Scanner Overlay Guide */}
              {isScanning && (
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                  <div className="w-[280px] h-[160px] border-2 border-emerald-500 rounded-xl relative shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white -mt-0.5 -ml-0.5" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white -mt-0.5 -mr-0.5" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white -mb-0.5 -ml-0.5" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white -mb-0.5 -mr-0.5" />
                    <div className="w-full h-0.5 bg-emerald-400/80 animate-pulse absolute top-1/2" />
                  </div>
                  <p className="mt-4 text-xs text-white/80 bg-slate-900/80 px-3 py-1 rounded-full font-medium">
                    Align barcode inside frame
                  </p>
                </div>
              )}
            </>
          )}

          {/* Error Message Alert */}
          {errorMessage && (
            <div className="absolute inset-4 flex flex-col items-center justify-center bg-slate-900/95 p-6 rounded-xl text-center space-y-3">
              <AlertTriangle className="w-10 h-10 text-amber-400" />
              <h4 className="text-sm font-bold text-white">Camera Access Blocked or Unavailable</h4>
              <p className="text-xs text-slate-300 max-w-xs">{errorMessage}</p>
              <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    cleanupScanner();
                    setErrorMessage(null);
                    setHasUserConsented(true);
                  }}
                  className="w-full sm:w-auto px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-700 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cleanupScanner();
                    onClose();
                  }}
                  className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <span>Type Barcode / Name Instead →</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Scanned Confirmation Banner */}
        {lastScannedProduct && (
          <div className="bg-emerald-950 border-t border-emerald-800/60 p-3 flex items-center justify-between text-xs animate-in slide-in-from-bottom-2">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-white">{lastScannedProduct.name}</p>
                <p className="text-emerald-300 text-[10px]">
                  Added to Cart • {formatINR(lastScannedProduct.retail_price)}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono bg-emerald-800 text-emerald-100 px-2 py-0.5 rounded font-semibold">
              Batch: {lastScannedProduct.batch_no}
            </span>
          </div>
        )}

        {/* Modal Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <span className="text-[11px]">Continuous scanning active</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
          >
            Done Scanning
          </button>
        </div>
      </div>
    </div>
  );
};
