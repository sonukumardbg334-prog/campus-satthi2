import React, { useState, useEffect } from 'react';
import { UtensilsCrossed, Download, Leaf, Trash2, Calendar, IndianRupee } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { campusStore } from '../../lib/store';
import type { MealSkipRecord, MealType, UserProfile } from '../../types';

interface MealSkipRebatePanelProps {
  mode: 'student' | 'manager';
  institutionId: string;
  user?: UserProfile | null;
}

export const MealSkipRebatePanel: React.FC<MealSkipRebatePanelProps> = ({
  mode,
  institutionId,
  user,
}) => {
  const [skips, setSkips] = useState<MealSkipRecord[]>([]);
  const [mealDate, setMealDate] = useState('2026-12-05');
  const [mealType, setMealType] = useState<MealType>('LUNCH');
  const [bypassCutoff, setBypassCutoff] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      setSkips(
        campusStore.getMealSkips(
          institutionId,
          mode === 'student' ? user?.id : undefined
        )
      );
    };
    update();
    return campusStore.subscribe(update);
  }, [institutionId, mode, user?.id]);

  const handleSkipMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);
    try {
      campusStore.skipMeal({
        institution_id: institutionId,
        student_id: user.id,
        student_name: user.full_name,
        student_roll: '22CS104',
        meal_date: mealDate,
        meal_type: mealType,
        bypassCutoff,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not skip meal.');
    }
  };

  const handleExportRebates = () => {
    const csv = campusStore.exportMealRebatesToCSV(institutionId);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mess_rebates_${institutionId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (mode === 'student') {
    const totalRebate = skips.reduce((acc, s) => acc + s.rebate_amount, 0);
    return (
      <Card className="border-teal-200/80 dark:border-teal-800/50 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Leaf className="w-4 h-4 text-teal-brand" /> Meal Skip & Mess Rebate Tracker
              </CardTitle>
              <CardDescription className="text-xs">
                Mark upcoming meals as skipped (4h prior cutoff) to reduce food waste & earn mess bill rebates.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300 border border-teal-200">
                Skipped: {skips.length} meals
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 inline-flex items-center gap-0.5">
                <IndianRupee className="w-3 h-3" /> {totalRebate} Rebate Credit
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleSkipMeal} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-bold mb-1">Meal Date</label>
                <input
                  type="date"
                  value={mealDate}
                  onChange={(e) => setMealDate(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Meal Slot</label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as MealType)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                >
                  <option value="BREAKFAST">Breakfast (₹45 rebate)</option>
                  <option value="LUNCH">Lunch (₹75 rebate)</option>
                  <option value="SNACKS">Evening Snacks (₹30 rebate)</option>
                  <option value="DINNER">Dinner (₹75 rebate)</option>
                </select>
              </div>

              <Button type="submit" variant="teal" size="sm">
                Skip Meal & Claim Rebate
              </Button>
            </div>

            <label className="inline-flex items-center gap-2 text-[11px] text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={bypassCutoff}
                onChange={(e) => setBypassCutoff(e.target.checked)}
              />
              <span>Demo Bypass Cutoff (allows skipping any date/slot for evaluation)</span>
            </label>

            {errorMsg && <p className="text-xs text-rose-600 font-semibold">{errorMsg}</p>}
          </form>

          {skips.length > 0 && (
            <div className="space-y-2">
              {skips.map((s) => (
                <div
                  key={s.id}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-teal-brand" />
                    <span className="font-mono font-bold">{s.meal_date}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-[10px]">
                      {s.meal_type}
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                      +₹{s.rebate_amount} credit
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => campusStore.cancelMealSkip(s.id)}
                    className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    title="Cancel meal skip"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Manager Mode: Expected Headcount Dashboard
  const summary = campusStore.getMessHeadcountSummary(institutionId, mealDate);

  return (
    <Card className="border-teal-200/80 dark:border-teal-800/50 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-teal-brand" /> Expected Headcount & Meal Rebate Dashboard
            </CardTitle>
            <CardDescription className="text-xs">
              Live headcount (`Total Hostel Residents - Skipped`) and food waste reduction summary.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={mealDate}
              onChange={(e) => setMealDate(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportRebates}
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              Export Rebate CSV
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {(['BREAKFAST', 'LUNCH', 'SNACKS', 'DINNER'] as MealType[]).map((m) => {
            const info = summary.byMeal[m];
            return (
              <div
                key={m}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-brand">
                  {m}
                </span>
                <div className="text-xl font-extrabold text-foreground mt-1">
                  {info.expected} <span className="text-xs font-normal text-muted">/ {summary.totalHostelResidents}</span>
                </div>
                <p className="text-[11px] text-muted mt-0.5">
                  Skipped: <strong>{info.skipped}</strong> • Rebate: ₹{info.rebateTotal}
                </p>
              </div>
            );
          })}
        </div>

        <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900 dark:text-emerald-200">
          <span className="font-semibold flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-emerald-600" />
            Estimated Food Waste Saved on {mealDate}: <strong>{summary.estimatedWasteSavedKg} kg</strong>
          </span>
          <span className="font-bold">Total Daily Rebate Credits: ₹{summary.totalRebateInr}</span>
        </div>
      </CardContent>
    </Card>
  );
};
