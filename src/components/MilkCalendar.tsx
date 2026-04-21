import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Check, Milk, StickyNote } from "lucide-react";
import NotesSection from "@/components/NotesSection";

interface ScanData {
  [date: string]: number;
}

interface ScanRecord {
  scan_date: string;
  scanned_by: string | null;
}

interface ScannersByDate {
  [date: string]: string[];
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_NAMES = ["S", "M", "T", "W", "T", "F", "S"];

const MARATHI_DAYS = ["रविवार", "सोमवार", "मंगळवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];

const PRICE_PER_LITER = 70;

const MonthGrid = ({ year, month, scans, scannersByDate, todayStr, onDayClick, onNotesClick }: { year: number; month: number; scans: ScanData; scannersByDate: ScannersByDate; todayStr: string; onDayClick: (dateStr: string) => void; onNotesClick: () => void }) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  // Calculate month total liters & bill
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  let monthLiters = 0;
  Object.keys(scans).forEach((d) => {
    if (d.startsWith(monthPrefix)) monthLiters += scans[d];
  });
  const monthBill = monthLiters * PRICE_PER_LITER;
  const now = new Date();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const monthEnded = !isCurrentMonth;

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="bg-card rounded-2xl shadow-lg border border-border overflow-hidden">
      <div className="bg-gradient-to-r from-primary to-primary/80 px-5 py-3 flex items-center justify-center relative">
        <h2 className="text-base font-bold text-primary-foreground text-center">
          {MONTH_NAMES[month]} {year}
        </h2>
        <button
          type="button"
          onClick={onNotesClick}
          aria-label="Open notes"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary-foreground/15 hover:bg-primary-foreground/25 flex items-center justify-center transition-colors"
        >
          <StickyNote className="w-4 h-4 text-primary-foreground" />
        </button>
      </div>
      <div className="p-3">
        <div className="grid grid-cols-7 gap-1 mb-1">
          {DAY_NAMES.map((day, i) => (
            <div key={i} className="text-center text-[10px] font-semibold text-muted-foreground py-0.5 uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (day === null) return <div key={`e-${idx}`} className="aspect-square" />;

            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const scanCount = scans[dateStr] || 0;
            const isToday = dateStr === todayStr;
            const isPast = new Date(dateStr) < new Date(todayStr);
            const hasScanners = (scannersByDate[dateStr] || []).length > 0;
            const clickable = hasScanners && !isToday;

            return (
              <button
                type="button"
                key={dateStr}
                onClick={() => clickable && onDayClick(dateStr)}
                disabled={!clickable}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all duration-300 ${
                  isToday ? "ring-2 ring-primary ring-offset-2 ring-offset-background shadow-md" : ""
                } ${
                  scanCount > 0
                    ? "bg-gradient-to-br from-primary/20 to-primary/10 shadow-sm"
                    : isPast ? "bg-destructive/5" : "bg-muted/30"
                } ${clickable ? "cursor-pointer hover:ring-2 hover:ring-primary/50" : "cursor-default"}`}
              >
                <span className={`text-[11px] font-semibold ${scanCount > 0 ? "text-primary" : isToday ? "text-foreground" : "text-muted-foreground"}`}>
                  {day}
                </span>
                {scanCount > 0 && (
                  <div className="flex flex-col items-center -mt-0.5">
                    <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-primary-foreground" strokeWidth={3} />
                    </div>
                    {scanCount > 1 && (
                      <span className="text-[9px] font-bold text-primary mt-0.5">×{scanCount}</span>
                    )}
                  </div>
                )}
                {scanCount === 0 && isPast && (
                  <span className="text-[9px] text-destructive/60">✗</span>
                )}
              </button>
            );
          })}
        </div>

        {year === new Date().getFullYear() && month === new Date().getMonth() && (
          <div className={`mt-3 p-3 rounded-xl text-center ${
            scans[todayStr]
              ? "bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20"
              : "bg-destructive/5 border border-destructive/10"
          }`}>
            {scans[todayStr] ? (
              <p className="text-sm font-semibold text-primary">
                ✅ Milk Delivered Today — {scans[todayStr]} time{scans[todayStr] > 1 ? "s" : ""}
              </p>
            ) : (
              <p className="text-sm font-medium text-destructive/70">
                ⏳ Waiting for today's delivery...
              </p>
            )}
          </div>
        )}

        {/* Monthly Bill Summary */}
        <div className={`mt-3 p-3 rounded-xl border ${monthEnded ? "bg-gradient-to-r from-accent/15 to-primary/10 border-primary/30" : "bg-muted/40 border-border"}`}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {monthEnded ? "Final Bill" : "Bill So Far"}
            </p>
            <p className="text-[10px] text-muted-foreground">₹{PRICE_PER_LITER}/L</p>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] text-muted-foreground">Total Milk</p>
              <p className="text-lg font-bold text-foreground">{monthLiters} L</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-muted-foreground">Amount</p>
              <p className="text-2xl font-bold text-primary">₹{monthBill}</p>
            </div>
          </div>
          {monthEnded && monthLiters > 0 && (
            <p className="text-[10px] text-center text-muted-foreground mt-2 italic">
              {monthLiters} L × ₹{PRICE_PER_LITER} = ₹{monthBill}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const MilkCalendar = () => {
  const [scans, setScans] = useState<ScanData>({});
  const [scannersByDate, setScannersByDate] = useState<ScannersByDate>({});
  const [todayScanned, setTodayScanned] = useState(false);
  const [todayScanners, setTodayScanners] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [openNotesMonth, setOpenNotesMonth] = useState<string | null>(null);

  const now = new Date();

  const months: { year: number; month: number }[] = [];
  const currentYear = now.getFullYear();
  for (let m = 0; m <= now.getMonth(); m++) {
    months.push({ year: currentYear, month: m });
  }

  useEffect(() => {
    fetchAllScans(true);

    const interval = setInterval(() => fetchAllScans(), 2000);

    const channel = supabase
      .channel("milk_scans_changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "milk_scans" }, () => fetchAllScans())
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAllScans = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    const { data, error } = await supabase.from("milk_scans").select("scan_date, scanned_by").order("scanned_at", { ascending: true });
    if (!error && data) {
      const scanMap: ScanData = {};
      const byDate: ScannersByDate = {};
      (data as ScanRecord[]).forEach((row) => {
        scanMap[row.scan_date] = (scanMap[row.scan_date] || 0) + 1;
        if (row.scanned_by) {
          if (!byDate[row.scan_date]) byDate[row.scan_date] = [];
          byDate[row.scan_date].push(row.scanned_by);
        }
      });
      setScans(scanMap);
      setScannersByDate(byDate);

      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const todayRecords = (data as ScanRecord[]).filter(r => r.scan_date === todayStr);
      setTodayScanned(todayRecords.length > 0);
      const names = todayRecords.filter(r => r.scanned_by).map(r => r.scanned_by as string);
      setTodayScanners(names);
    }
    if (showLoading) setLoading(false);
  };

  // Only previous 2 days are clickable
  const clickableDates = new Set<string>();
  for (let i = 1; i <= 2; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    clickableDates.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }
  const limitedScanners: ScannersByDate = {};
  clickableDates.forEach(d => {
    if (scannersByDate[d]) limitedScanners[d] = scannersByDate[d];
  });

  const handleDayClick = (dateStr: string) => setSelectedDate(dateStr);

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const todayDate = `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`;
  const todayDay = MARATHI_DAYS[now.getDay()];

  const deliveredDays = Object.keys(scans).length;
  const totalScans = Object.values(scans).reduce((a, b) => a + b, 0);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
        <div className="bg-card rounded-2xl p-4 border border-border shadow-sm relative">
          <p className="text-xs text-muted-foreground absolute top-3 right-3 text-right leading-tight font-medium">
            {todayDate}<br />{todayDay}
          </p>
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-1">
            <Milk className="w-4 h-4 text-primary" />
          </div>
          <p className={`text-2xl font-bold ${todayScanned ? "text-primary" : "text-destructive"}`}>
            {todayScanned ? "Yes ✅" : "No ❌"}
          </p>
          <p className="text-xs text-muted-foreground">Today's Milk</p>
        </div>
        <div className="bg-card rounded-2xl p-4 border border-border shadow-sm">
          <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center mb-1">
            <Check className="w-4 h-4 text-accent" />
          </div>
          {todayScanners.length > 0 ? (
            <div className="space-y-0.5">
              {todayScanners.map((name, i) => (
                <p key={i} className="text-sm font-semibold text-foreground truncate">
                  {i + 1}. {name}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-lg font-bold text-foreground">—</p>
          )}
          <p className="text-xs text-muted-foreground mt-1">Scanned By</p>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-muted-foreground animate-pulse">Loading...</div>
      ) : (
        [...months].reverse().map(({ year, month }) => {
          const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
          const monthLabel = `${MONTH_NAMES[month]} ${year}`;
          return (
            <div key={`${year}-${month}`} className="max-w-md mx-auto w-full">
              <MonthGrid year={year} month={month} scans={scans} scannersByDate={limitedScanners} todayStr={todayStr} onDayClick={handleDayClick} onNotesClick={() => setOpenNotesMonth(monthKey)} />
              <NotesSection
                monthKey={monthKey}
                monthLabel={monthLabel}
                open={openNotesMonth === monthKey}
                onClose={() => setOpenNotesMonth(null)}
              />
            </div>
          );
        })
      )}

      {selectedDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 backdrop-blur-sm p-4"
          onClick={() => setSelectedDate(null)}
        >
          <div
            className="bg-card rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-border animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-primary to-primary/80 px-5 py-3">
              <h3 className="text-base font-bold text-primary-foreground text-center">
                Scanned on {selectedDate.split("-").reverse().join("-")}
              </h3>
            </div>
            <div className="p-5 space-y-2">
              {(scannersByDate[selectedDate] || []).length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-4">No names recorded</p>
              ) : (
                (scannersByDate[selectedDate] || []).map((name, i) => (
                  <p key={i} className="text-sm font-semibold text-foreground bg-muted/30 rounded-lg px-3 py-2">
                    {i + 1}. {name}
                  </p>
                ))
              )}
              <button
                onClick={() => setSelectedDate(null)}
                className="w-full mt-3 bg-primary text-primary-foreground rounded-lg py-2 font-semibold text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MilkCalendar;
