import React, { useState } from 'react';
import { toast } from 'sonner';
import { Search, Plus, Trash2, AlertTriangle, Mail, Phone, BookOpen } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Input, Select } from '../ui/Input';
import { campusStore } from '../../lib/store';
import type { Subject, Teacher } from '../../types';

interface AdminFacultyManagementProps {
  institutionId: string;
  teachers: Teacher[];
  subjects: Subject[];
  actorName: string;
}

const DESIGNATIONS = [
  'Assistant Professor',
  'Associate Professor',
  'Professor',
  'Senior Professor',
  'Professor & Head (AI Labs)',
  'Lab Instructor',
];

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Computer Science & AI',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Electrical Engineering',
  'Business Administration',
  'General Sciences',
];

export const AdminFacultyManagement: React.FC<AdminFacultyManagementProps> = ({
  institutionId,
  teachers,
  subjects,
  actorName,
}) => {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  // Add Teacher Modal State
  const [addOpen, setAddOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [designation, setDesignation] = useState(DESIGNATIONS[0]);
  const [subjectsInput, setSubjectsInput] = useState('');

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);

  const openAddModal = () => {
    setFormError(null);
    setFullName('');
    setEmployeeId('');
    setEmail('');
    setPhone('');
    setDepartment(DEPARTMENTS[0]);
    setDesignation(DESIGNATIONS[0]);
    setSubjectsInput('');
    setAddOpen(true);
  };

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim() || !employeeId.trim() || !email.trim()) {
      setFormError('Full Name, Employee ID, and Email are required.');
      return;
    }

    const assignedSubjects = subjectsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      campusStore.addTeacher({
        institution_id: institutionId,
        user_id: `usr-tch-${Date.now()}`,
        full_name: fullName.trim(),
        employee_id: employeeId.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        department,
        designation,
        assigned_subjects: assignedSubjects,
        assigned_classes: [],
      });
      toast.success(`Appointed ${fullName.trim()} (${employeeId.trim()})`);
      setAddOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to add faculty member.');
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const name = deleteTarget.full_name;
    const empId = deleteTarget.employee_id;
    campusStore.deleteTeacher(deleteTarget.id, institutionId, actorName);
    setDeleteTarget(null);
    toast.success(`Removed ${name} (${empId}) from faculty directory.`);
  };

  const uniqueDepts = Array.from(new Set(teachers.map((t) => t.department))).filter(Boolean);

  const filteredTeachers = teachers.filter((t) => {
    const q = search.toLowerCase();
    const matchSearch =
      t.full_name.toLowerCase().includes(q) ||
      t.employee_id.toLowerCase().includes(q) ||
      t.department.toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (deptFilter !== 'ALL' && t.department !== deptFilter) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Search, Filter & Add Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search name, employee ID, or dept..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-white/20 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium"
            />
          </div>

          <select
            aria-label="Filter faculty by department"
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
        </div>

        <Button
          onClick={openAddModal}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Teacher
        </Button>
      </div>

      {/* Faculty Registry Table */}
      <Card className="border border-slate-300 dark:border-white/20 bg-white/95 dark:bg-slate-900/90 shadow-md">
        <CardHeader className="py-4 px-6 border-b border-slate-200 dark:border-white/10">
          <CardTitle className="text-base font-extrabold text-slate-900 dark:text-white">
            Faculty & Teaching Staff Directory ({filteredTeachers.length} / {teachers.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-900 dark:text-white">
              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 uppercase tracking-wider font-bold border-b border-slate-200 dark:border-white/10">
                <tr>
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Faculty Name</th>
                  <th className="py-3 px-4">Designation & Dept</th>
                  <th className="py-3 px-4">Assigned Subjects</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10 font-medium">
                {filteredTeachers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                      {t.employee_id}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {t.full_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      <div className="font-semibold">{t.designation}</div>
                      <div className="text-[11px] text-muted">{t.department}</div>
                    </td>
                    <td className="py-3 px-4">
                      {t.assigned_subjects.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {t.assigned_subjects.map((sub) => (
                            <span
                              key={sub}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400"
                            >
                              <BookOpen className="w-2.5 h-2.5" /> {sub}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-muted">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {t.email}
                      </div>
                      {t.phone && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3" /> {t.phone}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(t)}
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600"
                        title="Delete Teacher"
                        aria-label={`Delete ${t.full_name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredTeachers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted">
                      No faculty members match your current search or department filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add Teacher Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Appoint New Faculty / Teacher"
        description="Employee ID and official email are validated for uniqueness within your institution."
        maxWidth="2xl"
      >
        <form onSubmit={handleAddTeacher} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Full Name"
              placeholder="e.g. Dr. Harpreet Kaur"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label="Employee ID"
              placeholder="e.g. KCET-FAC-042"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Official Email"
              type="email"
              placeholder="e.g. harpreet.cse@khalsa.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Phone Number"
              placeholder="e.g. +91 98765 22010"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

            <Select
              label="Designation"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
            >
              {DESIGNATIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Input
              label="Assigned Subjects (comma-separated)"
              placeholder="e.g. Artificial Intelligence, Operating Systems"
              value={subjectsInput}
              onChange={(e) => setSubjectsInput(e.target.value)}
              list="institution-subject-suggestions"
            />
            <datalist id="institution-subject-suggestions">
              {subjects.map((s) => (
                <option key={s.id} value={s.name} />
              ))}
            </datalist>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Confirm Appointment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Faculty Removal"
        description="This action removes the faculty record and unassigns them from active subjects."
        maxWidth="md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">
                  Remove {deleteTarget.full_name} ({deleteTarget.employee_id})?
                </p>
                <p>
                  They will be unassigned from active subjects in this institution and the removal will be recorded in the audit log.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button type="button" variant="danger" onClick={handleConfirmDelete}>
                Delete Teacher
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
