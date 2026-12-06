import React, { useState } from 'react';
import { FileSpreadsheet, FileJson, Printer, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { campusStore } from '../../lib/store';
import type { ComplianceReportMeta } from '../../types';

interface ComplianceExportPanelProps {
  institutionId: string;
  actorName: string;
}

export const ComplianceExportPanel: React.FC<ComplianceExportPanelProps> = ({
  institutionId,
  actorName,
}) => {
  const [lastReport, setLastReport] = useState<ComplianceReportMeta | null>(null);

  const triggerDownload = (
    reportType: ComplianceReportMeta['report_type'],
    format: 'CSV' | 'JSON'
  ) => {
    const result = campusStore.generateComplianceExport(
      institutionId,
      reportType,
      actorName,
      format
    );
    setLastReport(result.meta);
    const mime = format === 'JSON' ? 'application/json' : 'text/csv;charset=utf-8;';
    const blob = new Blob([result.content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="shadow-sm border-slate-200 dark:border-slate-700">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-brand" /> Automated Compliance & Audit Report Exporter
            </CardTitle>
            <CardDescription className="text-xs">
              1-click regulatory exports with institution metadata, generation timestamp, and immutable audit snapshots.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.print()}
            leftIcon={<Printer className="w-3.5 h-3.5" />}
          >
            Print / PDF View
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5">
            <h4 className="text-xs font-bold">Grievance & SLA Resolution</h4>
            <p className="text-[11px] text-muted">
              All grievances, priority SLA targets, escalation levels, and resolution statuses.
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="teal"
                onClick={() => triggerDownload('GRIEVANCE_SLA', 'CSV')}
                leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
              >
                CSV
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => triggerDownload('GRIEVANCE_SLA', 'JSON')}
                leftIcon={<FileJson className="w-3.5 h-3.5" />}
              >
                JSON
              </Button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5">
            <h4 className="text-xs font-bold">Attendance & 75% Cutoff Alerts</h4>
            <p className="text-[11px] text-muted">
              Student attendance percentages and statutory below-75% shortage flags.
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="teal"
                onClick={() => triggerDownload('ATTENDANCE_ALERTS', 'CSV')}
                leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
              >
                CSV
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => triggerDownload('ATTENDANCE_ALERTS', 'JSON')}
                leftIcon={<FileJson className="w-3.5 h-3.5" />}
              >
                JSON
              </Button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5">
            <h4 className="text-xs font-bold">Security & Audit Log Snapshot</h4>
            <p className="text-[11px] text-muted">
              Immutable administrative actions, SLA escalations, and student/tenant audit logs.
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="teal"
                onClick={() => triggerDownload('AUDIT_SNAPSHOT', 'CSV')}
                leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
              >
                CSV
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => triggerDownload('AUDIT_SNAPSHOT', 'JSON')}
                leftIcon={<FileJson className="w-3.5 h-3.5" />}
              >
                JSON
              </Button>
            </div>
          </div>
        </div>

        {lastReport && (
          <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              ✓ Exported <strong>{lastReport.report_type}</strong> ({lastReport.format}) •{' '}
              {lastReport.record_count} records • ID: <span className="font-mono">{lastReport.report_id}</span>
            </span>
            <span className="text-[11px] opacity-80">
              Generated by {lastReport.generated_by} at {new Date(lastReport.generated_at).toLocaleTimeString()}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
