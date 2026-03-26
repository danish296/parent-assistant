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
import { Plus, Pencil, Trash2, Loader2, Search, GraduationCap } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { AdminPagination, usePagination } from "@/components/admin-pagination";
import { CsvImportButton } from "@/components/csv-import-button";
import { csvInteger, csvNumber } from "@/lib/csv";

interface SubjectMark {
  subject_code: string;
  subject_name: string;
  max_marks: number;
  obtained_marks: number;
  grade: string;
}

interface SemesterResult {
  id: number;
  student_id: number;
  semester: number;
  sgpa: number;
  cgpa: number;
  total_credits: number;
  earned_credits: number;
  year: number;
  subject_wise_marks?: SubjectMark[];
  result_status?: string;
  remarks?: string | null;
  students?: { id: number; name: string; registration_number: string };
}

type SemesterResultInsert = Omit<SemesterResult, "id" | "students">;

const emptyForm = {
  student_id: 0,
  semester: 1,
  sgpa: 0,
  cgpa: 0,
  total_credits: 0,
  earned_credits: 0,
  year: new Date().getFullYear(),
  result_status: "Published",
  remarks: "",
  subject_wise_marks: [] as SubjectMark[],
};

export default function SemesterResultsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<SemesterResult[]>([]);
  const [students, setStudents] = useState<{ id: number; name: string; registration_number: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<SemesterResult | null>(null);
  const [deleting, setDeleting] = useState<SemesterResult | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([fetch("/api/admin/semester-results"), fetch("/api/admin/students")]);
      const d1 = await r1.json();
      const d2 = await r2.json();
      if (d1.data) setItems(d1.data);
      if (d2.data) setStudents(d2.data.map((s: { id: number; name: string; registration_number: string }) => ({ id: s.id, name: s.name, registration_number: s.registration_number })));
    } catch { toast({ title: "Error", description: "Failed to load data", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  function openCreate() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(item: SemesterResult) {
    setEditing(item);
    setForm({
      student_id: item.student_id,
      semester: item.semester,
      sgpa: Number(item.sgpa),
      cgpa: Number(item.cgpa),
      total_credits: item.total_credits,
      earned_credits: item.earned_credits,
      year: item.year,
      result_status: item.result_status || "Published",
      remarks: item.remarks || "",
      subject_wise_marks: item.subject_wise_marks || [],
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editing ? "PUT" : "POST";
      const body = editing ? { id: editing.id, ...form } : form;
      const res = await fetch("/api/admin/semester-results", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ title: editing ? "Result updated" : "Result created" });
      setDialogOpen(false); fetchData();
    } catch (err: unknown) { toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/semester-results", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: deleting.id }) });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      toast({ title: "Result deleted" }); setDeleteOpen(false); setDeleting(null); fetchData();
    } catch (err: unknown) { toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to delete", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  async function handleCsvImport(rows: SemesterResultInsert[]) {
    const res = await fetch("/api/admin/semester-results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rows),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to import semester results");
    await fetchData();
  }

  const filtered = items.filter(r =>
    r.students?.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.students?.registration_number?.toLowerCase().includes(search.toLowerCase()) ||
    String(r.semester).includes(search) ||
    String(r.year).includes(search)
  );

  const { totalItems, totalPages, pageSize, getPageItems } = usePagination(filtered, 10);
  const paginatedItems = getPageItems(currentPage);

  // Reset page when search changes
  useEffect(() => { setCurrentPage(1); }, [search]);

  function gpaColor(gpa: number) {
    const n = Number(gpa);
    if (n >= 9) return "default" as const;
    if (n >= 7) return "secondary" as const;
    if (n >= 5) return "outline" as const;
    return "destructive" as const;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-slate-600" /> Semester Results
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage semester-wise academic results</p>
        </div>
        <div className="flex items-center gap-2">
          <CsvImportButton
            label="Import Results CSV"
            requiredHeaders={["student_id", "semester", "sgpa", "cgpa", "total_credits", "earned_credits", "year"]}
            mapRow={(row) => ({
              student_id: csvInteger(row.student_id ?? "", 0),
              semester: csvInteger(row.semester ?? "", 1),
              sgpa: csvNumber(row.sgpa ?? "", 0),
              cgpa: csvNumber(row.cgpa ?? "", 0),
              total_credits: csvInteger(row.total_credits ?? "", 0),
              earned_credits: csvInteger(row.earned_credits ?? "", 0),
              year: csvInteger(row.year ?? "", new Date().getFullYear()),
              result_status: row.result_status || "Published",
              remarks: row.remarks || null,
              subject_wise_marks: row.subject_wise_marks ? JSON.parse(row.subject_wise_marks) : [],
            })}
            onImport={handleCsvImport}
          />
          <Button onClick={openCreate} className="bg-slate-900 hover:bg-slate-800"><Plus className="h-4 w-4 mr-2" /> Add Result</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3"><div className="flex items-center gap-2"><Search className="h-4 w-4 text-slate-400" /><Input placeholder="Search by student, semester, year..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" /></div></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>SGPA</TableHead>
                  <TableHead>CGPA</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Subjects</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-12"><Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" /></TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="text-center py-12 text-slate-400">No semester results found</TableCell></TableRow>
                ) : paginatedItems.map(r => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{r.students?.name ?? "-"}</div>
                        <div className="text-xs text-slate-500">{r.students?.registration_number}</div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="secondary">Sem {r.semester}</Badge></TableCell>
                    <TableCell className="text-sm">{r.year}</TableCell>
                    <TableCell><Badge variant={gpaColor(r.sgpa)}>{Number(r.sgpa).toFixed(2)}</Badge></TableCell>
                    <TableCell><Badge variant={gpaColor(r.cgpa)}>{Number(r.cgpa).toFixed(2)}</Badge></TableCell>
                    <TableCell className="text-sm">{r.earned_credits}/{r.total_credits}</TableCell>
                    <TableCell className="text-sm">{r.subject_wise_marks?.length || 0}</TableCell>
                    <TableCell>
                      <Badge variant={r.result_status === "Published" ? "default" : "secondary"}>{r.result_status || "Published"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { setDeleting(r); setDeleteOpen(true); }} className="text-red-600 hover:text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? "Edit Result" : "Add New Result"}</DialogTitle><DialogDescription>{editing ? "Update semester result details." : "Add a new semester result."}</DialogDescription></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Student *</Label>
              <Select value={form.student_id ? String(form.student_id) : ""} onValueChange={(v) => setForm({ ...form, student_id: parseInt(v) })}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name} ({s.registration_number})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Semester *</Label><Input type="number" min={1} max={12} value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value) || 1 })} /></div>
            <div className="space-y-2"><Label>SGPA *</Label><Input type="number" step="0.01" min={0} max={10} value={form.sgpa} onChange={(e) => setForm({ ...form, sgpa: parseFloat(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>CGPA *</Label><Input type="number" step="0.01" min={0} max={10} value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: parseFloat(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>Total Credits *</Label><Input type="number" min={0} value={form.total_credits} onChange={(e) => setForm({ ...form, total_credits: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>Earned Credits *</Label><Input type="number" min={0} value={form.earned_credits} onChange={(e) => setForm({ ...form, earned_credits: parseInt(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>Year *</Label><Input type="number" min={2020} max={2030} value={form.year} onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) || new Date().getFullYear() })} /></div>
            <div className="space-y-2">
              <Label>Status *</Label>
              <Select value={form.result_status} onValueChange={(v) => setForm({ ...form, result_status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Published">Published</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Withheld">Withheld</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Remarks</Label>
              <Input value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} placeholder="Optional notes" />
            </div>
            <div className="md:col-span-2 space-y-3 rounded-lg border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <Label>Subject-wise Marks</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setForm({
                    ...form,
                    subject_wise_marks: [
                      ...form.subject_wise_marks,
                      { subject_code: "", subject_name: "", max_marks: 100, obtained_marks: 0, grade: "" },
                    ],
                  })}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Subject Mark
                </Button>
              </div>
              {form.subject_wise_marks.length === 0 ? (
                <p className="text-xs text-slate-500">No subject marks added yet.</p>
              ) : (
                <div className="space-y-2">
                  {form.subject_wise_marks.map((mark, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end rounded-md border border-slate-200 p-2">
                      <div className="md:col-span-2">
                        <Label className="text-xs">Code</Label>
                        <Input
                          value={mark.subject_code}
                          onChange={(e) => {
                            const next = [...form.subject_wise_marks];
                            next[index] = { ...mark, subject_code: e.target.value.toUpperCase() };
                            setForm({ ...form, subject_wise_marks: next });
                          }}
                          placeholder="CS601"
                        />
                      </div>
                      <div className="md:col-span-4">
                        <Label className="text-xs">Subject</Label>
                        <Input
                          value={mark.subject_name}
                          onChange={(e) => {
                            const next = [...form.subject_wise_marks];
                            next[index] = { ...mark, subject_name: e.target.value };
                            setForm({ ...form, subject_wise_marks: next });
                          }}
                          placeholder="Machine Learning"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-xs">Max</Label>
                        <Input
                          type="number"
                          value={mark.max_marks}
                          onChange={(e) => {
                            const next = [...form.subject_wise_marks];
                            next[index] = { ...mark, max_marks: parseInt(e.target.value) || 100 };
                            setForm({ ...form, subject_wise_marks: next });
                          }}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-xs">Obtained</Label>
                        <Input
                          type="number"
                          value={mark.obtained_marks}
                          onChange={(e) => {
                            const next = [...form.subject_wise_marks];
                            next[index] = { ...mark, obtained_marks: parseInt(e.target.value) || 0 };
                            setForm({ ...form, subject_wise_marks: next });
                          }}
                        />
                      </div>
                      <div className="md:col-span-1">
                        <Label className="text-xs">Grade</Label>
                        <Input
                          value={mark.grade}
                          onChange={(e) => {
                            const next = [...form.subject_wise_marks];
                            next[index] = { ...mark, grade: e.target.value.toUpperCase() };
                            setForm({ ...form, subject_wise_marks: next });
                          }}
                          placeholder="A+"
                        />
                      </div>
                      <div className="md:col-span-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const next = form.subject_wise_marks.filter((_, i) => i !== index);
                            setForm({ ...form, subject_wise_marks: next });
                          }}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.student_id} className="bg-slate-900 hover:bg-slate-800">{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} {editing ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Result</DialogTitle><DialogDescription>Are you sure you want to delete this semester result for {deleting?.students?.name ?? "this student"}?</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
