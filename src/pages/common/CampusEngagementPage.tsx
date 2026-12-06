import React, { useState, useEffect } from 'react';
import {
  BellRing,
  PackageSearch,
  Eye,
  Plus,
  CheckCircle2,
  XCircle,
  Paperclip,
  ShieldCheck,
  MapPin,
  Calendar,
} from 'lucide-react';
import { CampusEventsPanel } from '../../components/common/CampusEventsPanel';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PhotoUpload } from '../../components/ui/PhotoUpload';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import type {
  CampusNotice,
  CampusNoticeAudience,
  CampusNoticePriority,
  LostFoundItem,
  LostFoundKind,
} from '../../types';

export const CampusEngagementPage: React.FC = () => {
  const { user, institution, role } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';

  const [activeTab, setActiveTab] = useState<'NOTICES' | 'EVENTS' | 'LOST_FOUND'>('NOTICES');
  const [notices, setNotices] = useState<CampusNotice[]>([]);
  const [lfItems, setLfItems] = useState<LostFoundItem[]>([]);

  // Notice Modals
  const [selectedNotice, setSelectedNotice] = useState<CampusNotice | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [nTitle, setNTitle] = useState('');
  const [nContent, setNContent] = useState('');
  const [nAudience, setNAudience] = useState<CampusNoticeAudience>('ALL');
  const [nPriority, setNPriority] = useState<CampusNoticePriority>('GENERAL');
  const [nAttachment, setNAttachment] = useState('');

  // Lost & Found Modals
  const [postLfOpen, setPostLfOpen] = useState(false);
  const [lfKind, setLfKind] = useState<LostFoundKind>('FOUND');
  const [lfTitle, setLfTitle] = useState('');
  const [lfCategory, setLfCategory] = useState<LostFoundItem['category']>('Electronics');
  const [lfDesc, setLfDesc] = useState('');
  const [lfZone, setLfZone] = useState('');
  const [lfQuestion, setLfQuestion] = useState('');
  const [lfPhoto, setLfPhoto] = useState<string | undefined>(undefined);

  const [claimItem, setClaimItem] = useState<LostFoundItem | null>(null);
  const [claimAnswer, setClaimAnswer] = useState('');

  useEffect(() => {
    const update = () => {
      setNotices(campusStore.getCampusNotices(instId));
      setLfItems(campusStore.getLostFoundItems(instId));
    };
    update();
    return campusStore.subscribe(update);
  }, [instId]);

  const canPublishNotice =
    role === 'institution_admin' ||
    role === 'teacher' ||
    role === 'warden' ||
    role === 'mess_manager';

  const canVerifyHandover =
    role === 'institution_admin' || role === 'warden' || role === 'staff';

  const handleOpenNotice = (notice: CampusNotice) => {
    if (user) {
      const updated = campusStore.markNoticeAsRead(notice.id, user);
      setSelectedNotice(updated || notice);
    } else {
      setSelectedNotice(notice);
    }
  };

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !nTitle.trim() || !nContent.trim()) return;
    campusStore.publishCampusNotice({
      institution_id: instId,
      title: nTitle,
      content: nContent,
      author_name: user.full_name,
      author_role: role,
      target_audience: nAudience,
      priority: nPriority,
      attachment_label: nAttachment || undefined,
      attachment_url: nAttachment ? '#' : undefined,
    });
    setPublishOpen(false);
    setNTitle('');
    setNContent('');
    setNAttachment('');
  };

  const handlePostLostFound = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !lfTitle.trim() || !lfZone.trim() || !lfQuestion.trim()) return;
    campusStore.postLostFoundItem({
      institution_id: instId,
      kind: lfKind,
      title: lfTitle,
      category: lfCategory,
      description: lfDesc,
      last_seen_zone: lfZone,
      occurred_at: new Date().toISOString(),
      photo_url: lfPhoto,
      verification_question: lfQuestion,
      posted_by: user,
    });
    setPostLfOpen(false);
    setLfTitle('');
    setLfDesc('');
    setLfZone('');
    setLfQuestion('');
    setLfPhoto(undefined);
  };

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !claimItem || !claimAnswer.trim()) return;
    campusStore.submitLostFoundClaim(claimItem.id, user, claimAnswer);
    setClaimItem(null);
    setClaimAnswer('');
  };

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-teal-300 text-xs font-semibold">
            <BellRing className="w-3.5 h-3.5" /> Campus Notice Board & Lost & Found
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            Communication & Campus Engagement
          </h1>
          <p className="text-xs text-slate-200">
            Official Notices with Read-Receipts • Verified Lost & Found Handover Portal
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={activeTab === 'NOTICES' ? 'teal' : 'outline'}
            onClick={() => setActiveTab('NOTICES')}
            leftIcon={<BellRing className="w-3.5 h-3.5" />}
          >
            Notice Board ({notices.length})
          </Button>
          <Button
            size="sm"
            variant={activeTab === 'EVENTS' ? 'teal' : 'outline'}
            onClick={() => setActiveTab('EVENTS')}
            leftIcon={<Calendar className="w-3.5 h-3.5" />}
          >
            Events & Clubs
          </Button>
          <Button
            size="sm"
            variant={activeTab === 'LOST_FOUND' ? 'teal' : 'outline'}
            onClick={() => setActiveTab('LOST_FOUND')}
            leftIcon={<PackageSearch className="w-3.5 h-3.5" />}
          >
            Lost & Found ({lfItems.length})
          </Button>
        </div>
      </CollegeBackground>

      {/* TAB 1: DIGITAL NOTICE BOARD WITH READ RECEIPTS */}
      {activeTab === 'NOTICES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">
              Official Campus Circulars & Notices
            </h2>
            {canPublishNotice && (
              <Button
                size="sm"
                variant="teal"
                onClick={() => setPublishOpen(true)}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Publish Notice
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notices.map((n) => {
              const readCount = n.read_receipts.length;
              const pct =
                n.target_recipient_count > 0
                  ? Math.round((readCount / n.target_recipient_count) * 100)
                  : 0;
              const isReadByMe = user ? n.read_receipts.some((r) => r.user_id === user.id) : false;

              return (
                <Card
                  key={n.id}
                  className="hover:border-teal-brand/60 transition cursor-pointer"
                  onClick={() => handleOpenNotice(n)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            n.priority === 'URGENT'
                              ? 'bg-rose-100 text-rose-800'
                              : n.priority === 'EXAM'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {n.priority}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                          {n.target_audience.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {readCount} / {n.target_recipient_count} read ({pct}%)
                      </span>
                    </div>
                    <CardTitle className="text-sm font-bold mt-1">{n.title}</CardTitle>
                    <CardDescription className="text-[11px]">
                      By {n.author_name} • {new Date(n.created_at).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-xs text-slate-600 dark:text-slate-300 space-y-2">
                    <p className="line-clamp-2">{n.content}</p>
                    <div className="flex items-center justify-between pt-1">
                      {n.attachment_label ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-blue-600">
                          <Paperclip className="w-3 h-3" /> {n.attachment_label}
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="text-[11px] font-bold text-teal-brand">
                        {isReadByMe ? '✓ Read' : 'Open to Read'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CAMPUS EVENTS, WORKSHOPS & TECH CLUBS */}
      {activeTab === 'EVENTS' && (
        <CampusEventsPanel institutionId={instId} user={user} role={role} />
      )}

      {/* TAB 3: VERIFIED LOST & FOUND PORTAL */}
      {activeTab === 'LOST_FOUND' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">
              Verified Campus Lost & Found Registry
            </h2>
            <Button
              size="sm"
              variant="teal"
              onClick={() => setPostLfOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Post Lost / Found Item
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lfItems.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          item.kind === 'FOUND'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.kind}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">
                        {item.category}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        item.status === 'VERIFIED_HANDOVER'
                          ? 'bg-emerald-600 text-white'
                          : item.status === 'CLAIM_PENDING'
                          ? 'bg-amber-500 text-white'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {item.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {item.photo_url && (
                    <img
                      src={item.photo_url}
                      alt={item.title}
                      className="w-full h-36 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                    />
                  )}

                  <div>
                    <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                    <p className="text-xs text-muted mt-0.5">{item.description}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {item.last_seen_zone} • Posted by {item.posted_by_name}
                    </p>
                  </div>

                  {item.status === 'OPEN' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setClaimItem(item);
                        setClaimAnswer('');
                      }}
                      leftIcon={<ShieldCheck className="w-3.5 h-3.5 text-teal-brand" />}
                    >
                      Claim / Verify Ownership
                    </Button>
                  )}

                  {item.status === 'CLAIM_PENDING' && (
                    <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-2">
                      <p className="font-semibold text-amber-900 dark:text-amber-200">
                        Claim by {item.claimer_name}: "{item.claimer_answer}"
                      </p>
                      {canVerifyHandover && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="teal"
                            onClick={() =>
                              campusStore.reviewLostFoundClaim(
                                item.id,
                                'VERIFY_HANDOVER',
                                user?.full_name || 'Warden'
                              )
                            }
                            leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                          >
                            Verify Handover
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() =>
                              campusStore.reviewLostFoundClaim(
                                item.id,
                                'REJECT_CLAIM',
                                user?.full_name || 'Warden'
                              )
                            }
                            leftIcon={<XCircle className="w-3.5 h-3.5" />}
                          >
                            Reject Claim
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {item.status === 'VERIFIED_HANDOVER' && (
                    <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Handed over to {item.claimer_name} (Verified by {item.verified_by_name})
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Notice Detail + Read Receipts Modal */}
      <Modal
        isOpen={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title || ''}
        description={`Published by ${selectedNotice?.author_name} • Target: ${selectedNotice?.target_audience}`}
        maxWidth="lg"
      >
        {selectedNotice && (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
              {selectedNotice.content}
            </p>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="text-xs font-bold flex items-center justify-between">
                <span>Read-Receipt Analytics</span>
                <span className="text-teal-brand">
                  {selectedNotice.read_receipts.length} / {selectedNotice.target_recipient_count} read
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedNotice.read_receipts.map((r) => (
                  <span
                    key={r.user_id}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    ✓ {r.user_name} ({r.role})
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Publish Notice Modal */}
      <Modal
        isOpen={publishOpen}
        onClose={() => setPublishOpen(false)}
        title="Publish Official Campus Notice"
        maxWidth="lg"
      >
        <form onSubmit={handlePublishNotice} className="space-y-3.5">
          <Input label="Notice Title" value={nTitle} onChange={(e) => setNTitle(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Target Audience"
              value={nAudience}
              onChange={(e) => setNAudience(e.target.value as CampusNoticeAudience)}
            >
              <option value="ALL">All Campus</option>
              <option value="STUDENTS">Students</option>
              <option value="HOSTEL_RESIDENTS">Hostel Residents</option>
              <option value="FACULTY">Faculty</option>
              <option value="PARENTS">Parents</option>
            </Select>
            <Select
              label="Priority Tag"
              value={nPriority}
              onChange={(e) => setNPriority(e.target.value as CampusNoticePriority)}
            >
              <option value="GENERAL">General</option>
              <option value="EXAM">Exam</option>
              <option value="HOSTEL">Hostel</option>
              <option value="EVENT">Event</option>
              <option value="URGENT">Urgent</option>
            </Select>
          </div>
          <Textarea label="Notice Body" rows={3} value={nContent} onChange={(e) => setNContent(e.target.value)} required />
          <Input
            label="Attachment Name (Optional)"
            placeholder="e.g. Exam_Circular.pdf"
            value={nAttachment}
            onChange={(e) => setNAttachment(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setPublishOpen(false)}>Cancel</Button>
            <Button type="submit" variant="teal">Publish Notice</Button>
          </div>
        </form>
      </Modal>

      {/* Post Lost/Found Item Modal */}
      <Modal
        isOpen={postLfOpen}
        onClose={() => setPostLfOpen(false)}
        title="Post Lost or Found Item"
        maxWidth="lg"
      >
        <form onSubmit={handlePostLostFound} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <Select label="Report Type" value={lfKind} onChange={(e) => setLfKind(e.target.value as LostFoundKind)}>
              <option value="FOUND">Found Item</option>
              <option value="LOST">Lost Item</option>
            </Select>
            <Select label="Category" value={lfCategory} onChange={(e) => setLfCategory(e.target.value as LostFoundItem['category'])}>
              <option value="Electronics">Electronics</option>
              <option value="ID / Documents">ID / Documents</option>
              <option value="Keys & Wallet">Keys & Wallet</option>
              <option value="Books & Bags">Books & Bags</option>
              <option value="Other">Other</option>
            </Select>
          </div>
          <Input label="Item Title" value={lfTitle} onChange={(e) => setLfTitle(e.target.value)} required />
          <Input label="Last Seen Zone" placeholder="e.g. Central Library 1st Floor" value={lfZone} onChange={(e) => setLfZone(e.target.value)} required />
          <Textarea label="Description" rows={2} value={lfDesc} onChange={(e) => setLfDesc(e.target.value)} required />
          <Input
            label="Security Verification Question"
            placeholder="e.g. What sticker or initials are on the back?"
            value={lfQuestion}
            onChange={(e) => setLfQuestion(e.target.value)}
            required
          />
          <PhotoUpload label="Item Photo (Optional)" value={lfPhoto} onChange={setLfPhoto} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setPostLfOpen(false)}>Cancel</Button>
            <Button type="submit" variant="teal">Publish Item</Button>
          </div>
        </form>
      </Modal>

      {/* Claim Verification Modal */}
      <Modal
        isOpen={Boolean(claimItem)}
        onClose={() => setClaimItem(null)}
        title={`Claim Item: ${claimItem?.title}`}
        description="Answer the verification question so Warden / Welfare staff can approve handover."
        maxWidth="md"
      >
        {claimItem && (
          <form onSubmit={handleSubmitClaim} className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="font-bold block mb-1">Verification Question:</span>
              <span>{claimItem.verification_question}</span>
            </div>
            <Input
              label="Your Answer"
              placeholder="Provide identifying details..."
              value={claimAnswer}
              onChange={(e) => setClaimAnswer(e.target.value)}
              required
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setClaimItem(null)}>Cancel</Button>
              <Button type="submit" variant="teal">Submit Claim</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
