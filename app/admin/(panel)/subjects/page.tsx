"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Pencil, Trash2, Loader2, Search, BookOpen } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { AdminPagination, usePagination } from "@/components/admin-pagination";
import { CsvImportButton } from "@/components/csv-import-button";
import { csvBoolean, csvInteger, csvNullable, csvNumber } from "@/lib/csv";

interface Subject {
  id: number;
  student_id: number;
  code: string;
  name: string;
  semester: number;
  credits: number;
  grade: string | null;
  marks: number | null;
  max_marks: number;
  status: string;
  is_backlog: boolean;
  is_repeated: boolean;
  attendance_percentage: number;
  total_classes: number;
  attended_classes: number;
  students?: { id: number; name: string; registration_number: string };
}

type SubjectInsert = Omit<Subject, "id" | "students">;

const emptyForm = {
  student_id: 0, code: "", name: "", semester: 1, credits: 3, grade: "", marks: "",
  max_marks: 100, status: "In Progress", is_backlog: false, is_repeated: false,
  attendance_percentage: 0, total_classes: 0, attended_classes: 0,
};

export default function SubjectsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Subject[]>([]);
  const [students, setStudents] = useState<{ id: number; name: string; registration_number: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([fetch("/api/admin/subjects"), fetch("/api/admin/students")]);
      const d1 = await r1.json();
      const d2 = await r2.json();
      if (d1.data) setItems(d1.data);
      if (d2.data) setStudents(d2.data.map((s: { id: number; name: string; registration_number: string }) => ({ id: s.id, name: s.name, registration_number: s.registration_number })));
    } catch { toast({ title: "Error", description: "Failed to load data", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  function openCreate() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(item: Subject) {
    setEditing(item);
    setForm({
      student_id: item.student_id, code: item.code, name: item.name, semester: item.semester,
      credits: item.credits, grade: item.grade || "", marks: item.marks !== null ? String(item.marks) : "",
      max_marks: item.max_marks, status: item.status, is_backlog: item.is_backlog, is_repeated: item.is_repeated,
      attendance_percentage: Number(item.attendance_percentage), total_classes: item.total_classes, attended_classes: item.attended_classes,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editing ? "PUT" : "POST";
      const payload = {
        ...form,
        marks: form.marks === "" ? null : parseInt(form.marks as string),
        grade: form.grade === "" ? null : form.grade,
      };
      const body = editing ? { id: editing.id, ...payload } : payload;
      const res = await fetch("/api/admin/subjects", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ title: editing ? "Subject updated" : "Subject created" });
      setDialogOpen(false);
      fetchData();
    } catch (err: unknown) { toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/subjects", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: deleting.id }) });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      toast({ title: "Subject deleted" });
      setDeleteOpen(false); setDeleting(null); fetchData();
    } catch (err: unknown) { toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to delete", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  async function handleCsvImport(rows: SubjectInsert[]) {
    const res = await fetch("/api/admin/subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rows),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to import subjects");
    await fetchData();
  }

  const filtered = items.filter(s =>
    s.code.toLowerCase().includes(search.toLowerCase()) ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.students?.name?.toLowerCase().includes(search.toLowerCase())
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
            <BookOpen className="h-6 w-6 text-slate-600" /> Subjects
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage subject records</p>
        </div>
        <div className="flex items-center gap-2">
          <CsvImportButton
            label="Import Subjects CSV"
            requiredHeaders={["student_id", "code", "name", "semester"]}
            mapRow={(row) => ({
              student_id: csvInteger(row.student_id ?? "", 0),
              code: (row.code ?? "").toUpperCase(),
              name: row.name ?? "",
              semester: csvInteger(row.semester ?? "", 1),
              credits: csvInteger(row.credits ?? "", 3),
              grade: csvNullable(row.grade ?? ""),
              marks: row.marks?.trim() ? csvInteger(row.marks, 0) : null,
              max_marks: csvInteger(row.max_marks ?? "", 100),
              status: row.status || "In Progress",
              is_backlog: csvBoolean(row.is_backlog ?? ""),
              is_repeated: csvBoolean(row.is_repeated ?? ""),
              attendance_percentage: csvNumber(row.attendance_percentage ?? "", 0),
              total_classes: csvInteger(row.total_classes ?? "", 0),
              attended_classes: csvInteger(row.attended_classes ?? "", 0),
            })}
            onImport={handleCsvImport}
          />
          <Button onClick={openCreate} className="bg-slate-900 hover:bg-slate-800"><Plus className="h-4 w-4 mr-2" /> Add Subject</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2"><Search className="h-4 w-4 text-slate-400" />
            <Input placeholder="Search by code, name, or student..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Sem</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-12"><Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" /></TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-12 text-slate-400">No subjects found</TableCell></TableRow>
                ) : paginatedItems.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-sm">{s.code}</TableCell>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="text-sm text-slate-500">{s.students?.name || "-"}</TableCell>
                    <TableCell><Badge variant="secondary">Sem {s.semester}</Badge></TableCell>
                    <TableCell>{s.marks !== null ? `${s.marks}/${s.max_marks}` : "-"}</TableCell>
                    <TableCell>{s.grade || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={s.status === "Completed" ? "default" : s.status === "Backlog" ? "destructive" : "secondary"}>
                        {s.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{Number(s.attendance_percentage).toFixed(1)}%</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { setDeleting(s); setDeleteOpen(true); }} className="text-red-600 hover:text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Subject" : "Add New Subject"}</DialogTitle>
            <DialogDescription>{editing ? "Update subject details." : "Fill in the details for a new subject."}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Student *</Label>
              <Select value={form.student_id ? String(form.student_id) : ""} onValueChange={(v) => setForm({ ...form, student_id: parseInt(v) })}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name} ({s.registration_number})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Code *</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="CS601" /></div>
            <div className="space-y-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Machine Learning" /></div>
            <div className="space-y-2"><Label>Semester *</Label><Input type="number" min={1} value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value) || 1 })} /></div>
            <div className="space-y-2"><Label>Credits</Label><Input type="number" min={1} value={form.credits} onChange={(e) => setForm({ ...form, credits: parseInt(e.target.value) || 3 })} /></div>
            <div className="space-y-2"><Label>Marks</Label><Input type="number" value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} placeholder="Leave empty if in progress" /></div>
            <div className="space-y-2"><Label>Max Marks</Label><Input type="number" value={form.max_marks} onChange={(e) => setForm({ ...form, max_marks: parseInt(e.target.value) || 100 })} /></div>
            <div className="space-y-2"><Label>Grade</Label><Input value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} placeholder="A+" /></div>
            <div className="space-y-2">
              <Label>Status *</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Backlog">Backlog</SelectItem>
                  <SelectItem value="Failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Total Classes</Label><Input type="number" value={form.total_classes} onChange={(e) => setForm({ ...form, total_classes: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>Attended Classes</Label><Input type="number" value={form.attended_classes} onChange={(e) => setForm({ ...form, attended_classes: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>Attendance %</Label><Input type="number" step="0.1" value={form.attendance_percentage} onChange={(e) => setForm({ ...form, attendance_percentage: parseFloat(e.target.value) || 0 })} /></div>
            <div className="flex items-center gap-4 col-span-2">
              <div className="flex items-center gap-2">
                <Checkbox checked={form.is_backlog} onCheckedChange={(c) => setForm({ ...form, is_backlog: !!c })} />
                <Label>Backlog</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox checked={form.is_repeated} onCheckedChange={(c) => setForm({ ...form, is_repeated: !!c })} />
                <Label>Repeated</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-slate-900 hover:bg-slate-800">
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} {editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Subject</DialogTitle>
            <DialogDescription>Are you sure you want to delete <strong>{deleting?.code} {deleting?.name}</strong>?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
