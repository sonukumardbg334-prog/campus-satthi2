import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';
import { verifyResolutionImage } from '../../lib/store';
import type { ImageVerificationResult } from '../../types';

interface ResolutionVerificationPanelProps {
  problemPhotoUrl?: string;
  resolutionPhotoUrl?: string;
  category?: string;
  title?: string;
  resolutionNotes?: string;
  compact?: boolean;
}

export const ResolutionVerificationPanel: React.FC<ResolutionVerificationPanelProps> = ({
  problemPhotoUrl,
  resolutionPhotoUrl,
  category,
  title,
  resolutionNotes,
  compact = false,
}) => {
  const [result, setResult] = useState<ImageVerificationResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const runVerification = async () => {
    setIsChecking(true);
    try {
      const res = await verifyResolutionImage({
        problemPhotoUrl,
        resolutionPhotoUrl,
        category,
        title,
        resolutionNotes,
      });
      setResult(res);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    void runVerification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problemPhotoUrl, resolutionPhotoUrl, category, title, resolutionNotes]);

  const badgeStyle =
    result?.status === 'Likely Resolved'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700/60'
      : result?.status === 'Mismatch Detected'
      ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-700/60'
      : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700/60';

  const StatusIcon =
    result?.status === 'Likely Resolved'
      ? CheckCircle2
      : result?.status === 'Mismatch Detected'
      ? ShieldAlert
      : AlertTriangle;

  return (
    <div className="space-y-3">
      {/* Side-by-Side Before vs. After Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 text-center">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-2">
            Before (Problem Photo)
          </span>
          {problemPhotoUrl ? (
            <img
              src={problemPhotoUrl}
              alt="Before problem"
              className={`w-full ${compact ? 'h-32' : 'h-44'} object-cover rounded-lg border border-slate-300 dark:border-slate-600`}
            />
          ) : (
            <div
              className={`${compact ? 'h-32' : 'h-44'} rounded-lg bg-slate-200/50 dark:bg-slate-800/60 flex items-center justify-center text-xs text-muted`}
            >
              No original photo
            </div>
          )}
        </div>

        <div className="p-3 bg-teal-50/50 dark:bg-teal-950/30 rounded-xl border border-teal-200 dark:border-teal-700/60 text-center">
          <span className="text-xs font-bold text-teal-900 dark:text-teal-200 mb-2 flex items-center justify-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-teal-brand" /> After (Resolution Proof)
          </span>
          {resolutionPhotoUrl ? (
            <img
              src={resolutionPhotoUrl}
              alt="After resolution proof"
              className={`w-full ${compact ? 'h-32' : 'h-44'} object-cover rounded-lg border-2 border-teal-brand shadow-sm`}
            />
          ) : (
            <div
              className={`${compact ? 'h-32' : 'h-44'} rounded-lg bg-teal-100/50 dark:bg-teal-900/30 flex items-center justify-center text-xs text-teal-800 dark:text-teal-300`}
            >
              No proof photo uploaded
            </div>
          )}
        </div>
      </div>

      {/* AI Verification Result Banner */}
      <div className={`p-3.5 rounded-xl border ${badgeStyle} transition-all`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wider">
              AI Verification Check
            </span>
            {result && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/80 dark:bg-slate-900/70 border border-current/20">
                <StatusIcon className="w-3.5 h-3.5" />
                {result.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {result && (
              <span className="text-xs font-extrabold tabular-nums">
                Confidence: {result.confidence}%
              </span>
            )}
            <button
              type="button"
              onClick={() => void runVerification()}
              disabled={isChecking}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-white/70 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 border border-current/15 transition"
              title="Re-run AI Verification"
            >
              <RefreshCw className={`w-3 h-3 ${isChecking ? 'animate-spin' : ''}`} />
              {isChecking ? 'Checking...' : 'Re-check'}
            </button>
          </div>
        </div>

        <p className="text-xs mt-1.5 leading-relaxed opacity-90">
          {isChecking
            ? 'Analyzing before and after photographic evidence...'
            : result?.reason || 'Ready to verify resolution proof.'}
        </p>
      </div>
    </div>
  );
};
