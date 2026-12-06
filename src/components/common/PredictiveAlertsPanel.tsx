import React from 'react';
import { AlertTriangle, Wrench, ShieldAlert, CheckCircle2, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import type { PredictiveMaintenanceAlert } from '../../types';

interface PredictiveAlertsPanelProps {
  alerts: PredictiveMaintenanceAlert[];
  title?: string;
}

export const PredictiveAlertsPanel: React.FC<PredictiveAlertsPanelProps> = ({
  alerts,
  title = 'Predictive Maintenance Alerts',
}) => {
  return (
    <Card className="border-amber-200/80 dark:border-amber-700/40 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              <AlertTriangle className="w-3.5 h-3.5" /> AI Hotspot & Repeat-Failure Analyzer
            </div>
            <CardTitle className="text-base font-bold mt-0.5">{title}</CardTitle>
            <CardDescription className="text-xs">
              Detects repeat-failure locations (3+ similar complaints in a 30-day rolling window) for preventive inspection.
            </CardDescription>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              alerts.length > 0
                ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
            }`}
          >
            {alerts.length > 0 ? `${alerts.length} Hotspot${alerts.length > 1 ? 's' : ''} Flagged` : 'No Hotspots'}
          </span>
        </div>
      </CardHeader>

      <CardContent>
        {alerts.length === 0 ? (
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/40 flex items-center gap-3 text-xs text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              All blocks and floors are operating normally — no repeat-failure clusters (3+ similar issues) detected in the last 30 days.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {alerts.map((alert) => {
              const isCritical = alert.severity === 'CRITICAL';
              return (
                <div
                  key={alert.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isCritical
                      ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60'
                      : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                      {isCritical ? (
                        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      ) : (
                        <Wrench className="w-4 h-4 text-amber-600 shrink-0" />
                      )}
                      <span>{alert.category}</span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                        isCritical
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-600 text-white'
                      }`}
                    >
                      {alert.severity} • {alert.incident_count}x / {alert.window_days}d
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 font-medium mt-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    <span>
                      {[alert.building, alert.block, alert.floor].filter(Boolean).join(' • ')}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {alert.recommendation}
                  </p>

                  {alert.recent_complaint_refs.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {alert.recent_complaint_refs.map((ref) => (
                        <span
                          key={ref}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                        >
                          {ref}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
