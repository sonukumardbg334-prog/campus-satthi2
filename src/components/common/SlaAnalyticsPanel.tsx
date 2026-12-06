import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from 'recharts';
import { BarChart3, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { campusStore } from '../../lib/store';

interface SlaAnalyticsPanelProps {
  institutionId?: string;
  title?: string;
}

export const SlaAnalyticsPanel: React.FC<SlaAnalyticsPanelProps> = ({
  institutionId,
  title = 'Technician Performance & SLA Analytics',
}) => {
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const techMetrics = campusStore.getTechnicianMetrics(institutionId, categoryFilter);
  const slaBreakdown = campusStore.getSlaCategoryBreakdown(institutionId);
  const categories = ['ALL', ...Array.from(new Set(slaBreakdown.map((b) => b.category)))];

  return (
    <Card className="shadow-sm border-slate-200 dark:border-slate-700">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-brand" /> {title}
            </CardTitle>
            <CardDescription className="text-xs">
              Technician resolution velocity, first-pass approval rate, and SLA compliance by category.
            </CardDescription>
          </div>
          <select
            aria-label="Filter analytics by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-medium"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Technician Assigned vs Resolved */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
            <h4 className="text-xs font-bold text-foreground">Technician Workload & Resolutions</h4>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={techMetrics}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="staff_name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="assigned_count" name="Assigned" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resolved_count" name="Resolved" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="active_load" name="Active Load" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: SLA On-Time vs Breached by Category */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
            <h4 className="text-xs font-bold text-foreground">SLA Compliance by Category</h4>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={slaBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="on_time" name="On-Time" stackId="a" fill="#0D9488" />
                  <Bar dataKey="breached" name="Breached" stackId="a" fill="#EF4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Technician Leaderboard Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-4">Technician</th>
                <th className="py-2.5 px-4 text-center">Assigned</th>
                <th className="py-2.5 px-4 text-center">Resolved</th>
                <th className="py-2.5 px-4 text-center">Active Load</th>
                <th className="py-2.5 px-4 text-center">Avg Resolution</th>
                <th className="py-2.5 px-4 text-center">First-Pass Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {techMetrics.map((t) => (
                <tr key={t.staff_id}>
                  <td className="py-2.5 px-4 font-bold flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    {t.staff_name}
                  </td>
                  <td className="py-2.5 px-4 text-center font-mono">{t.assigned_count}</td>
                  <td className="py-2.5 px-4 text-center font-mono text-emerald-600 font-bold">{t.resolved_count}</td>
                  <td className="py-2.5 px-4 text-center font-mono text-amber-600 font-bold">{t.active_load}</td>
                  <td className="py-2.5 px-4 text-center font-mono">{t.avg_resolution_hours}h</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300 font-bold">
                      {t.first_pass_approval_rate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
