import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ScanLine, Camera } from "lucide-react";
import MilkCalendar from "@/components/MilkCalendar";
import QrScannerModal from "@/components/QrScannerModal";

const VALID_QR_PATTERNS = [
  "paytm.s1jiws7@pty",
  "paytm.s1dsieq@pty",
];

const isValidQr = (text: string): boolean => {
  const lower = text.toLowerCase();
  return VALID_QR_PATTERNS.some((pattern) => lower.includes(pattern));
};

const Index = () => {
  const [scannerOpen, setScannerOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleScan = useCallback(async (decodedText: string, name: string) => {
    if (processing) return;
    setProcessing(true);

    if (!isValidQr(decodedText)) {
      toast.error("Invalid QR Code! Use the correct dairy QR.");
      setScannerOpen(false);
      setProcessing(false);
      return;
    }

    const { error } = await supabase.from("milk_scans").insert({ scanned_by: name || null });

    if (error) {
      toast.error("Failed to record. Try again.");
    } else {
      toast.success("🥛 Milk delivery recorded!");
    }

    setScannerOpen(false);
    setProcessing(false);
  }, [processing]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary via-primary/90 to-primary/70 px-5 pt-8 pb-14 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-foreground/5 rounded-full" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-primary-foreground/5 rounded-full" />

        <div className="relative z-10 text-center">
          <div className="text-4xl mb-2">🥛</div>
          <h1 className="text-2xl font-extrabold text-primary-foreground tracking-tight">
            Milk Dairy
          </h1>
          <p className="text-primary-foreground/70 text-sm mt-1">
            Daily Delivery Tracker
          </p>
        </div>
      </div>

      {/* Scan Button - Prominent */}
      <div className="px-4 -mt-7 relative z-20 mb-4">
        <button
          onClick={() => setScannerOpen(true)}
          className="w-full bg-gradient-to-r from-accent to-accent/80 text-accent-foreground rounded-2xl py-4 px-6 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl active:scale-[0.98] transition-all font-semibold text-base"
        >
          <Camera className="w-5 h-5" />
          Scan QR Code for Today's Milk
          <ScanLine className="w-5 h-5" />
        </button>
      </div>

      {/* Calendar with per-month notes */}
      <div className="px-4 pb-8">
        <MilkCalendar />
      </div>

      {/* Scanner Modal */}
      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleScan}
      />
    </div>
  );
};

export default Index;
