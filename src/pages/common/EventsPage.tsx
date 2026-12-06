import React from 'react';
import { Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import { CampusEventsPanel } from '../../components/common/CampusEventsPanel';

export const EventsPage: React.FC = () => {
  const { user, institution, role } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <Calendar className="w-3.5 h-3.5" /> Event Management System
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Campus Events, Tech Quizzes & Workshops
          </h1>
          <p className="text-xs text-slate-200">
            Browse upcoming events, 1-click RSVP with digital QR Entry Pass, and manage registered participants.
          </p>
        </div>
      </CollegeBackground>

      <CampusEventsPanel institutionId={instId} user={user} role={role} />
    </div>
  );
};
