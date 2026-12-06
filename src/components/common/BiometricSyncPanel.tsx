import React, { useState } from 'react';
import { Fingerprint, Upload, CheckCircle2, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { campusStore } from '../../lib/store';
import { DEMO_BIOMETRIC_CSV_SAMPLES } from '../../lib/mockData';
import type { BiometricImportRow } from '../../types';

interface BiometricSyncPanelProps {
  institutionId: string;
  actorName: string;
}

export const BiometricSyncPanel: React.FC<BiometricSyncPanelProps> = ({
  institutionId,
  actorName,
}) => {
  const [csvText, setCsvText] = useState('');
  const [previewRows, setPreviewRows] = useState<BiometricImportRow[]>([]);
  const [syncResult, setSyncResult] = useState<{ importedCount: number; skippedCount: number } | null>(null);

  const handleLoadSample = () => {
    const sample =
      DEMO_BIOMETRIC_CSV_SAMPLES[institutionId] || DEMO_BIOMETRIC_CSV_SAMPLES['inst-1'];
    setCsvText(sample);
    setPreviewRows(campusStore.parseBiometricCsv(institutionId, sample));
    setSyncResult(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setCsvText(text);
      setPreviewRows(campusStore.parseBiometricCsv(institutionId, text));
      setSyncResult(null);
    };
    reader.readAsText(file);
  };

  const handleValidate = () => {
    setPreviewRows(campusStore.parseBiometricCsv(institutionId, csvText));
    setSyncResult(null);
  };

  const handleCommit = () => {
    const res = campusStore.commitBiometricImport(institutionId, previewRows, actorName);
    setSyncResult(res);
    setPreviewRows(campusStore.parseBiometricCsv(institutionId, csvText));
  };

  const validCount = previewRows.filter((r) => r.valid && !r.is_duplicate).length;

  return (
    <Card className="shadow-sm border-slate-200 dark:border-slate-700">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-teal-brand" /> Biometric / RFID Attendance & ERP CSV Sync
            </CardTitle>
            <CardDescription className="text-xs">
              Import punch logs (`student_roll_no,date,session_label,status`) with conflict/duplicate validation & 1-click merge.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleLoadSample}
              leftIcon={<FileSpreadsheet className="w-3.5 h-3.5 text-teal-brand" />}
            >
              Load Sample Biometric CSV
            </Button>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload CSV</span>
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <textarea
          rows={4}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="student_roll_no,date,session_label,status&#10;22CS104,2026-12-04,Morning CS-601 Lab,PRESENT"
          className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-mono"
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleValidate}
            disabled={!csvText.trim()}
          >
            Validate & Preview Rows
          </Button>
          <Button
            type="button"
            size="sm"
            variant="teal"
            onClick={handleCommit}
            disabled={validCount === 0}
          >
            Merge {validCount} Valid Punch(es) into Live Attendance
          </Button>
        </div>

        {syncResult && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Synced <strong>{syncResult.importedCount}</strong> biometric/RFID attendance record(s) ({syncResult.skippedCount} skipped/duplicates).
            </span>
          </div>
        )}

        {previewRows.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-2 px-3">Row</th>
                  <th className="py-2 px-3">Roll No</th>
                  <th className="py-2 px-3">Student</th>
                  <th className="py-2 px-3">Date & Session</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {previewRows.map((r) => (
                  <tr key={r.row_number}>
                    <td className="py-2 px-3 font-mono">{r.row_number}</td>
                    <td className="py-2 px-3 font-mono font-bold">{r.student_roll_no}</td>
                    <td className="py-2 px-3">{r.student_name || '—'}</td>
                    <td className="py-2 px-3">
                      {r.date} • {r.session_label}
                    </td>
                    <td className="py-2 px-3 font-bold">{r.status}</td>
                    <td className="py-2 px-3">
                      {r.valid ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5" /> {r.error}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
