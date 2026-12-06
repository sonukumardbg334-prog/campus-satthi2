import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCheck,
  X,
  Clock,
  ExternalLink,
  Settings,
  Radio,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import type {
  AlertEventType,
  ExternalAlertLog,
  Notification as CampusNotification,
  NotificationChannelPreference,
} from '../../types';
import { useNavigate } from 'react-router-dom';

const EVENT_LABELS: Record<AlertEventType, string> = {
  COMPLAINT_ASSIGNED: 'Grievance status & assignment',
  RESOLUTION_PROOF_READY: 'Resolution proof uploaded',
  GATE_PASS_APPROVAL: 'Gate pass approval / check-out',
  LOW_ATTENDANCE_WARNING: 'Low attendance (<75%) & absence',
  SLA_ESCALATION: 'SLA breach escalation',
  EMERGENCY_SOS: 'Emergency SOS & urgent broadcasts',
};

export const NotificationDrawer: React.FC = () => {
  const { user, institution, role } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'INBOX' | 'OUTBOX' | 'PREFS'>('INBOX');
  const [notifications, setNotifications] = useState<CampusNotification[]>([]);
  const [outboxLogs, setOutboxLogs] = useState<ExternalAlertLog[]>([]);
  const [pref, setPref] = useState<NotificationChannelPreference | null>(null);
  const [pushPerm, setPushPerm] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [savedToast, setSavedToast] = useState(false);
  const navigate = useNavigate();

  const instId = institution?.id || user?.institution_id || 'inst-1';

  useEffect(() => {
    if (!user) return;
    const update = () => {
      setNotifications(campusStore.getNotifications(user.id));
      setOutboxLogs(campusStore.getExternalAlertLogs(instId));
      setPref(campusStore.getNotificationChannelPref(user.id, instId, user.full_name, role));
    };
    update();
    return campusStore.subscribe(update);
  }, [user, instId, role]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkAllRead = () => {
    if (user) campusStore.markAllNotificationsRead(user.id);
  };

  const handleClickItem = (n: CampusNotification) => {
    campusStore.markNotificationRead(n.id);
    setIsOpen(false);
    if (user?.role === 'warden') navigate('/app/warden');
    else if (user?.role === 'student') navigate('/app/student');
    else if (user?.role === 'maintenance') navigate('/app/maintenance');
    else if (user?.role === 'parent') navigate('/app/parent');
    else if (user?.role === 'institution_admin') navigate('/app/admin');
  };

  const handleRequestWebPush = async () => {
    if (typeof Notification === 'undefined') return;
    const res = await Notification.requestPermission();
    setPushPerm(res);
    if (res === 'granted' && pref) {
      campusStore.saveNotificationChannelPref({ ...pref, web_push_enabled: true });
    }
  };

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pref) return;
    campusStore.saveNotificationChannelPref(pref);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handleTestAlert = async () => {
    if (!user || !pref) return;
    campusStore.saveNotificationChannelPref(pref);
    await campusStore.dispatchExternalAlert({
      institutionId: instId,
      recipientUserId: user.id,
      recipientName: user.full_name,
      eventType: 'GATE_PASS_APPROVAL',
      messageText: `[CampusSaathi Test] Multi-channel alert active for ${user.full_name}. Quick action: /app/${role}`,
    });
    setDrawerTab('OUTBOX');
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="relative p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors focus:outline-none"
        title="Multi-Channel Notification Center"
        aria-label="Open Notification Center"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" onClick={() => setIsOpen(false)} />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-white/15 flex flex-col text-slate-900 dark:text-white">
              {/* Header */}
              <div className="p-4 border-b border-slate-200 dark:border-white/10 space-y-3 bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-500/10 dark:bg-blue-500/20 rounded-xl text-blue-600 dark:text-cyan-400">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--page-foreground)]">Notification Center</h3>
                      <p className="text-[11px] text-[var(--muted-foreground)]">
                        {unreadCount} unread • {outboxLogs.length} external dispatches
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {drawerTab === 'INBOX' && unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline font-semibold flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark read
                      </button>
                    )}
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200/50 dark:hover:bg-white/10"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Drawer Tabs */}
                <div className="grid grid-cols-3 gap-1.5 bg-slate-200/70 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setDrawerTab('INBOX')}
                    className={`py-1.5 rounded-lg transition ${
                      drawerTab === 'INBOX' ? 'bg-white dark:bg-slate-900 shadow-xs text-teal-brand' : 'text-muted'
                    }`}
                  >
                    Inbox ({unreadCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('OUTBOX')}
                    className={`py-1.5 rounded-lg transition flex items-center justify-center gap-1 ${
                      drawerTab === 'OUTBOX' ? 'bg-white dark:bg-slate-900 shadow-xs text-teal-brand' : 'text-muted'
                    }`}
                  >
                    <Radio className="w-3 h-3" /> Outbox ({outboxLogs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('PREFS')}
                    className={`py-1.5 rounded-lg transition flex items-center justify-center gap-1 ${
                      drawerTab === 'PREFS' ? 'bg-white dark:bg-slate-900 shadow-xs text-teal-brand' : 'text-muted'
                    }`}
                  >
                    <Settings className="w-3 h-3" /> Preferences
                  </button>
                </div>
              </div>

              {/* Tab 1: Inbox */}
              {drawerTab === 'INBOX' && (
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {notifications.length === 0 ? (
                    <div className="py-12 text-center text-[var(--muted-foreground)] text-xs">
                      No notifications right now.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleClickItem(n)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition-all hover:shadow-xs ${
                          !n.is_read
                            ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-200 dark:border-blue-500/30 text-slate-900 dark:text-white'
                            : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-[var(--page-foreground)] flex items-center gap-1.5">
                            {!n.is_read && <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />}
                            {n.title}
                          </span>
                          <span className="text-[10px] text-[var(--muted-foreground)] shrink-0 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Just now
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">{n.message}</p>
                        <div className="mt-2 flex items-center justify-end text-[10px] text-cyan-600 dark:text-cyan-400 font-semibold gap-1">
                          <span>View in Portal</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: External Outbox (WhatsApp & Telegram Simulator) */}
              {drawerTab === 'OUTBOX' && (
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {outboxLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.channel === 'WHATSAPP'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {log.channel}
                        </span>
                        <span className="text-[10px] font-mono text-muted">{log.destination}</span>
                      </div>
                      <p className="font-semibold text-[11px] text-slate-900 dark:text-white">
                        To: {log.recipient_name} • {log.event_type.replace(/_/g, ' ')}
                      </p>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300">{log.message_text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 3: Multi-Channel Preferences */}
              {drawerTab === 'PREFS' && pref && (
                <form onSubmit={handleSavePrefs} className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                      Active Alert Channels
                    </span>
                    <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                      <span className="font-semibold">In-App Toast & Inbox</span>
                      <input
                        type="checkbox"
                        checked={pref.in_app_enabled !== false}
                        onChange={(e) => setPref({ ...pref, in_app_enabled: e.target.checked })}
                      />
                    </label>
                    <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div>
                        <span className="font-semibold block">Browser Web Push</span>
                        <span className="text-[10px] text-muted">Permission: {pushPerm}</span>
                      </div>
                      {pushPerm === 'granted' ? (
                        <input
                          type="checkbox"
                          checked={Boolean(pref.web_push_enabled)}
                          onChange={(e) => setPref({ ...pref, web_push_enabled: e.target.checked })}
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleRequestWebPush()}
                          className="px-2.5 py-1 rounded-lg bg-teal-brand text-white text-[11px] font-bold"
                        >
                          Enable Push
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                      WhatsApp & Telegram Bot
                    </span>
                    <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                      <label className="flex items-center justify-between font-semibold">
                        <span>WhatsApp Alerts</span>
                        <input
                          type="checkbox"
                          checked={pref.whatsapp_enabled}
                          onChange={(e) => setPref({ ...pref, whatsapp_enabled: e.target.checked })}
                        />
                      </label>
                      <input
                        type="text"
                        placeholder="+91 98765 43210"
                        value={pref.whatsapp_phone || ''}
                        onChange={(e) => setPref({ ...pref, whatsapp_phone: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                      <label className="flex items-center justify-between font-semibold">
                        <span>Telegram Bot Alerts</span>
                        <input
                          type="checkbox"
                          checked={pref.telegram_enabled}
                          onChange={(e) => setPref({ ...pref, telegram_enabled: e.target.checked })}
                        />
                      </label>
                      <input
                        type="text"
                        placeholder="@username or Chat ID"
                        value={pref.telegram_chat_id || ''}
                        onChange={(e) => setPref({ ...pref, telegram_chat_id: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                      Event Triggers
                    </span>
                    {(Object.keys(EVENT_LABELS) as AlertEventType[]).map((ev) => (
                      <label key={ev} className="flex items-center justify-between py-1">
                        <span>{EVENT_LABELS[ev]}</span>
                        <input
                          type="checkbox"
                          checked={Boolean(pref.events[ev])}
                          onChange={(e) =>
                            setPref({
                              ...pref,
                              events: { ...pref.events, [ev]: e.target.checked },
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>

                  {savedToast && (
                    <p className="text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Preferences saved!
                    </p>
                  )}

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => void handleTestAlert()}
                      className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-600 font-bold flex items-center justify-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> Send Test
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-xl bg-teal-brand text-white font-bold"
                    >
                      Save Preferences
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
