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
import { Plus, Pencil, Trash2, Loader2, Search, DollarSign } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { AdminPagination, usePagination } from "@/components/admin-pagination";
import { CsvImportButton } from "@/components/csv-import-button";
import { csvInteger, csvNullable, csvNumber } from "@/lib/csv";

interface Fee {
  id: number;
  student_id: number;
  semester: number;
  description: string;
  amount: number;
  paid_amount: number;
  due_date: string | null;
  paid_date: string | null;
  status: string;
  transaction_id: string | null;
  students?: { id: number; name: string; registration_number: string };
}

type FeeInsert = Omit<Fee, "id" | "students">;

const emptyForm = {
  student_id: 0, semester: 1, description: "", amount: 0, paid_amount: 0,
  due_date: "", paid_date: "", status: "Pending", transaction_id: "",
};

export default function FeesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Fee[]>([]);
  const [students, setStudents] = useState<{ id: number; name: string; registration_number: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Fee | null>(null);
  const [deleting, setDeleting] = useState<Fee | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([fetch("/api/admin/fees"), fetch("/api/admin/students")]);
      const d1 = await r1.json();
      const d2 = await r2.json();
      if (d1.data) setItems(d1.data);
      if (d2.data) setStudents(d2.data.map((s: { id: number; name: string; registration_number: string }) => ({ id: s.id, name: s.name, registration_number: s.registration_number })));
    } catch { toast({ title: "Error", description: "Failed to load data", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  function openCreate() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(item: Fee) {
    setEditing(item);
    setForm({
      student_id: item.student_id, semester: item.semester, description: item.description,
      amount: Number(item.amount), paid_amount: Number(item.paid_amount),
      due_date: item.due_date || "", paid_date: item.paid_date || "",
      status: item.status, transaction_id: item.transaction_id || "",
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editing ? "PUT" : "POST";
      const payload = { ...form, due_date: form.due_date || null, paid_date: form.paid_date || null, transaction_id: form.transaction_id || null };
      const body = editing ? { id: editing.id, ...payload } : payload;
      const res = await fetch("/api/admin/fees", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ title: editing ? "Fee updated" : "Fee created" });
      setDialogOpen(false); fetchData();
    } catch (err: unknown) { toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/fees", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: deleting.id }) });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      toast({ title: "Fee deleted" }); setDeleteOpen(false); setDeleting(null); fetchData();
    } catch (err: unknown) { toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to delete", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  async function handleCsvImport(rows: FeeInsert[]) {
    const res = await fetch("/api/admin/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rows),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to import fees");
    await fetchData();
  }

  const filtered = items.filter(f =>
    f.description.toLowerCase().includes(search.toLowerCase()) ||
    f.students?.name?.toLowerCase().includes(search.toLowerCase()) ||
    f.students?.registration_number?.toLowerCase().includes(search.toLowerCase())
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
            <DollarSign className="h-6 w-6 text-slate-600" /> Fees
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage fee records</p>
        </div>
        <div className="flex items-center gap-2">
          <CsvImportButton
            label="Import Fees CSV"
            requiredHeaders={["student_id", "semester", "description", "amount"]}
            mapRow={(row) => ({
              student_id: csvInteger(row.student_id ?? "", 0),
              semester: csvInteger(row.semester ?? "", 1),
              description: row.description ?? "",
              amount: csvNumber(row.amount ?? "", 0),
              paid_amount: csvNumber(row.paid_amount ?? "", 0),
              due_date: csvNullable(row.due_date ?? ""),
              paid_date: csvNullable(row.paid_date ?? ""),
              status: row.status || "Pending",
              transaction_id: csvNullable(row.transaction_id ?? ""),
            })}
            onImport={handleCsvImport}
          />
          <Button onClick={openCreate} className="bg-slate-900 hover:bg-slate-800"><Plus className="h-4 w-4 mr-2" /> Add Fee</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3"><div className="flex items-center gap-2"><Search className="h-4 w-4 text-slate-400" /><Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" /></div></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Sem</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-12"><Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" /></TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-12 text-slate-400">No fee records found</TableCell></TableRow>
                ) : paginatedItems.map(f => (
                  <TableRow key={f.id}>
                    <TableCell className="text-sm">{f.students ? `${f.students.name}` : "-"}</TableCell>
                    <TableCell className="font-medium">{f.description}</TableCell>
                    <TableCell><Badge variant="secondary">Sem {f.semester}</Badge></TableCell>
                    <TableCell className="font-mono">Rs. {Number(f.amount).toLocaleString()}</TableCell>
                    <TableCell className="font-mono">Rs. {Number(f.paid_amount).toLocaleString()}</TableCell>
                    <TableCell className="text-sm">{f.due_date || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={f.status === "Paid" ? "default" : f.status === "Partial" ? "secondary" : "destructive"}>
                        {f.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(f)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { setDeleting(f); setDeleteOpen(true); }} className="text-red-600 hover:text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? "Edit Fee" : "Add New Fee"}</DialogTitle><DialogDescription>{editing ? "Update fee details." : "Add a new fee record."}</DialogDescription></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Student *</Label>
              <Select value={form.student_id ? String(form.student_id) : ""} onValueChange={(v) => setForm({ ...form, student_id: parseInt(v) })}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name} ({s.registration_number})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Semester *</Label><Input type="number" min={1} value={form.semester} onChange={(e) => setForm({ ...form, semester: parseInt(e.target.value) || 1 })} /></div>
            <div className="space-y-2 md:col-span-2"><Label>Description *</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tuition Fee - Semester 6" /></div>
            <div className="space-y-2"><Label>Amount *</Label><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>Paid Amount</Label><Input type="number" value={form.paid_amount} onChange={(e) => setForm({ ...form, paid_amount: parseFloat(e.target.value) || 0 })} /></div>
            <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} /></div>
            <div className="space-y-2"><Label>Paid Date</Label><Input type="date" value={form.paid_date} onChange={(e) => setForm({ ...form, paid_date: e.target.value })} /></div>
            <div className="space-y-2">
              <Label>Status *</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Partial">Partial</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Transaction ID</Label><Input value={form.transaction_id} onChange={(e) => setForm({ ...form, transaction_id: e.target.value })} placeholder="TXN123456" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-slate-900 hover:bg-slate-800">{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} {editing ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Fee</DialogTitle><DialogDescription>Are you sure you want to delete this fee record?</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
