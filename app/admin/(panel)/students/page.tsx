"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2, Search, Users } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { AdminPagination, usePagination } from "@/components/admin-pagination";
import { CsvImportButton } from "@/components/csv-import-button";
import { csvInteger, csvNumber, csvNullable } from "@/lib/csv";

interface Student {
  id: number;
  registration_number: string;
  name: string;
  email: string | null;
  department: string;
  program: string;
  semester: number;
  year_of_admission: number;
  current_cgpa: number;
  total_credits_earned: number;
  total_credits_required: number;
  course_completion_percentage: number;
  class_advisor: string | null;
  class_advisor_email: string | null;
  class_advisor_phone: string | null;
  parents?: { id: number; name: string; phone: string; relationship: string }[];
}

type StudentInsert = Omit<Student, "id" | "parents">;

const emptyStudent = {
  registration_number: "",
  name: "",
  email: "",
  department: "",
  program: "",
  semester: 1,
  year_of_admission: new Date().getFullYear(),
  current_cgpa: 0,
  total_credits_earned: 0,
  total_credits_required: 160,
  course_completion_percentage: 0,
  class_advisor: "",
  class_advisor_email: "",
  class_advisor_phone: "",
};

export default function StudentsPage() {
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState(emptyStudent);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/students");
      const data = await res.json();
      if (data.data) setStudents(data.data);
    } catch {
      toast({ title: "Error", description: "Failed to load students", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  function openCreate() {
    setEditingStudent(null);
    setForm(emptyStudent);
    setDialogOpen(true);
  }

  function openEdit(student: Student) {
    setEditingStudent(student);
    setForm({
      registration_number: student.registration_number,
      name: student.name,
      email: student.email || "",
      department: student.department,
      program: student.program,
      semester: student.semester,
      year_of_admission: student.year_of_admission,
      current_cgpa: student.current_cgpa,
      total_credits_earned: student.total_credits_earned,
      total_credits_required: student.total_credits_required,
      course_completion_percentage: student.course_completion_percentage,
      class_advisor: student.class_advisor || "",
      class_advisor_email: student.class_advisor_email || "",
      class_advisor_phone: student.class_advisor_phone || "",
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editingStudent ? "PUT" : "POST";
      const body = editingStudent ? { id: editingStudent.id, ...form } : form;
      const res = await fetch("/api/admin/students", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast({ title: editingStudent ? "Student updated" : "Student created", description: `${form.name} has been ${editingStudent ? "updated" : "added"}.` });
      setDialogOpen(false);
      fetchStudents();
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingStudent) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/students", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deletingStudent.id }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      toast({ title: "Student deleted", description: `${deletingStudent.name} has been removed.` });
      setDeleteDialogOpen(false);
      setDeletingStudent(null);
      fetchStudents();
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to delete", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleCsvImport(rows: StudentInsert[]) {
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rows),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to import students");
    await fetchStudents();
  }

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.registration_number.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase())
  );

  const { totalItems, totalPages, pageSize, getPageItems } = usePagination(filtered, 10);
  const paginatedItems = getPageItems(currentPage);

  // Reset page when search changes
  useEffect(() => { setCurrentPage(1); }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-6 w-6 text-slate-600" />
            Students
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage student records</p>
        </div>
        <div className="flex items-center gap-2">
          <CsvImportButton
            label="Import Students CSV"
            requiredHeaders={[
              "registration_number",
              "name",
              "department",
              "program",
              "semester",
              "year_of_admission",
            ]}
            mapRow={(row) => ({
              registration_number: row.registration_number?.toUpperCase() ?? "",
              name: row.name ?? "",
              email: csvNullable(row.email ?? ""),
              department: row.department ?? "",
              program: row.program ?? "",
              semester: csvInteger(row.semester ?? "", 1),
              year_of_admission: csvInteger(row.year_of_admission ?? "", new Date().getFullYear()),
              current_cgpa: csvNumber(row.current_cgpa ?? "", 0),
              total_credits_earned: csvInteger(row.total_credits_earned ?? "", 0),
              total_credits_required: csvInteger(row.total_credits_required ?? "", 160),
              course_completion_percentage: csvNumber(row.course_completion_percentage ?? "", 0),
              class_advisor: csvNullable(row.class_advisor ?? ""),
              class_advisor_email: csvNullable(row.class_advisor_email ?? ""),
              class_advisor_phone: csvNullable(row.class_advisor_phone ?? ""),
            })}
            onImport={handleCsvImport}
          />
          <Button onClick={openCreate} className="bg-slate-900 hover:bg-slate-800">
            <Plus className="h-4 w-4 mr-2" /> Add Student
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name, registration number, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reg. No</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Program</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>CGPA</TableHead>
                  <TableHead>Parents</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" />
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-slate-400">
                      No students found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedItems.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-mono text-sm">{student.registration_number}</TableCell>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell className="text-sm">{student.department}</TableCell>
                      <TableCell className="text-sm">{student.program}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">Sem {student.semester}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold">{Number(student.current_cgpa).toFixed(2)}</TableCell>
                      <TableCell>
                        {student.parents?.map((p) => (
                          <span key={p.id} className="text-xs text-slate-500 block">
                            {p.name} ({p.relationship})
                          </span>
                        ))}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(student)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => { setDeletingStudent(student); setDeleteDialogOpen(true); }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <AdminPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingStudent ? "Edit Student" : "Add New Student"}</DialogTitle>
            <DialogDescription>
              {editingStudent ? "Update the student details below." : "Fill in the details to add a new student."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Registration Number *</Label>
              <Input value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value.toUpperCase() })} placeholder="2022CSE001" />
            </div>
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Student Name" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="student@university.edu" />
            </div>
            <div className="space-y-2">
              <Label>Department *</Label>
              <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Computer Science & Engineering" />
            </div>
            <div className="space-y-2">
              <Label>Program *</Label>
              <Input value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} placeholder="B.Tech CSE" />
            </div>
            <div className="space-y-2">
              <Label>Semester *</Label>
              <Input type="number" min={1} max={12} value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value) || 1 })} />
            </div>
            <div className="space-y-2">
              <Label>Year of Admission *</Label>
              <Input type="number" value={form.year_of_admission} onChange={(e) => setForm({ ...form, year_of_admission: parseInt(e.target.value) || 2024 })} />
            </div>
            <div className="space-y-2">
              <Label>Current CGPA</Label>
              <Input type="number" step="0.01" min={0} max={10} value={form.current_cgpa} onChange={(e) => setForm({ ...form, current_cgpa: parseFloat(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>Credits Earned</Label>
              <Input type="number" value={form.total_credits_earned} onChange={(e) => setForm({ ...form, total_credits_earned: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>Credits Required</Label>
              <Input type="number" value={form.total_credits_required} onChange={(e) => setForm({ ...form, total_credits_required: parseInt(e.target.value) || 160 })} />
            </div>
            <div className="space-y-2">
              <Label>Course Completion %</Label>
              <Input type="number" step="0.1" min={0} max={100} value={form.course_completion_percentage} onChange={(e) => setForm({ ...form, course_completion_percentage: parseFloat(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>Class Advisor</Label>
              <Input value={form.class_advisor} onChange={(e) => setForm({ ...form, class_advisor: e.target.value })} placeholder="Dr. Name" />
            </div>
            <div className="space-y-2">
              <Label>Advisor Email</Label>
              <Input value={form.class_advisor_email} onChange={(e) => setForm({ ...form, class_advisor_email: e.target.value })} placeholder="advisor@university.edu" />
            </div>
            <div className="space-y-2">
              <Label>Advisor Phone</Label>
              <Input value={form.class_advisor_phone} onChange={(e) => setForm({ ...form, class_advisor_phone: e.target.value })} placeholder="+91-9876543210" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-slate-900 hover:bg-slate-800">
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingStudent ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Student</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{deletingStudent?.name}</strong> ({deletingStudent?.registration_number})?
              This will also delete all associated data (parents, subjects, fees, etc.).
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
