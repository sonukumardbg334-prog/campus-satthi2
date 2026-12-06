import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  Plus,
  IndianRupee,
  Download,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { campusStore } from '../../lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Input';
import { CollegeBackground } from '../../components/common/CollegeBackground';
import { FeesAndCollectionLedger } from '../../components/common/FeesAndCollectionLedger';
import type { FeeCategory, FeeDemand, FeePaymentMethod } from '../../types';

export const FeesPage: React.FC = () => {
  const { user, institution, role } = useAuth();
  const instId = institution?.id || user?.institution_id || 'inst-1';
  const isAdmin = role === 'institution_admin' || role === 'platform_admin';

  const [fees, setFees] = useState<FeeDemand[]>([]);
  const [payingFee, setPayingFee] = useState<FeeDemand | null>(null);
  const [payMethod, setPayMethod] = useState<FeePaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('amanpreet@oksbi');
  const [cardLast4, setCardLast4] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [receiptFee, setReceiptFee] = useState<FeeDemand | null>(null);

  // Admin Create Fee Demand Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [studentRoll, setStudentRoll] = useState('22CS104');
  const [studentName, setStudentName] = useState('Amanpreet Kaur');
  const [category, setCategory] = useState<FeeCategory>('TUITION');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('15000');
  const [dueDate, setDueDate] = useState('2026-12-25');

  useEffect(() => {
    const update = () => {
      if (isAdmin) {
        setFees(campusStore.getFeeDemands(instId));
      } else {
        const matched = campusStore
          .getStudents(instId)
          .find((s) => s.user_id === user?.id || s.email === user?.email);
        const list = campusStore.getFeeDemands(instId, matched?.roll_no || user?.id);
        setFees(list.length > 0 ? list : campusStore.getFeeDemands(instId));
      }
    };
    update();
    return campusStore.subscribe(update);
  }, [instId, isAdmin, user]);

  const stats = campusStore.getFeeCollectionStats(instId);

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingFee) return;
    setIsProcessing(true);
    await new Promise((r) => setTimeout(r, 700));
    const paid = campusStore.payFeeDemand(payingFee.id, payMethod);
    setIsProcessing(false);
    setPayingFee(null);
    if (paid) {
      toast.success(`Payment successful! Receipt ${paid.receipt_no} generated.`);
      setReceiptFee(paid);
    }
  };

  const handleCreateDemand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;
    const stu = campusStore.getStudentByRoll(instId, studentRoll);
    campusStore.createFeeDemand({
      institution_id: instId,
      student_id: stu?.user_id || 'usr-student',
      student_name: stu?.full_name || studentName,
      student_roll: stu?.roll_no || studentRoll,
      category,
      title,
      amount: Number(amount),
      due_date: dueDate,
    });
    toast.success(`Fee demand assigned to ${stu?.full_name || studentRoll}`);
    setCreateOpen(false);
    setTitle('');
  };

  const handleDownloadReceipt = (f: FeeDemand) => {
    const text = [
      '========================================',
      '       CAMPUSSAATHI FEE RECEIPT         ',
      '========================================',
      `Receipt No    : ${f.receipt_no}`,
      `Transaction ID: ${f.transaction_id}`,
      `Student Name  : ${f.student_name} (${f.student_roll})`,
      `Category      : ${f.category}`,
      `Description   : ${f.title}`,
      `Base Amount   : INR ${f.amount}`,
      `Late Fee      : INR ${f.late_fee_paid || 0}`,
      `Total Paid    : INR ${f.paid_amount || f.amount}`,
      `Payment Mode  : ${f.payment_method}`,
      `Paid At       : ${f.paid_at}`,
      '========================================',
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${f.receipt_no || f.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <CollegeBackground
        variant="hero"
        overlayOpacity="medium"
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-xs font-semibold">
            <CreditCard className="w-3.5 h-3.5" /> Smart Fee Payment Gateway
          </div>
          <h1 className="text-2xl font-extrabold mt-1 text-white">
            {isAdmin ? 'Institution Fee Collection & Demands' : 'Student Fee Portal & Receipts'}
          </h1>
          <p className="text-xs text-slate-200">
            {isAdmin
              ? 'Assign Tuition, Hostel & Exam fee demands and monitor real-time collection.'
              : 'View pending dues, automatic late fee calculation, pay via UPI/Card, and download digital receipts.'}
          </p>
        </div>

        {isAdmin && (
          <Button
            size="sm"
            variant="teal"
            onClick={() => setCreateOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Assign Fee Demand
          </Button>
        )}
      </CollegeBackground>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardContent className="p-4">
            <span className="text-xs text-muted font-medium">Total Demanded</span>
            <div className="text-2xl font-extrabold mt-1 flex items-center gap-0.5">
              <IndianRupee className="w-5 h-5 text-blue-500" />
              {stats.totalDemanded.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardContent className="p-4">
            <span className="text-xs text-muted font-medium">Collected</span>
            <div className="text-2xl font-extrabold text-emerald-500 mt-1 flex items-center gap-0.5">
              <IndianRupee className="w-5 h-5" />
              {stats.totalCollected.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardContent className="p-4">
            <span className="text-xs text-muted font-medium">Pending Dues</span>
            <div className="text-2xl font-extrabold text-amber-500 mt-1 flex items-center gap-0.5">
              <IndianRupee className="w-5 h-5" />
              {stats.totalPending.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90">
          <CardContent className="p-4">
            <span className="text-xs text-muted font-medium">Collection Rate</span>
            <div className="text-2xl font-extrabold text-cyan-500 mt-1">{stats.collectionRate}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Admin All-Students Fees & Collection Ledger */}
      {isAdmin && <FeesAndCollectionLedger institutionId={instId} />}

      {/* Fee Demands List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fees.map((fee) => {
          const lateFee = campusStore.calculateLateFee(fee);
          const totalPayable = fee.amount + lateFee;
          const isPaid = fee.status === 'PAID';

          return (
            <Card
              key={fee.id}
              className="border-slate-300 dark:border-white/15 bg-white/95 dark:bg-slate-900/90"
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-cyan-300">
                    {fee.category} FEE
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      isPaid
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                        : lateFee > 0
                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                    }`}
                  >
                    {isPaid ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {isPaid ? 'PAID' : lateFee > 0 ? 'OVERDUE' : 'PENDING'}
                  </span>
                </div>
                <CardTitle className="text-sm font-bold mt-1">{fee.title}</CardTitle>
                <CardDescription className="text-xs">
                  {fee.student_name} ({fee.student_roll}) • Due: {fee.due_date}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-white/10 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted">Base Fee Amount</span>
                    <span className="font-mono font-bold">₹{fee.amount.toLocaleString()}</span>
                  </div>
                  {lateFee > 0 && (
                    <div className="flex justify-between text-rose-500 font-semibold">
                      <span className="flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Late Fee ({fee.late_fee_per_day}/day)
                      </span>
                      <span className="font-mono">+₹{lateFee.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-white/10 font-extrabold text-sm">
                    <span>{isPaid ? 'Total Paid' : 'Total Payable'}</span>
                    <span className="font-mono text-teal-600 dark:text-cyan-400">
                      ₹{(isPaid ? fee.paid_amount || fee.amount : totalPayable).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  {isPaid ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setReceiptFee(fee)}
                      leftIcon={<Receipt className="w-3.5 h-3.5 text-emerald-500" />}
                    >
                      View Receipt ({fee.receipt_no})
                    </Button>
                  ) : (
                    !isAdmin && (
                      <Button
                        size="sm"
                        variant="teal"
                        onClick={() => setPayingFee(fee)}
                        leftIcon={<CreditCard className="w-3.5 h-3.5" />}
                      >
                        Pay Now (₹{totalPayable.toLocaleString()})
                      </Button>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Interactive UPI / Card Payment Modal */}
      <Modal
        isOpen={Boolean(payingFee)}
        onClose={() => setPayingFee(null)}
        title={`Pay Fee: ${payingFee?.title}`}
        description="Simulated secure UPI / Card payment gateway"
        maxWidth="md"
      >
        {payingFee && (
          <form onSubmit={handlePaySubmit} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-900 text-white text-xs flex items-center justify-between">
              <span>Payable Amount (incl. late fee)</span>
              <span className="text-lg font-extrabold text-cyan-400 font-mono">
                ₹{(payingFee.amount + campusStore.calculateLateFee(payingFee)).toLocaleString()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayMethod('UPI')}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                  payMethod === 'UPI' ? 'border-teal-brand bg-teal-500/15 text-teal-500' : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                <Smartphone className="w-4 h-4" /> UPI / QR
              </button>
              <button
                type="button"
                onClick={() => setPayMethod('CARD')}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                  payMethod === 'CARD' ? 'border-teal-brand bg-teal-500/15 text-teal-500' : 'border-slate-300 dark:border-slate-700'
                }`}
              >
                <CreditCard className="w-4 h-4" /> Debit / Credit Card
              </button>
            </div>

            {payMethod === 'UPI' ? (
              <Input label="UPI ID" value={upiId} onChange={(e) => setUpiId(e.target.value)} required />
            ) : (
              <Input
                label="Card Number (Demo)"
                placeholder="4532 •••• •••• 8821"
                value={cardLast4}
                onChange={(e) => setCardLast4(e.target.value)}
                required
              />
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setPayingFee(null)}>Cancel</Button>
              <Button type="submit" variant="teal" isLoading={isProcessing}>
                Complete Payment
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Digital Fee Receipt Modal */}
      <Modal
        isOpen={Boolean(receiptFee)}
        onClose={() => setReceiptFee(null)}
        title={`Digital Fee Receipt: ${receiptFee?.receipt_no}`}
        maxWidth="md"
      >
        {receiptFee && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2">
              <div className="flex items-center justify-between font-bold text-emerald-700 dark:text-emerald-300">
                <span>PAYMENT VERIFIED</span>
                <span className="font-mono">{receiptFee.transaction_id}</span>
              </div>
              <p className="font-bold text-sm text-foreground">{receiptFee.title}</p>
              <p className="text-muted">
                Student: {receiptFee.student_name} ({receiptFee.student_roll})
              </p>
              <p className="text-muted">
                Paid: ₹{(receiptFee.paid_amount || receiptFee.amount).toLocaleString()} via {receiptFee.payment_method}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="teal"
                onClick={() => handleDownloadReceipt(receiptFee)}
                leftIcon={<Download className="w-3.5 h-3.5" />}
              >
                Download Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Admin Assign Fee Demand Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create & Assign Fee Demand"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateDemand} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Student Roll No" value={studentRoll} onChange={(e) => setStudentRoll(e.target.value)} required />
            <Input label="Student Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Fee Category" value={category} onChange={(e) => setCategory(e.target.value as FeeCategory)}>
              <option value="TUITION">Tuition Fee</option>
              <option value="HOSTEL">Hostel Fee</option>
              <option value="EXAM">Exam Fee</option>
            </Select>
            <Input label="Amount (INR)" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </div>
          <Input label="Fee Title" placeholder="e.g. Lab & Library Annual Fee" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input label="Due Date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="teal">Assign Demand</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
