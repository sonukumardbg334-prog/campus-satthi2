import React, { useState, useEffect } from 'react';
import { MessageCircle, Send, CheckCircle2, Radio } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import type { AlertEventType, ExternalAlertLog, NotificationChannelPreference } from '../../types';

const EVENT_LABELS: Record<AlertEventType, string> = {
  COMPLAINT_ASSIGNED: 'Complaint Assigned',
  RESOLUTION_PROOF_READY: 'Resolution Proof Ready',
  GATE_PASS_APPROVAL: 'Gate Pass Approval',
  LOW_ATTENDANCE_WARNING: 'Low Attendance Warning',
  SLA_ESCALATION: 'SLA Breach Escalation',
  EMERGENCY_SOS: 'Emergency SOS & Broadcasts',
};

export const AlertBridgeModal: React.FC = () => {
  const { user, institution, role } = useAuth();
  const [open, setOpen] = useState(false);
  const instId = institution?.id || user?.institution_id || 'inst-1';

  const [pref, setPref] = useState<NotificationChannelPreference | null>(null);
  const [logs, setLogs] = useState<ExternalAlertLog[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!user) return;
    const update = () => {
      setPref(campusStore.getNotificationChannelPref(user.id, instId, user.full_name, role));
      setLogs(campusStore.getExternalAlertLogs(instId));
    };
    update();
    return campusStore.subscribe(update);
  }, [user, instId, role]);

  if (!user || !pref) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    campusStore.saveNotificationChannelPref(pref);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleTestDispatch = async () => {
    campusStore.saveNotificationChannelPref(pref);
    await campusStore.dispatchExternalAlert({
      institutionId: instId,
      recipientUserId: user.id,
      recipientName: user.full_name,
      eventType: 'COMPLAINT_ASSIGNED',
      messageText: `[CampusSaathi Test Alert] Instant alerts active for ${user.full_name} (${role.replace('_', ' ')}).`,
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative p-2 rounded-lg text-[var(--page-foreground)] hover:bg-white/10 transition-colors"
        title="WhatsApp & Telegram Alert Bridge"
        aria-label="Open WhatsApp and Telegram Alert Bridge"
      >
        <MessageCircle className="w-4 h-4 text-emerald-400" />
        {logs.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-500 text-white text-[9px] font-bold flex items-center justify-center">
            {Math.min(9, logs.length)}
          </span>
        )}
      </button>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="WhatsApp / Telegram Alert Bridge"
        description="Configure external instant alerts and inspect the live Outbox Message Preview."
        maxWidth="2xl"
      >
        <div className="space-y-5">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <label className="flex items-center justify-between text-xs font-bold">
                  <span>WhatsApp Alerts</span>
                  <input
                    type="checkbox"
                    checked={pref.whatsapp_enabled}
                    onChange={(e) => setPref({ ...pref, whatsapp_enabled: e.target.checked })}
                  />
                </label>
                <Input
                  label="WhatsApp Phone"
                  placeholder="+91 98765 43210"
                  value={pref.whatsapp_phone || ''}
                  onChange={(e) => setPref({ ...pref, whatsapp_phone: e.target.value })}
                />
              </div>

              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <label className="flex items-center justify-between text-xs font-bold">
                  <span>Telegram Bot Alerts</span>
                  <input
                    type="checkbox"
                    checked={pref.telegram_enabled}
                    onChange={(e) => setPref({ ...pref, telegram_enabled: e.target.checked })}
                  />
                </label>
                <Input
                  label="Telegram Chat ID / Handle"
                  placeholder="@username or 551920441"
                  value={pref.telegram_chat_id || ''}
                  onChange={(e) => setPref({ ...pref, telegram_chat_id: e.target.value })}
                />
              </div>
            </div>

            {/* Event Toggles */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-2">
                Alert Triggers
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(Object.keys(EVENT_LABELS) as AlertEventType[]).map((ev) => (
                  <label key={ev} className="flex items-center gap-2 text-xs cursor-pointer">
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
                    <span>{EVENT_LABELS[ev]}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {savedNotice ? (
                <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Preferences saved
                </span>
              ) : (
                <span className="text-[11px] text-muted">
                  Uses live webhook/bot token if configured, or Demo Outbox offline.
                </span>
              )}
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleTestDispatch()}
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                >
                  Send Test Alert
                </Button>
                <Button type="submit" size="sm" variant="teal">
                  Save Channel Settings
                </Button>
              </div>
            </div>
          </form>

          {/* Outbox Message Preview */}
          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-600" /> Outbox Message Preview ({logs.length})
              </span>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.channel === 'WHATSAPP'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {log.channel}
                      </span>
                      <span className="font-semibold">{log.recipient_name}</span>
                      <span className="font-mono text-[10px] text-muted">({log.destination})</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold">
                      {log.delivery_mode === 'LIVE_WEBHOOK' ? 'Live Webhook' : 'Demo Outbox'}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 font-medium">{log.message_text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};
