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
import { Plus, Pencil, Trash2, Loader2, Search, ClipboardCheck } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { AdminPagination, usePagination } from "@/components/admin-pagination";
import { CsvImportButton } from "@/components/csv-import-button";
import { csvInteger, csvNumber } from "@/lib/csv";

interface AttendanceRow {
  id: number;
  student_id: number;
  code: string;
  name: string;
  semester: number;
  total_classes: number;
  attended_classes: number;
  attendance_percentage: number;
  status: string;
  students?: { id: number; name: string; registration_number: string };
}

type AttendanceInsert = Omit<AttendanceRow, "id" | "students">;

const emptyForm = {
  student_id: 0,
  code: "",
  name: "",
  semester: 1,
  total_classes: 0,
  attended_classes: 0,
  attendance_percentage: 0,
  status: "In Progress",
};

export default function AttendanceAdminPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<AttendanceRow[]>([]);
  const [students, setStudents] = useState<{ id: number; name: string; registration_number: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<AttendanceRow | null>(null);
  const [deleting, setDeleting] = useState<AttendanceRow | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [currentPage, setCurrentPage] = useState(1);

  const recalculateAttendance = useCallback((totalClasses: number, attendedClasses: number) => {
    if (!totalClasses || totalClasses <= 0) return 0;
    return Number(((attendedClasses / totalClasses) * 100).toFixed(2));
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([fetch("/api/admin/attendance"), fetch("/api/admin/students")]);
      const d1 = await r1.json();
      const d2 = await r2.json();
      if (d1.data) setItems(d1.data);
      if (d2.data) {
        setStudents(d2.data.map((s: { id: number; name: string; registration_number: string }) => ({
          id: s.id,
          name: s.name,
          registration_number: s.registration_number,
        })));
      }
    } catch {
      toast({ title: "Error", description: "Failed to load attendance data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(item: AttendanceRow) {
    setEditing(item);
    setForm({
      student_id: item.student_id,
      code: item.code,
      name: item.name,
      semester: item.semester,
      total_classes: item.total_classes,
      attended_classes: item.attended_classes,
      attendance_percentage: Number(item.attendance_percentage),
      status: item.status,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editing ? "PUT" : "POST";
      const computedAttendance = recalculateAttendance(form.total_classes, form.attended_classes);
      const body = editing
        ? { id: editing.id, ...form, attendance_percentage: computedAttendance }
        : { ...form, attendance_percentage: computedAttendance };

      const res = await fetch("/api/admin/attendance", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save attendance");

      toast({ title: editing ? "Attendance updated" : "Attendance created" });
      setDialogOpen(false);
      fetchData();
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/attendance", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleting.id }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error);
      }
      toast({ title: "Attendance deleted" });
      setDeleteOpen(false);
      setDeleting(null);
      fetchData();
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to delete", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function handleCsvImport(rows: AttendanceInsert[]) {
    const normalized = rows.map((row) => {
      const totalClasses = Number(row.total_classes || 0);
      const attendedClasses = Number(row.attended_classes || 0);
      const attendancePercentage = recalculateAttendance(totalClasses, attendedClasses);

      return {
        ...row,
        attendance_percentage: attendancePercentage,
      };
    });

    const res = await fetch("/api/admin/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalized),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to import attendance");
    await fetchData();
  }

  const filtered = items.filter((a) =>
    a.code.toLowerCase().includes(search.toLowerCase()) ||
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.students?.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.students?.registration_number?.toLowerCase().includes(search.toLowerCase())
  );

  const { totalItems, totalPages, pageSize, getPageItems } = usePagination(filtered, 10);
  const paginatedItems = getPageItems(currentPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <ClipboardCheck className="h-6 w-6 text-slate-600" /> Attendance
          </h1>
          <p className="mt-1 text-sm text-slate-500">Manage subject-wise attendance for each student</p>
        </div>
        <div className="flex items-center gap-2">
          <CsvImportButton
            label="Import Attendance CSV"
            requiredHeaders={["student_id", "code", "name", "semester", "total_classes", "attended_classes"]}
            mapRow={(row) => ({
              student_id: csvInteger(row.student_id ?? "", 0),
              code: (row.code ?? "").toUpperCase(),
              name: row.name ?? "",
              semester: csvInteger(row.semester ?? "", 1),
              total_classes: csvInteger(row.total_classes ?? "", 0),
              attended_classes: csvInteger(row.attended_classes ?? "", 0),
              attendance_percentage: csvNumber(row.attendance_percentage ?? "", 0),
              status: row.status || "In Progress",
            })}
            onImport={handleCsvImport}
          />
          <Button onClick={openCreate} className="bg-slate-900 hover:bg-slate-800">
            <Plus className="mr-2 h-4 w-4" /> Add Attendance
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by subject code, subject name, or student..."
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
                  <TableHead>Student</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Attended</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" />
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center text-slate-400">
                      No attendance records found
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedItems.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="text-sm">
                        <div>{a.students?.name ?? "-"}</div>
                        <div className="text-xs text-slate-500">{a.students?.registration_number}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-mono text-sm">{a.code}</div>
                        <div className="text-xs text-slate-500">{a.name}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">Sem {a.semester}</Badge>
                      </TableCell>
                      <TableCell>{a.attended_classes}</TableCell>
                      <TableCell>{a.total_classes}</TableCell>
                      <TableCell className="font-semibold">{Number(a.attendance_percentage).toFixed(2)}%</TableCell>
                      <TableCell>
                        <Badge variant={a.status === "Completed" ? "default" : a.status === "Backlog" ? "destructive" : "secondary"}>
                          {a.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(a)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setDeleting(a);
                              setDeleteOpen(true);
                            }}
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Attendance" : "Add Attendance"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update attendance details." : "Add subject-wise attendance for a student."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>Student *</Label>
              <Select value={form.student_id ? String(form.student_id) : ""} onValueChange={(v) => setForm({ ...form, student_id: parseInt(v, 10) })}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name} ({s.registration_number})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Subject Code *</Label>
              <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="CS601" />
            </div>
            <div className="space-y-2">
              <Label>Subject Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Machine Learning" />
            </div>
            <div className="space-y-2">
              <Label>Semester *</Label>
              <Input type="number" min={1} max={12} value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value, 10) || 1 })} />
            </div>
            <div className="space-y-2">
              <Label>Status *</Label>
              <Select value={form.status} onValueChange={(value) => setForm({ ...form, status: value })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Backlog">Backlog</SelectItem>
                  <SelectItem value="Failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Total Classes *</Label>
              <Input
                type="number"
                min={0}
                value={form.total_classes}
                onChange={(e) => {
                  const totalClasses = parseInt(e.target.value, 10) || 0;
                  const percentage = recalculateAttendance(totalClasses, form.attended_classes);
                  setForm({ ...form, total_classes: totalClasses, attendance_percentage: percentage });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Attended Classes *</Label>
              <Input
                type="number"
                min={0}
                value={form.attended_classes}
                onChange={(e) => {
                  const attendedClasses = parseInt(e.target.value, 10) || 0;
                  const percentage = recalculateAttendance(form.total_classes, attendedClasses);
                  setForm({ ...form, attended_classes: attendedClasses, attendance_percentage: percentage });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Attendance %</Label>
              <Input type="number" step="0.01" value={form.attendance_percentage} readOnly />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSave}
              disabled={saving || !form.student_id || !form.code || !form.name}
              className="bg-slate-900 hover:bg-slate-800"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Attendance</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete attendance for <strong>{deleting?.code} {deleting?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
