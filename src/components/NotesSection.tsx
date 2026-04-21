import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StickyNote, Plus, X } from "lucide-react";

interface Note {
  id: string;
  content: string;
  author: string | null;
  created_at: string;
  month_key: string;
}

interface NotesSectionProps {
  monthKey: string;
  monthLabel: string;
  open: boolean;
  onClose: () => void;
}

const NotesSection = ({ monthKey, monthLabel, open, onClose }: NotesSectionProps) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchNotes = async () => {
    const { data } = await supabase
      .from("notes")
      .select("*")
      .eq("month_key", monthKey)
      .order("created_at", { ascending: false });
    if (data) setNotes(data as Note[]);
  };

  useEffect(() => {
    if (!open) return;
    fetchNotes();
    const interval = setInterval(fetchNotes, 3000);
    return () => clearInterval(interval);
  }, [monthKey, open]);

  const handleAdd = async () => {
    if (!content.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("notes")
      .insert({ content: content.trim(), author: author.trim() || null, month_key: monthKey });
    if (!error) {
      setContent("");
      fetchNotes();
    }
    setSaving(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-border animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-accent to-accent/80 px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <StickyNote className="w-4 h-4 text-accent-foreground flex-shrink-0" />
            <h2 className="text-sm font-bold text-accent-foreground truncate">{monthLabel} Notes</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-accent-foreground/10 hover:bg-accent-foreground/20 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4 text-accent-foreground" />
          </button>
        </div>
        <div className="p-3 space-y-2 flex-1 flex flex-col overflow-hidden">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name (optional)"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a note..."
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          />
          <button
            onClick={handleAdd}
            disabled={!content.trim() || saving}
            className="w-full bg-primary text-primary-foreground rounded-lg py-2 font-semibold text-xs flex items-center justify-center gap-2 disabled:opacity-40 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Note
          </button>

          <div className="space-y-2 overflow-y-auto flex-1 pr-1">
            {notes.length === 0 ? (
              <p className="text-center text-xs text-muted-foreground py-4">No notes for this month</p>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="bg-muted/30 rounded-lg p-2.5 border border-border/50"
                >
                  <p className="text-xs text-foreground whitespace-pre-wrap break-words">
                    {note.content}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {note.author ? `— ${note.author} · ` : ""}
                    {new Date(note.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotesSection;
