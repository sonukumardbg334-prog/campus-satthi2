import React, { useState } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Download,
  Plus,
  Copy,
  Check,
  Pencil,
  Trash2,
  KeyRound,
  BedDouble,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Input, Select } from '../ui/Input';
import { campusStore } from '../../lib/store';
import type { Course, HostelRoom, Student } from '../../types';

interface AdminStudentManagementProps {
  institutionId: string;
  students: Student[];
  courses: Course[];
  actorName: string;
  onExportCsv: () => void;
}

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Computer Science & AI',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Business Administration',
  'General Sciences',
];

export const AdminStudentManagement: React.FC<AdminStudentManagementProps> = ({
  institutionId,
  students,
  courses,
  actorName,
  onExportCsv,
}) => {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [semFilter, setSemFilter] = useState('ALL');
  const [residencyFilter, setResidencyFilter] = useState<'ALL' | 'HOSTEL' | 'DAY_SCHOLAR'>('ALL');
  const [copiedPinId, setCopiedPinId] = useState<string | null>(null);

  // Add / Edit Modal State
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [courseName, setCourseName] = useState(
    courses[0]?.name || 'B.Tech Computer Science & Engineering'
  );
  const [semester, setSemester] = useState(6);
  const [isHostelResident, setIsHostelResident] = useState(false);
  const [hostelBlock, setHostelBlock] = useState('Block A');
  const [roomNumber, setRoomNumber] = useState('');
  const [parentPin, setParentPin] = useState('');

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const hostelRooms: HostelRoom[] = campusStore.getHostelRooms(institutionId);

  const generatePin = () => String(Math.floor(100000 + Math.random() * 900000));

  const openAddModal = () => {
    setEditingStudent(null);
    setFormError(null);
    setFullName('');
    setRollNo('');
    setEmail('');
    setPhone('');
    setDepartment(DEPARTMENTS[0]);
    setCourseName(courses[0]?.name || 'B.Tech Computer Science & Engineering');
    setSemester(1);
    setIsHostelResident(false);
    setHostelBlock(hostelRooms[0]?.block || 'Block A');
    setRoomNumber('');
    setParentPin(generatePin());
    setFormModalOpen(true);
  };

  const openEditModal = (stu: Student) => {
    setEditingStudent(stu);
    setFormError(null);
    setFullName(stu.full_name);
    setRollNo(stu.roll_no);
    setEmail(stu.email);
    setPhone(stu.phone || '');
    setDepartment(stu.department_name);
    setCourseName(stu.course_name);
    setSemester(stu.current_semester);
    setIsHostelResident(Boolean(stu.is_hostel_resident ?? stu.room_number));
    setHostelBlock(stu.hostel_block || 'Block A');
    setRoomNumber(stu.room_number || '');
    setParentPin(stu.parent_link_pin || generatePin());
    setFormModalOpen(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim() || !rollNo.trim() || !email.trim()) {
      setFormError('Full Name, Roll Number, and Email are required.');
      return;
    }

    try {
      if (editingStudent) {
        campusStore.updateStudent(editingStudent.id, {
          full_name: fullName.trim(),
          roll_no: rollNo.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          department_name: department,
          course_name: courseName,
          current_semester: Number(semester),
          is_hostel_resident: isHostelResident,
          hostel_block: isHostelResident ? hostelBlock : undefined,
          room_number: isHostelResident ? roomNumber.trim() || undefined : undefined,
          parent_link_pin: parentPin,
        });
        toast.success(`Updated student ${fullName.trim()} (${rollNo.trim()})`);
      } else {
        campusStore.addStudent({
          institution_id: institutionId,
          user_id: `user-${Date.now()}`,
          full_name: fullName.trim(),
          roll_no: rollNo.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          enrollment_no: `ENR-2026-${rollNo.trim().toUpperCase()}`,
          current_semester: Number(semester),
          batch_year: 2026,
          department_name: department,
          course_name: courseName,
          is_hostel_resident: isHostelResident,
          hostel_block: isHostelResident ? hostelBlock : undefined,
          room_number: isHostelResident ? roomNumber.trim() || undefined : undefined,
          parent_link_pin: parentPin,
          is_active: true,
        });
        toast.success(`Enrolled ${fullName.trim()} (${rollNo.trim()})`);
      }
      setFormModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save student.');
    }
  };

  const handleCopyPin = (stu: Student) => {
    const pin = stu.parent_link_pin || '';
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(pin);
    }
    setCopiedPinId(stu.id);
    setTimeout(() => setCopiedPinId((prev) => (prev === stu.id ? null : prev)), 2000);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const removedName = deleteTarget.full_name;
    const removedRoll = deleteTarget.roll_no;
    campusStore.deleteStudent(deleteTarget.id, actorName);
    setDeleteTarget(null);
    toast.success(`Removed ${removedName} (${removedRoll}) and freed linked hostel/parent records.`);
  };

  const uniqueDepts = Array.from(new Set(students.map((s) => s.department_name))).filter(Boolean);
  const uniqueSems = Array.from(new Set(students.map((s) => s.current_semester))).sort((a, b) => a - b);

  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      s.full_name.toLowerCase().includes(q) ||
      s.roll_no.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    if (!matchesSearch) return false;

    if (deptFilter !== 'ALL' && s.department_name !== deptFilter) return false;
    if (semFilter !== 'ALL' && s.current_semester !== Number(semFilter)) return false;
    const isResident = Boolean(s.is_hostel_resident ?? s.room_number);
    if (residencyFilter === 'HOSTEL' && !isResident) return false;
    if (residencyFilter === 'DAY_SCHOLAR' && isResident) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Search, Filters & Actions */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search name, roll no, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
            />
          </div>

          <select
            aria-label="Filter by Department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-slate-800 text-xs font-medium"
          >
            <option value="ALL">All Departments</option>
            {uniqueDepts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Semester"
            value={semFilter}
            onChange={(e) => setSemFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-slate-800 text-xs font-medium"
          >
            <option value="ALL">All Semesters</option>
            {uniqueSems.map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Residency"
            value={residencyFilter}
            onChange={(e) => setResidencyFilter(e.target.value as typeof residencyFilter)}
            className="h-10 px-3 rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-slate-800 text-xs font-medium"
          >
            <option value="ALL">All Students</option>
            <option value="HOSTEL">Hostel Residents</option>
            <option value="DAY_SCHOLAR">Day Scholars</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            onClick={onExportCsv}
            className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </Button>
          <Button
            onClick={openAddModal}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add New Student
          </Button>
        </div>
      </div>

      {/* Students Table */}
      <Card className="border border-slate-300 dark:border-white/20 bg-white/95 dark:bg-slate-900/90 shadow-md">
        <CardHeader className="py-4 px-6 border-b border-slate-200 dark:border-white/10">
          <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white">
            Enrolled Student Directory ({filteredStudents.length} / {students.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-900 dark:text-white">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase tracking-wider font-bold border-b border-slate-200 dark:border-white/10">
                <tr>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Student & Contact</th>
                  <th className="py-3 px-4">Course & Sem</th>
                  <th className="py-3 px-4">Hostel / Room</th>
                  <th className="py-3 px-4">Parent Link PIN</th>
                  <th className="py-3 px-4 text-center">Attendance</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10 font-medium">
                {filteredStudents.map((stu) => {
                  const att = campusStore.calculateStudentAttendance(stu.roll_no, institutionId);
                  const isShortage = att.overallPercentage !== null && att.overallPercentage < 75;
                  const isResident = Boolean(stu.is_hostel_resident ?? stu.room_number);

                  return (
                    <tr key={stu.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                        <div>{stu.roll_no}</div>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          {stu.is_active === false ? 'Inactive' : 'Active'}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">{stu.full_name}</div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{stu.email}</div>
                        {stu.phone && <div className="text-[11px] text-muted">{stu.phone}</div>}
                      </td>

                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        <div>{stu.course_name}</div>
                        <div className="text-[11px] text-muted">
                          {stu.department_name} • Sem {stu.current_semester}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        {isResident ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 text-[11px] font-semibold">
                            <BedDouble className="w-3 h-3" />
                            {stu.hostel_block || 'Hostel'} • {stu.room_number || 'Unassigned'}
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted">Day Scholar</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                          <KeyRound className="w-3 h-3 text-teal-brand" />
                          <span className="font-mono font-bold tracking-wider">
                            {stu.parent_link_pin}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPin(stu)}
                            className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                            title="Copy Parent Link PIN"
                            aria-label={`Copy Parent Link PIN for ${stu.full_name}`}
                          >
                            {copiedPinId === stu.id ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3 text-slate-500" />
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {att.overallPercentage !== null ? (
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              isShortage
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            }`}
                          >
                            {att.overallPercentage}%
                          </span>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(stu)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                            title="Edit Student"
                            aria-label={`Edit ${stu.full_name}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(stu)}
                            className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600"
                            title="Delete Student"
                            aria-label={`Delete ${stu.full_name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted">
                      No students match your current search or filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingStudent ? `Edit Student: ${editingStudent.full_name}` : 'Enroll New Student'}
        description="Roll number and email are validated for uniqueness within your institution."
        maxWidth="2xl"
      >
        <form onSubmit={handleSaveStudent} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Full Name"
              placeholder="e.g. Jaspreet Singh"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label="Roll Number / Registration ID"
              placeholder="e.g. 22CS115"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Official Email"
              type="email"
              placeholder="e.g. 22cs115@khalsa.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Phone Number"
              placeholder="e.g. +91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>

            <Input
              label="Course"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              required
            />

            <Select
              label="Semester"
              value={String(semester)}
              onChange={(e) => setSemester(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </Select>
          </div>

          {/* Hostel Resident Toggle + Room Assignment */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={isHostelResident}
                onChange={(e) => setIsHostelResident(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Hostel Resident (Assign Block & Room)</span>
            </label>

            {isHostelResident && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Hostel Block"
                  placeholder="e.g. Block A"
                  value={hostelBlock}
                  onChange={(e) => setHostelBlock(e.target.value)}
                />
                <div>
                  <Input
                    label="Room Number"
                    placeholder="e.g. A-204 or B-112"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    list="hostel-room-options"
                  />
                  <datalist id="hostel-room-options">
                    {hostelRooms.map((r) => (
                      <option key={r.id} value={r.room_number}>
                        {r.hostel_name} ({r.occupied_beds}/{r.capacity} beds)
                      </option>
                    ))}
                  </datalist>
                </div>
              </div>
            )}
          </div>

          {/* Auto-Generated Parent Link PIN */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/50">
            <div className="text-xs">
              <span className="font-bold text-teal-900 dark:text-teal-200 block">
                Parent Link Verification PIN
              </span>
              <span className="text-[11px] text-teal-700 dark:text-teal-300">
                Anti-enumeration PIN shared with parents to link this student
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-extrabold px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-teal-200">
                {parentPin}
              </span>
              <Button type="button" size="sm" variant="outline" onClick={() => setParentPin(generatePin())}>
                Regenerate
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              {editingStudent ? 'Save Changes' : 'Enroll Student'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Student Removal"
        description="This action permanently removes the student record and frees linked resources."
        maxWidth="md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">
                  Remove {deleteTarget.full_name} ({deleteTarget.roll_no})?
                </p>
                <p>
                  This will automatically free their assigned hostel bed (if any), unlink pending parent verification requests, and record the action in the institution audit log.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button type="button" variant="danger" onClick={handleConfirmDelete}>
                Delete Student
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
