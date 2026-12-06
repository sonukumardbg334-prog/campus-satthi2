import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  IndianRupee,
  Wallet,
} from 'lucide-react';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Input, Select } from '../ui/Input';
import type { FeeCategory, FeeDemand, FeePaymentMethod } from '../../types';

interface FeesAndCollectionLedgerProps {
  institutionId: string;
}

export const FeesAndCollectionLedger: React.FC<FeesAndCollectionLedgerProps> = ({
  institutionId,
}) => {
  const [ledger, setLedger] = useState(() => campusStore.getStudentFeeLedger(institutionId));
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PAID' | 'PARTIAL' | 'PENDING' | 'NO_DUES'>('ALL');

  // Inline Add Fee Record Form State
  const [selectedRoll, setSelectedRoll] = useState('');
  const [category, setCategory] = useState<FeeCategory>('TUITION');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('15000');
  const [dueDate, setDueDate] = useState('2026-12-25');

  // Update Balance Modal State
  const [updatingStudentRoll, setUpdatingStudentRoll] = useState<string | null>(null);
  const [selectedDemandId, setSelectedDemandId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<FeePaymentMethod>('UPI');

  useEffect(() => {
    const sync = () => {
      const next = campusStore.getStudentFeeLedger(institutionId);
      setLedger(next);
      setSelectedRoll((prev) => (prev && next.some((r) => r.student_roll === prev) ? prev : next[0]?.student_roll || ''));
    };
    sync();
    return campusStore.subscribe(sync);
  }, [institutionId]);

  const filteredLedger = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ledger.filter((row) => {
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.student_name.toLowerCase().includes(q) ||
        row.student_roll.toLowerCase().includes(q) ||
        row.department_name.toLowerCase().includes(q)
      );
    });
  }, [ledger, searchQuery, statusFilter]);

  const updatingRow = useMemo(
    () => ledger.find((r) => r.student_roll === updatingStudentRoll) || null,
    [ledger, updatingStudentRoll]
  );

  const handleAddFeeRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoll || !title.trim() || !amount) return;
    const stuRow = ledger.find((r) => r.student_roll === selectedRoll);
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      toast.error('Please enter a valid positive fee amount.');
      return;
    }

    campusStore.createFeeDemand({
      institution_id: institutionId,
      student_id: stuRow?.student_id || 'usr-student',
      student_name: stuRow?.student_name || selectedRoll,
      student_roll: selectedRoll,
      category,
      title: title.trim(),
      amount: numAmount,
      due_date: dueDate,
    });
    toast.success(`Added ₹${numAmount.toLocaleString()} (${category}) fee record for ${stuRow?.student_name || selectedRoll}.`);
    setTitle('');
  };

  const openBalanceModal = (row: (typeof ledger)[number]) => {
    const firstPending = row.demands.find((d) => d.status === 'PENDING');
    setUpdatingStudentRoll(row.student_roll);
    if (firstPending) {
      setSelectedDemandId(firstPending.id);
      const remaining = Math.max(
        0,
        firstPending.amount + campusStore.calculateLateFee(firstPending) - (firstPending.paid_amount ?? 0)
      );
      setPaymentAmount(String(remaining));
    } else {
      setSelectedDemandId('');
      setPaymentAmount('');
    }
  };

  const handleRecordBalanceUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDemandId) return;
    const amt = Number(paymentAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      toast.error('Enter a valid payment amount.');
      return;
    }
    const updated = campusStore.recordFeePayment(selectedDemandId, amt, paymentMethod);
    if (updated) {
      toast.success(
        updated.status === 'PAID'
          ? `Fee fully paid! Receipt ${updated.receipt_no} issued.`
          : `Recorded partial payment of ₹${amt.toLocaleString()}. Balance updated.`
      );
      setUpdatingStudentRoll(null);
    }
  };

  const statusBadge = (status: (typeof ledger)[number]['status']) => {
    switch (status) {
      case 'PAID':
        return 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30';
      case 'PARTIAL':
        return 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30';
      case 'PENDING':
        return 'bg-amber-500/15 text-amber-500 border border-amber-500/30';
      default:
        return 'bg-slate-500/15 text-slate-400 border border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Inline Input Form: Add New Fee Record */}
      <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyan-400" />
            Add New Fee Record
          </CardTitle>
          <CardDescription className="text-xs">
            Assign a new fee demand to any student; totals and balances update dynamically across the ledger.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddFeeRecord} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <div className="md:col-span-2">
              <Select
                label="Student"
                value={selectedRoll}
                onChange={(e) => setSelectedRoll(e.target.value)}
              >
                {ledger.map((row) => (
                  <option key={row.student_roll} value={row.student_roll}>
                    {row.student_name} ({row.student_roll})
                  </option>
                ))}
              </Select>
            </div>
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as FeeCategory)}
            >
              <option value="TUITION">Tuition</option>
              <option value="HOSTEL">Hostel</option>
              <option value="EXAM">Exam</option>
              <option value="LIBRARY">Library</option>
              <option value="TRANSPORT">Transport</option>
            </Select>
            <Input
              label="Title / Description"
              placeholder="e.g., Sem 6 Tuition"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <Input
              label="Amount (₹)"
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <div className="flex gap-2 items-end">
              <Input
                label="Due Date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
              <Button type="submit" variant="teal" className="shrink-0">
                Add Fee
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* All Students Fee & Collection Ledger Table */}
      <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Wallet className="w-4 h-4 text-cyan-400" />
                Student Fee Ledger & Payment Status
              </CardTitle>
              <CardDescription className="text-xs">
                Complete list of students with total payable fees, paid amounts, remaining balances, and status.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student or roll..."
                  className="pl-8 pr-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-foreground"
                />
              </div>
              <select
                aria-label="Filter by payment status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-foreground"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PARTIAL">Partial</option>
                <option value="PAID">Paid</option>
                <option value="NO_DUES">No Dues</option>
              </select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Roll No</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3 text-right">Total Payable</th>
                  <th className="py-2.5 px-3 text-right">Paid</th>
                  <th className="py-2.5 px-3 text-right">Balance Due</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {filteredLedger.map((row) => (
                  <tr key={row.student_roll} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-semibold text-foreground">{row.student_name}</td>
                    <td className="py-2.5 px-3 font-mono text-muted">{row.student_roll}</td>
                    <td className="py-2.5 px-3 text-muted">{row.department_name}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold">
                      ₹{row.totalPayable.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-500 font-semibold">
                      ₹{row.totalPaid.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-500">
                      ₹{row.balanceDue.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadge(row.status)}`}>
                        {row.status === 'PAID' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : row.status === 'PENDING' ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {row.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {row.balanceDue > 0 ? (
                        <Button size="sm" variant="outline" onClick={() => openBalanceModal(row)}>
                          <IndianRupee className="w-3 h-3 mr-1" />
                          Update Balance
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Update Student Balance Modal */}
      <Modal
        isOpen={Boolean(updatingRow)}
        onClose={() => setUpdatingStudentRoll(null)}
        title={updatingRow ? `Update Fee Balance: ${updatingRow.student_name}` : 'Update Balance'}
        description={updatingRow ? `Roll: ${updatingRow.student_roll} • Outstanding: ₹${updatingRow.balanceDue.toLocaleString()}` : ''}
      >
        {updatingRow && (
          <form onSubmit={handleRecordBalanceUpdate} className="space-y-3.5">
            <Select
              label="Select Fee Demand"
              value={selectedDemandId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedDemandId(id);
                const d = updatingRow.demands.find((item: FeeDemand) => item.id === id);
                if (d) {
                  const rem = Math.max(0, d.amount + campusStore.calculateLateFee(d) - (d.paid_amount ?? 0));
                  setPaymentAmount(String(rem));
                }
              }}
            >
              {updatingRow.demands
                .filter((d) => d.status === 'PENDING')
                .map((d) => {
                  const rem = Math.max(0, d.amount + campusStore.calculateLateFee(d) - (d.paid_amount ?? 0));
                  return (
                    <option key={d.id} value={d.id}>
                      {d.title} ({d.category}) — Remaining: ₹{rem.toLocaleString()}
                    </option>
                  );
                })}
            </Select>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Payment Amount (₹)"
                type="number"
                min="1"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                required
              />
              <Select
                label="Payment Mode"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as FeePaymentMethod)}
              >
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="NET_BANKING">Net Banking</option>
              </Select>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setUpdatingStudentRoll(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="teal">
                Record Payment & Update
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
