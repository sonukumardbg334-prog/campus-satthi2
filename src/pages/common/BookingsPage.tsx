import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
  CalendarClock,
  Building2,
  Cpu,
  Dumbbell,
  Monitor,
  MapPin,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type { CampusResource, CampusResourceType, ResourceBooking } from '../../types';

const TIME_SLOTS = [
  '09:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
];

const RESOURCE_TYPES: Array<'ALL' | CampusResourceType> = ['ALL', 'LAB', 'HALL', 'SPORTS', 'EQUIPMENT'];

export const BookingsPage: React.FC = () => {
  const { user, institution, role } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';
  const isAdmin = role === 'institution_admin' || role === 'platform_admin';

  const [resources, setResources] = useState<CampusResource[]>([]);
  const [bookings, setBookings] = useState<ResourceBooking[]>([]);

  const [typeFilter, setTypeFilter] = useState<'ALL' | CampusResourceType>('ALL');
  const [selectedResourceId, setSelectedResourceId] = useState<string>('');
  const [bookingDate, setBookingDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [purpose, setPurpose] = useState<string>('');

  // Admin Add Resource Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [resName, setResName] = useState('');
  const [resType, setResType] = useState<CampusResourceType>('LAB');
  const [resLocation, setResLocation] = useState('');
  const [resCapacity, setResCapacity] = useState('30');

  useEffect(() => {
    const sync = () => {
      const list = campusStore.getCampusResources(instId);
      setResources(list);
      setBookings(campusStore.getResourceBookings(instId));
      setSelectedResourceId((prev) => (prev && list.some((r) => r.id === prev) ? prev : list[0]?.id || ''));
    };
    sync();
    return campusStore.subscribe(sync);
  }, [instId]);

  const filteredResources = useMemo(() => {
    return resources.filter((r) => typeFilter === 'ALL' || r.resource_type === typeFilter);
  }, [resources, typeFilter]);

  const selectedResource = useMemo(
    () => resources.find((r) => r.id === selectedResourceId) || null,
    [resources, selectedResourceId]
  );

  const bookedSlotsSet = useMemo(() => {
    if (!selectedResourceId || !bookingDate) return new Set<string>();
    return new Set(
      bookings
        .filter(
          (b) =>
            b.resource_id === selectedResourceId &&
            b.booking_date === bookingDate &&
            b.status === 'CONFIRMED'
        )
        .map((b) => b.time_slot)
    );
  }, [bookings, selectedResourceId, bookingDate]);

  const myBookings = useMemo(() => {
    if (!user) return [];
    return bookings.filter((b) => b.booked_by === user.id);
  }, [bookings, user]);

  const handleBookSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedResource) {
      toast.error('Please select a resource first.');
      return;
    }
    if (!selectedSlot) {
      toast.error('Please select an available time slot.');
      return;
    }
    if (!purpose.trim()) {
      toast.error('Please enter a booking purpose.');
      return;
    }

    try {
      const created = campusStore.bookResourceSlot({
        institution_id: instId,
        resource_id: selectedResource.id,
        booked_by: user.id,
        booked_by_name: user.full_name,
        booking_date: bookingDate,
        time_slot: selectedSlot,
        purpose,
      });
      toast.success(`Confirmed ${created.resource_name} for ${created.booking_date} (${created.time_slot}).`);
      setSelectedSlot('');
      setPurpose('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to book slot.');
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    const cancelled = campusStore.cancelResourceBooking(bookingId);
    if (cancelled) {
      toast.info(`Cancelled booking for ${cancelled.resource_name} (${cancelled.time_slot}).`);
    }
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName.trim() || !resLocation.trim()) return;
    const created = campusStore.createCampusResource({
      institution_id: instId,
      name: resName,
      resource_type: resType,
      location: resLocation,
      capacity_or_qty: Number(resCapacity) || 1,
    });
    toast.success(`Added facility resource: ${created.name}`);
    setAddModalOpen(false);
    setResName('');
    setResLocation('');
    setResCapacity('30');
    setSelectedResourceId(created.id);
  };

  const typeIcon = (t: CampusResourceType) => {
    switch (t) {
      case 'LAB':
        return <Monitor className="w-4 h-4 text-cyan-400" />;
      case 'HALL':
        return <Building2 className="w-4 h-4 text-blue-400" />;
      case 'SPORTS':
        return <Dumbbell className="w-4 h-4 text-emerald-400" />;
      case 'EQUIPMENT':
        return <Cpu className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-1">
            <CalendarClock className="w-4 h-4" />
            <span>Facility & Equipment Slot Booking</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Labs, Halls & Sports Bookings
          </h1>
          <p className="text-slate-200 text-sm mt-1">
            Reserve computer labs, seminar halls, sports courts, and robotics kits with automatic double-booking prevention.
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => setAddModalOpen(true)}
            className="bg-cyan-600 hover:bg-cyan-500 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Facility / Equipment
          </Button>
        )}
      </CollegeBackground>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {RESOURCE_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                typeFilter === t
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {t === 'ALL' ? 'All Facilities' : t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Resource List */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-sm font-semibold text-slate-200">Select Resource</h2>
            {filteredResources.map((res) => {
              const isSelected = res.id === selectedResourceId;
              return (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => {
                    setSelectedResourceId(res.id);
                    setSelectedSlot('');
                  }}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-cyan-950/50 border-cyan-500 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-900/75 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
                      {typeIcon(res.resource_type)}
                      {res.resource_type}
                    </span>
                    <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <Users className="w-3 h-3" /> {res.capacity_or_qty}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white mt-1">{res.name}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-cyan-400" /> {res.location}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Slot Picker & Booking Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  {selectedResource ? selectedResource.name : 'Select a Resource'}
                </CardTitle>
                <CardDescription className="text-xs text-slate-400">
                  Choose a date and an available 1-hour slot. Already-booked slots are locked automatically.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBookSlot} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Booking Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={bookingDate}
                      onChange={(e) => {
                        setBookingDate(e.target.value);
                        setSelectedSlot('');
                      }}
                      className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">
                      Available Time Slots *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {TIME_SLOTS.map((slot) => {
                        const isBooked = bookedSlotsSet.has(slot);
                        const isChosen = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBooked}
                            onClick={() => setSelectedSlot(slot)}
                            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors ${
                              isBooked
                                ? 'bg-slate-950/70 border-slate-800 text-slate-500 cursor-not-allowed line-through'
                                : isChosen
                                ? 'bg-cyan-600 border-cyan-400 text-white'
                                : 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-cyan-500'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              {slot}
                            </span>
                            <span className="text-[10px]">
                              {isBooked ? 'Booked' : isChosen ? 'Selected' : 'Open'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Purpose / Activity *
                    </label>
                    <input
                      type="text"
                      required
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      placeholder="e.g., Hackathon prototype testing, Team badminton practice..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={!selectedResource || !selectedSlot}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Confirm Slot Booking
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* My Bookings / Admin All Bookings */}
            <Card className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-base text-white">
                  {isAdmin ? 'All Campus Slot Bookings' : 'My Slot Bookings'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(isAdmin ? bookings : myBookings).length === 0 ? (
                  <p className="text-xs text-slate-400">No bookings recorded yet.</p>
                ) : (
                  (isAdmin ? bookings : myBookings).map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-bold text-white">{b.resource_name}</p>
                        <p className="text-slate-400">
                          {b.booking_date} • {b.time_slot} • {b.purpose}
                        </p>
                        {isAdmin && (
                          <p className="text-[11px] text-cyan-400">Booked by: {b.booked_by_name}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            b.status === 'CONFIRMED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : b.status === 'CANCELLED'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {b.status}
                        </span>
                        {b.status === 'CONFIRMED' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                            onClick={() => handleCancelBooking(b.id)}
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Admin Add Resource Modal */}
        <Modal
          isOpen={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          title="Add Bookable Facility or Equipment"
          description="Make a lab, seminar hall, sports court, or hardware kit available for campus slot booking."
        >
          <form onSubmit={handleCreateResource} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Resource Name *</label>
              <input
                type="text"
                required
                value={resName}
                onChange={(e) => setResName(e.target.value)}
                placeholder="e.g., Robotics & Drone Lab"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Type *</label>
                <select
                  value={resType}
                  onChange={(e) => setResType(e.target.value as CampusResourceType)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                >
                  <option value="LAB">LAB</option>
                  <option value="HALL">HALL</option>
                  <option value="SPORTS">SPORTS</option>
                  <option value="EQUIPMENT">EQUIPMENT</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Capacity / Qty *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={resCapacity}
                  onChange={(e) => setResCapacity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Location *</label>
              <input
                type="text"
                required
                value={resLocation}
                onChange={(e) => setResLocation(e.target.value)}
                placeholder="e.g., Block C - 1st Floor"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAddModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white">
                Save Resource
              </Button>
            </div>
          </form>
        </Modal>
    </div>
  );
};
