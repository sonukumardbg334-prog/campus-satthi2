import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Calendar,
  MapPin,
  Users,
  QrCode,
  Award,
  Plus,
  CheckCircle2,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { QrBadgePreview } from './QrBadgePreview';
import { campusStore } from '../../lib/store';
import type { CampusEvent, EventRegistration, UserProfile, UserRole } from '../../types';

interface CampusEventsPanelProps {
  institutionId: string;
  user: UserProfile | null;
  role: UserRole;
}

export const CampusEventsPanel: React.FC<CampusEventsPanelProps> = ({
  institutionId,
  user,
  role,
}) => {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [qrPassModal, setQrPassModal] = useState<{ event: CampusEvent; reg: EventRegistration } | null>(null);
  const [checkInEvent, setCheckInEvent] = useState<CampusEvent | null>(null);
  const [qrLookup, setQrLookup] = useState('');
  const [checkInFeedback, setCheckInFeedback] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'All' | CampusEvent['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const CAMPUS_CLUBS = [
    { name: 'ACM & Coding Society', track: 'Technical', filter: 'Hackathon' as const },
    { name: 'Rhythm & Heritage Guild', track: 'Cultural', filter: 'Cultural' as const },
    { name: 'Khalsa Athletics & Sports', track: 'Sports', filter: 'Sports' as const },
    { name: 'Debate & Literary Forum', track: 'Literary', filter: 'Workshop' as const },
  ];

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      if (categoryFilter !== 'All' && evt.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.club_name.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q)
      );
    });
  }, [events, categoryFilter, searchQuery]);

  // Create Event Form
  const [title, setTitle] = useState('');
  const [clubName, setClubName] = useState('');
  const [category, setCategory] = useState<CampusEvent['category']>('Workshop');
  const [venue, setVenue] = useState('');
  const [eventDate, setEventDate] = useState('2026-12-18T10:00');
  const [deadline, setDeadline] = useState('2026-12-17T20:00');
  const [capacity, setCapacity] = useState(100);
  const [description, setDescription] = useState('');

  useEffect(() => {
    const update = () => {
      setEvents(campusStore.getCampusEvents(institutionId));
      setRegistrations(campusStore.getEventRegistrations(institutionId));
    };
    update();
    return campusStore.subscribe(update);
  }, [institutionId]);

  const canOrganize =
    role === 'institution_admin' ||
    role === 'teacher' ||
    role === 'staff' ||
    role === 'warden';

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim() || !clubName.trim() || !venue.trim()) return;
    campusStore.createCampusEvent({
      institution_id: institutionId,
      title,
      club_name: clubName,
      category,
      description,
      event_date: new Date(eventDate).toISOString(),
      venue,
      capacity: Number(capacity) || 100,
      registration_deadline: new Date(deadline).toISOString(),
      organizer_name: user.full_name,
    });
    setCreateOpen(false);
    setTitle('');
    setClubName('');
    setVenue('');
    setDescription('');
    toast.success(`Published campus event: ${title}`);
  };

  const handleRsvp = (evt: CampusEvent) => {
    if (!user) return;
    setRsvpError(null);
    try {
      const reg = campusStore.registerForEvent(evt.id, user, user.roll_number || '22CS104');
      setQrPassModal({ event: evt, reg });
      toast.success(`Registered for ${evt.title}! Pass: ${reg.ticket_code || reg.qr_pass_code}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to register.';
      setRsvpError(msg);
      toast.error(msg);
    }
  };

  const handleUnregister = (evt: CampusEvent) => {
    if (!user) return;
    const cancelled = campusStore.cancelEventRegistration(evt.id, user.id);
    if (cancelled) {
      toast.info(`Unregistered from ${evt.title}.`);
    }
  };

  const handleQrCheckIn = (codeOrId: string) => {
    const updated = campusStore.checkInEventParticipant(codeOrId, institutionId);
    if (updated) {
      setCheckInFeedback(
        `✓ Checked in ${updated.student_name} (${updated.qr_pass_code}) — E-Certificate ${updated.certificate_id} issued!`
      );
      setQrLookup('');
    } else {
      setCheckInFeedback(`Pass "${codeOrId}" not found for this institution.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-foreground">
          Campus Events, Workshops & Tech Clubs
        </h2>
        {canOrganize && (
          <Button
            size="sm"
            variant="teal"
            onClick={() => setCreateOpen(true)}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Create Event / Workshop
          </Button>
        )}
      </div>

      {/* Campus Clubs Directory */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {CAMPUS_CLUBS.map((club) => (
          <button
            key={club.name}
            type="button"
            onClick={() => setCategoryFilter(club.filter)}
            className="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 hover:border-cyan-500/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-500">
                {club.track} Club
              </span>
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <p className="text-xs font-bold text-foreground mt-1">{club.name}</p>
          </button>
        ))}
      </div>

      {/* Category Filter & Search */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Hackathon', 'Workshop', 'Cultural', 'Sports', 'Fest', 'Seminar'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, clubs, venue..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-foreground"
          />
        </div>
      </div>

      {rsvpError && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
          {rsvpError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEvents.map((evt) => {
          const evtRegs = registrations.filter(
            (r) => r.event_id === evt.id && r.status !== 'CANCELLED'
          );
          const myReg = user ? evtRegs.find((r) => r.student_id === user.id) : undefined;
          const isFull = evtRegs.length >= evt.capacity;

          return (
            <Card key={evt.id} className="flex flex-col justify-between">
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {evt.category} • {evt.club_name}
                  </span>
                  <span className="text-[11px] font-semibold text-muted flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {evtRegs.length} / {evt.capacity} seats
                  </span>
                </div>
                <CardTitle className="text-sm font-bold mt-1">{evt.title}</CardTitle>
                <CardDescription className="text-[11px]">
                  Organized by {evt.organizer_name}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 text-xs">
                <p className="text-slate-600 dark:text-slate-300">{evt.description}</p>
                <div className="space-y-1 text-[11px] text-muted">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-teal-brand" />
                    <span>{new Date(evt.event_date).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-brand" />
                    <span>{evt.venue}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {myReg ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setQrPassModal({ event: evt, reg: myReg })}
                        leftIcon={<QrCode className="w-3.5 h-3.5 text-teal-brand" />}
                      >
                        Pass: {myReg.ticket_code || myReg.qr_pass_code}
                      </Button>
                      {myReg.status === 'REGISTERED' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-rose-500 hover:text-rose-400"
                          onClick={() => handleUnregister(evt)}
                          leftIcon={<XCircle className="w-3.5 h-3.5" />}
                        >
                          Unregister
                        </Button>
                      )}
                      {myReg.status === 'CHECKED_IN' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200">
                          <Award className="w-3.5 h-3.5" /> E-Cert: {myReg.certificate_id}
                        </span>
                      )}
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="teal"
                      disabled={isFull}
                      onClick={() => handleRsvp(evt)}
                    >
                      {isFull ? 'Seats Full' : '1-Click RSVP'}
                    </Button>
                  )}

                  {canOrganize && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setCheckInEvent(evt);
                        setCheckInFeedback(null);
                      }}
                    >
                      QR Check-In ({evtRegs.filter((r) => r.status === 'CHECKED_IN').length}/{evtRegs.length})
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Create Event Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Campus Event / Workshop"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateEvent} className="space-y-3.5">
          <Input label="Event Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Club / Department" value={clubName} onChange={(e) => setClubName(e.target.value)} required />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as CampusEvent['category'])}
            >
              <option value="Workshop">Workshop</option>
              <option value="Hackathon">Hackathon</option>
              <option value="Cultural">Cultural</option>
              <option value="Sports">Sports</option>
              <option value="Fest">Fest</option>
              <option value="Seminar">Seminar</option>
              <option value="Club Meet">Club Meet</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Venue" value={venue} onChange={(e) => setVenue(e.target.value)} required />
            <Input
              label="Seat Capacity"
              type="number"
              min={5}
              value={String(capacity)}
              onChange={(e) => setCapacity(Number(e.target.value))}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Event Date & Time" type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
            <Input label="Registration Deadline" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
          </div>
          <Textarea label="Description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="teal">Publish Event</Button>
          </div>
        </form>
      </Modal>

      {/* Student Event Entry QR Pass Modal */}
      <Modal
        isOpen={Boolean(qrPassModal)}
        onClose={() => setQrPassModal(null)}
        title={`Event Entry QR Pass`}
        description={qrPassModal?.event.title}
        maxWidth="sm"
      >
        {qrPassModal && (
          <div className="flex flex-col items-center text-center space-y-3 py-2">
            <QrBadgePreview value={qrPassModal.reg.qr_pass_code} size={148} />
            <div className="text-xs space-y-1">
              <p className="font-bold">{qrPassModal.reg.student_name} ({qrPassModal.reg.student_roll})</p>
              <p className="text-muted">{qrPassModal.event.venue}</p>
              {qrPassModal.reg.status === 'CHECKED_IN' ? (
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                  ✓ Checked In • E-Certificate: {qrPassModal.reg.certificate_id}
                </div>
              ) : (
                <p className="text-[11px] text-teal-700">Show this QR at the venue to receive your E-Certificate.</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Organizer QR Check-In Modal */}
      <Modal
        isOpen={Boolean(checkInEvent)}
        onClose={() => setCheckInEvent(null)}
        title={`Organizer Check-In: ${checkInEvent?.title}`}
        description="Scan/enter participant QR pass code or click Check In to issue an E-Certificate."
        maxWidth="lg"
      >
        {checkInEvent && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={qrLookup}
                  onChange={(e) => setQrLookup(e.target.value)}
                  placeholder="Enter QR pass code (e.g. EVT-KC1-22CS104)"
                  className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
              <Button
                size="sm"
                variant="teal"
                disabled={!qrLookup.trim()}
                onClick={() => handleQrCheckIn(qrLookup)}
              >
                Verify & Check In
              </Button>
            </div>

            {checkInFeedback && (
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">{checkInFeedback}</p>
            )}

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {registrations
                .filter((r) => r.event_id === checkInEvent.id)
                .map((r) => (
                  <div
                    key={r.id}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold">{r.student_name}</span>{' '}
                      <span className="font-mono text-[11px] text-muted">({r.qr_pass_code})</span>
                    </div>
                    {r.status === 'CHECKED_IN' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {r.certificate_id}
                      </span>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => handleQrCheckIn(r.id)}>
                        Check In
                      </Button>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
