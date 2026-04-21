import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { X } from "lucide-react";

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string, name: string) => void;
}

const QrScannerModal = ({ open, onClose, onScanSuccess }: QrScannerModalProps) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [step, setStep] = useState<"name" | "scan">("name");
  const containerId = "qr-reader-modal";

  useEffect(() => {
    if (!open || step !== "scan") return;

    const timeout = setTimeout(() => {
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;

      scanner
        .start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            scanner.stop().then(() => {
              onScanSuccess(decodedText, name);
            });
          },
          () => {}
        )
        .catch(() => {
          setError("Camera access denied. Please allow camera permission.");
        });
    }, 300);

    return () => {
      clearTimeout(timeout);
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [open, step, onScanSuccess, name]);

  useEffect(() => {
    if (!open) {
      setStep("name");
      setName("");
      setError("");
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-border animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-semibold text-foreground text-sm">
            {step === "name" ? "👤 Enter Your Name" : "📷 Scan QR Code"}
          </h3>
          <button
            onClick={() => {
              if (scannerRef.current?.isScanning) {
                scannerRef.current.stop().catch(() => {});
              }
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <div className="p-4">
          {step === "name" ? (
            <div className="space-y-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                autoFocus
              />
              <button
                onClick={() => {
                  if (!name.trim()) return;
                  setStep("scan");
                }}
                disabled={!name.trim()}
                className="w-full bg-primary text-primary-foreground rounded-xl py-3 font-semibold text-sm disabled:opacity-40 transition-all"
              >
                Continue to Scan →
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-muted-foreground text-center mb-2">Scanning as <span className="font-semibold text-foreground">{name}</span></p>
              <div id={containerId} className="w-full rounded-xl overflow-hidden" />
              {error && (
                <p className="text-destructive text-xs text-center mt-3">{error}</p>
              )}
              <p className="text-muted-foreground text-xs text-center mt-3">
                Point camera at the dairy QR code
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default QrScannerModal;
