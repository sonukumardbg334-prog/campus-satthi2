import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  MapPin,
  Calendar,
  Tag,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  PackageSearch,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PhotoUpload } from '../../components/ui/PhotoUpload';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type { LostFoundItem, LostFoundKind, LostFoundClaim } from '../../types';

const CATEGORIES: Array<'All' | LostFoundItem['category']> = [
  'All',
  'Electronics',
  'ID & Cards',
  'ID / Documents',
  'Keys & Wallet',
  'Books & Bags',
  'Other',
];

export const LostFoundPage: React.FC = () => {
  const { user, institution, role } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';
  const isVerifier = role === 'warden' || role === 'institution_admin' || role === 'staff';

  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [claims, setClaims] = useState<LostFoundClaim[]>([]);

  const [typeFilter, setTypeFilter] = useState<'ALL' | LostFoundKind>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'All' | LostFoundItem['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Report Modal State
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportKind, setReportKind] = useState<LostFoundKind>('LOST');
  const [reportTitle, setReportTitle] = useState('');
  const [reportCategory, setReportCategory] = useState<LostFoundItem['category']>('Electronics');
  const [reportDescription, setReportDescription] = useState('');
  const [reportTags, setReportTags] = useState('');
  const [reportZone, setReportZone] = useState('');
  const [reportDate, setReportDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reportPhoto, setReportPhoto] = useState('');
  const [reportVerificationQ, setReportVerificationQ] = useState('');

  // Claim Modal State
  const [claimingItem, setClaimingItem] = useState<LostFoundItem | null>(null);
  const [claimProof, setClaimProof] = useState('');

  useEffect(() => {
    const sync = () => {
      setItems(campusStore.getLostFoundItems(instId));
      setClaims(campusStore.getLostFoundClaims(instId));
    };
    sync();
    return campusStore.subscribe(sync);
  }, [instId]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'ALL' && item.kind !== typeFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      const inTitle = item.title.toLowerCase().includes(q);
      const inDesc = item.description.toLowerCase().includes(q);
      const inZone = item.last_seen_zone.toLowerCase().includes(q);
      const inTags = (item.tags || []).some((t) => t.toLowerCase().includes(q));
      return inTitle || inDesc || inZone || inTags;
    });
  }, [items, typeFilter, categoryFilter, searchQuery]);

  const stats = useMemo(() => {
    const openLost = items.filter((i) => i.kind === 'LOST' && i.status === 'OPEN').length;
    const openFound = items.filter((i) => i.kind === 'FOUND' && i.status === 'OPEN').length;
    const pendingClaims = items.filter((i) => i.status === 'CLAIM_PENDING').length;
    const resolved = items.filter((i) => i.status === 'VERIFIED_HANDOVER').length;
    return { openLost, openFound, pendingClaims, resolved };
  }, [items]);

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to submit a report.');
      return;
    }
    if (!reportTitle.trim() || !reportZone.trim() || !reportVerificationQ.trim()) {
      toast.error('Please fill in item title, location, and verification question.');
      return;
    }

    const parsedTags = reportTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const created = campusStore.createLostFoundReport({
      institution_id: instId,
      kind: reportKind,
      title: reportTitle.trim(),
      category: reportCategory,
      description: reportDescription.trim() || 'No additional description provided.',
      tags: parsedTags,
      last_seen_zone: reportZone.trim(),
      occurred_at: reportDate ? new Date(reportDate).toISOString() : new Date().toISOString(),
      photo_url: reportPhoto || undefined,
      verification_question: reportVerificationQ.trim(),
      posted_by: user,
    });

    const matches = campusStore.findLostFoundMatches(created, instId);
    if (matches.length > 0) {
      toast.success(`Report posted! ${matches.length} possible match(es) detected.`);
    } else {
      toast.success(`${reportKind === 'LOST' ? 'Lost' : 'Found'} item reported successfully.`);
    }

    setIsReportOpen(false);
    setReportTitle('');
    setReportDescription('');
    setReportTags('');
    setReportZone('');
    setReportPhoto('');
    setReportVerificationQ('');
  };

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !claimingItem) return;
    if (!claimProof.trim()) {
      toast.error('Please provide proof of ownership.');
      return;
    }
    const res = campusStore.submitItemClaim(claimingItem.id, user, claimProof.trim());
    if (res) {
      toast.success('Ownership claim submitted for staff/warden verification.');
      setClaimingItem(null);
      setClaimProof('');
    } else {
      toast.error('Could not submit claim for this item.');
    }
  };

  const handleResolveClaim = (itemId: string, decision: 'APPROVED' | 'REJECTED') => {
    const reviewer = user?.full_name || 'Campus Staff';
    const updated = campusStore.resolveItemClaim(itemId, decision, reviewer);
    if (updated) {
      toast.success(
        decision === 'APPROVED'
          ? `Claim approved and "${updated.title}" marked as resolved.`
          : `Claim rejected for "${updated.title}". Item reopened.`
      );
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
            <PackageSearch className="w-4 h-4" />
            <span>Smart Campus Lost & Found</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Lost & Found Registry
          </h1>
          <p className="text-slate-200 text-sm mt-1">
            Report missing or found items at {institution?.name || 'your campus'}, get instant keyword match alerts, and verify ownership claims.
          </p>
        </div>

        <Button
          onClick={() => setIsReportOpen(true)}
          className="bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-500/20"
        >
          <Plus className="w-4 h-4 mr-2" />
          Report Lost / Found Item
        </Button>
      </CollegeBackground>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-slate-900/70 border-slate-800/80 backdrop-blur-md">
            <CardContent className="p-4">
              <p className="text-xs text-slate-400">Open Lost Reports</p>
              <p className="text-2xl font-bold text-rose-400 mt-1">{stats.openLost}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/70 border-slate-800/80 backdrop-blur-md">
            <CardContent className="p-4">
              <p className="text-xs text-slate-400">Open Found Items</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.openFound}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/70 border-slate-800/80 backdrop-blur-md">
            <CardContent className="p-4">
              <p className="text-xs text-slate-400">Pending Claims</p>
              <p className="text-2xl font-bold text-amber-400 mt-1">{stats.pendingClaims}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/70 border-slate-800/80 backdrop-blur-md">
            <CardContent className="p-4">
              <p className="text-xs text-slate-400">Resolved / Returned</p>
              <p className="text-2xl font-bold text-cyan-400 mt-1">{stats.resolved}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Bar */}
        <Card className="bg-slate-900/70 border-slate-800/80 backdrop-blur-md">
          <CardContent className="p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', 'LOST', 'FOUND'] as const).map((t) => (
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
                  {t === 'ALL' ? 'All Items' : t === 'LOST' ? 'Lost' : 'Found'}
                </button>
              ))}

              <select
                aria-label="Category filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | LostFoundItem['category'])}
                className="ml-1 px-3 py-1.5 rounded-lg text-xs bg-slate-800/80 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, tags, location..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg text-sm bg-slate-800/80 border border-slate-700 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Items Grid */}
        {filteredItems.length === 0 ? (
          <Card className="bg-slate-900/70 border-slate-800/80">
            <CardContent className="p-10 text-center text-slate-400">
              No lost or found items match your current filters.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredItems.map((item) => {
              const matches = campusStore.findLostFoundMatches(item, instId);
              const pendingClaim = claims.find((c) => c.item_id === item.id && c.status === 'PENDING');
              const isResolved = item.status === 'VERIFIED_HANDOVER';
              const isClaimPending = item.status === 'CLAIM_PENDING';

              return (
                <Card
                  key={item.id}
                  className="bg-slate-900/75 border-slate-800/80 backdrop-blur-md flex flex-col overflow-hidden"
                >
                  {item.photo_url && (
                    <div className="h-40 w-full bg-slate-950 overflow-hidden border-b border-slate-800">
                      <img
                        src={item.photo_url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.kind === 'LOST'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {item.kind}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          isResolved
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : isClaimPending
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                    </div>

                    <CardTitle className="text-lg text-white">{item.title}</CardTitle>
                    <CardDescription className="text-xs text-slate-400">
                      {item.category} · Reported by {item.posted_by_name}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      {matches.length > 0 && !isResolved && (
                        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
                          <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold">Possible Match Found:</span>{' '}
                            {matches.map((m) => m.title).join(', ')}
                          </div>
                        </div>
                      )}

                      <p className="text-sm text-slate-300 line-clamp-3">{item.description}</p>

                      <div className="space-y-1.5 text-xs text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{item.last_seen_zone}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{new Date(item.occurred_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {item.tags && item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]"
                            >
                              <Tag className="w-3 h-3 text-cyan-400" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {isClaimPending && (item.claimer_answer || pendingClaim?.proof_answer) && (
                        <div className="p-2.5 rounded-lg bg-slate-800/70 border border-slate-700 text-xs space-y-1">
                          <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Claim Pending Verification
                          </div>
                          <p className="text-slate-300">
                            Claimant: {item.claimer_name || pendingClaim?.claimant_name}
                          </p>
                          <p className="text-slate-400">
                            Proof: "{item.claimer_answer || pendingClaim?.proof_answer}"
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-2">
                      {item.status === 'OPEN' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10"
                          onClick={() => {
                            setClaimingItem(item);
                            setClaimProof('');
                          }}
                        >
                          <HelpCircle className="w-3.5 h-3.5 mr-1.5" />
                          {item.kind === 'FOUND' ? 'Claim This Item' : 'I Found / Know This'}
                        </Button>
                      )}

                      {isClaimPending && isVerifier && (
                        <div className="flex gap-2 w-full">
                          <Button
                            size="sm"
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white"
                            onClick={() => handleResolveClaim(item.id, 'APPROVED')}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-rose-500/50 text-rose-300 hover:bg-rose-500/10"
                            onClick={() => handleResolveClaim(item.id, 'REJECTED')}
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" />
                            Reject
                          </Button>
                        </div>
                      )}

                      {isResolved && (
                        <div className="text-xs text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verified & Returned</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Report Lost/Found Modal */}
        <Modal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          title="Report Lost or Found Item"
          description="Provide item details, tags, and a verification question to help match and verify ownership."
          maxWidth="lg"
        >
          <form onSubmit={handleCreateReport} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {(['LOST', 'FOUND'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setReportKind(k)}
                  className={`py-2 rounded-lg text-sm font-semibold border transition-colors ${
                    reportKind === k
                      ? k === 'LOST'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                        : 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {k === 'LOST' ? 'I Lost Something' : 'I Found Something'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Item Title *</label>
                <input
                  type="text"
                  required
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="e.g., Blue HP Laptop Charger"
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Category *</label>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value as LostFoundItem['category'])}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Location / Zone *</label>
                <input
                  type="text"
                  required
                  value={reportZone}
                  onChange={(e) => setReportZone(e.target.value)}
                  placeholder="e.g., Central Library - 2nd Floor"
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={reportTags}
                onChange={(e) => setReportTags(e.target.value)}
                placeholder="e.g., hp, charger, black, usb-c"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
              <textarea
                rows={2}
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Distinguishing marks, color, brand..."
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Verification Question / Hidden Detail *
              </label>
              <input
                type="text"
                required
                value={reportVerificationQ}
                onChange={(e) => setReportVerificationQ(e.target.value)}
                placeholder="e.g., What sticker is on the back?"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <PhotoUpload
              label="Item Photo (Optional)"
              value={reportPhoto}
              onChange={(url) => setReportPhoto(url || '')}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsReportOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white">
                Submit Report
              </Button>
            </div>
          </form>
        </Modal>

        {/* Claim Verification Modal */}
        <Modal
          isOpen={Boolean(claimingItem)}
          onClose={() => setClaimingItem(null)}
          title={claimingItem ? `Claim: ${claimingItem.title}` : 'Claim Item'}
          description="Answer the verification prompt to prove ownership. Staff or the Hostel Warden will review your claim."
        >
          {claimingItem && (
            <form onSubmit={handleSubmitClaim} className="space-y-4">
              <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700 text-sm">
                <p className="text-xs text-slate-400 mb-1">Verification Prompt</p>
                <p className="text-white font-medium">{claimingItem.verification_question}</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Your Proof / Answer *
                </label>
                <textarea
                  rows={3}
                  required
                  value={claimProof}
                  onChange={(e) => setClaimProof(e.target.value)}
                  placeholder="Describe unique marks, contents, or answer the prompt..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setClaimingItem(null)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white">
                  Submit Claim
                </Button>
              </div>
            </form>
          )}
        </Modal>
    </div>
  );
};
