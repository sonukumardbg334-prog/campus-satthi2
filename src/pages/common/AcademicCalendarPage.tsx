import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Calendar as CalendarIcon, Plus, Pencil, Trash2, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type { AcademicCalendarEvent } from '../../types';

export const AcademicCalendarPage: React.FC = () => {
  const { user, institution, role } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';
  const canEdit = role === 'institution_admin' || role === 'teacher' || role === 'platform_admin';

  const [events, setEvents] = useState<AcademicCalendarEvent[]>([]);
  const [filterType, setFilterType] = useState<string>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AcademicCalendarEvent | null>(null);
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState<AcademicCalendarEvent['event_type']>('EXAM');
  const [startDate, setStartDate] = useState('2026-12-15');
  const [endDate, setEndDate] = useState('2026-12-15');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const update = () => setEvents(campusStore.getCalendarEvents(instId));
    update();
    return campusStore.subscribe(update);
  }, [instId]);

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setEventType('EXAM');
    setStartDate('2026-12-15');
    setEndDate('2026-12-15');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (ev: AcademicCalendarEvent) => {
    setEditing(ev);
    setTitle(ev.title);
    setEventType(ev.event_type);
    setStartDate(ev.start_date);
    setEndDate(ev.end_date);
    setDescription(ev.description);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) {
      campusStore.updateCalendarEvent(editing.id, {
        title: title.trim(),
        event_type: eventType,
        start_date: startDate,
        end_date: endDate,
        description: description.trim(),
      });
      toast.success('Calendar event updated.');
    } else {
      campusStore.addCalendarEvent({
        institution_id: instId,
        title: title.trim(),
        event_type: eventType,
        start_date: startDate,
        end_date: endDate,
        description: description.trim(),
      });
      toast.success('Calendar event added.');
    }
    setModalOpen(false);
  };

  const handleDelete = (ev: AcademicCalendarEvent) => {
    campusStore.deleteCalendarEvent(ev.id);
    toast.success(`Deleted "${ev.title}" from academic calendar.`);
  };

  const colorStyle = (type: AcademicCalendarEvent['event_type']) => {
    if (type === 'EXAM') return 'bg-rose-500/15 text-rose-500 border-rose-500/30';
    if (type === 'HOLIDAY') return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30';
    if (type === 'SUBMISSION_DEADLINE') return 'bg-blue-500/15 text-blue-500 border-blue-500/30';
    return 'bg-cyan-500/15 text-cyan-500 border-cyan-500/30';
  };

  const sorted = [...events].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const filtered = sorted.filter((e) => (filterType === 'ALL' ? true : e.event_type === filterType));
  const upcomingDeadlines = sorted
    .filter((e) => e.event_type === 'EXAM' || e.event_type === 'SUBMISSION_DEADLINE')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <CalendarIcon className="w-3.5 h-3.5" /> Interactive Academic Calendar
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Exams, Holidays & Project Deadlines
          </h1>
          <p className="text-xs text-slate-200">
            Color-coded schedule for Exams (Red), Holidays (Emerald), and Deadlines (Blue).
          </p>
        </div>

        {canEdit && (
          <Button size="sm" variant="teal" onClick={openAdd} leftIcon={<Plus className="w-4 h-4" />}>
            Add Calendar Event
          </Button>
        )}
      </CollegeBackground>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Color-Coded Calendar List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'ALL', label: 'All Events' },
              { id: 'EXAM', label: 'Exams' },
              { id: 'HOLIDAY', label: 'Holidays' },
              { id: 'SUBMISSION_DEADLINE', label: 'Deadlines' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterType(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  filterType === f.id
                    ? 'bg-teal-brand text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-muted'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filtered.map((ev) => (
              <Card
                key={ev.id}
                className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90"
              >
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${colorStyle(ev.event_type)}`}>
                        {ev.event_type.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">
                        {ev.start_date}
                        {ev.end_date !== ev.start_date ? ` → ${ev.end_date}` : ''}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-foreground">{ev.title}</h3>
                    <p className="text-xs text-muted">{ev.description}</p>
                  </div>

                  {canEdit && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(ev)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Edit event"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev)}
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Upcoming Deadlines Summary Widget */}
        <Card className="h-fit border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-rose-500" /> Upcoming Deadlines & Exams
            </CardTitle>
            <CardDescription className="text-xs">Key academic milestones</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {upcomingDeadlines.length === 0 ? (
              <p className="text-xs text-muted">No upcoming deadlines.</p>
            ) : (
              upcomingDeadlines.map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-white/10 text-xs space-y-1"
                >
                  <span className="font-mono text-[11px] font-bold text-rose-500">{d.start_date}</span>
                  <p className="font-bold text-foreground">{d.title}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add / Edit Calendar Event Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Calendar Event' : 'Add Academic Calendar Event'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <Input label="Event Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Select
            label="Event Category"
            value={eventType}
            onChange={(e) => setEventType(e.target.value as AcademicCalendarEvent['event_type'])}
          >
            <option value="EXAM">Exam (Red/Orange)</option>
            <option value="HOLIDAY">Holiday (Emerald)</option>
            <option value="SUBMISSION_DEADLINE">Assignment / Project Deadline (Blue)</option>
            <option value="COLLEGE_EVENT">College Event (Cyan)</option>
            <option value="SEMESTER_START">Semester Start</option>
            <option value="SEMESTER_END">Semester End</option>
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
          <Textarea label="Description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="teal">{editing ? 'Save Changes' : 'Add Event'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
