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
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, Loader2, Search, Bell } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { AdminPagination, usePagination } from "@/components/admin-pagination";

interface Notification {
  id: number;
  student_id: number | null;
  title: string;
  message: string;
  type: string;
  date: string;
  is_read: boolean;
  created_at: string | null;
  students?: { id: number; name: string; registration_number: string } | null;
}

const emptyForm = {
  student_id: "" as string,
  title: "",
  message: "",
  type: "general",
  date: new Date().toISOString().split("T")[0],
  is_read: false,
};

const notificationTypes = ["general", "academic", "fee", "attendance", "event", "alert"];

export default function NotificationsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Notification[]>([]);
  const [students, setStudents] = useState<{ id: number; name: string; registration_number: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Notification | null>(null);
  const [deleting, setDeleting] = useState<Notification | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([fetch("/api/admin/notifications"), fetch("/api/admin/students")]);
      const d1 = await r1.json();
      const d2 = await r2.json();
      if (d1.data) setItems(d1.data);
      if (d2.data) setStudents(d2.data.map((s: { id: number; name: string; registration_number: string }) => ({ id: s.id, name: s.name, registration_number: s.registration_number })));
    } catch { toast({ title: "Error", description: "Failed to load data", variant: "destructive" }); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  function openCreate() { setEditing(null); setForm(emptyForm); setDialogOpen(true); }
  function openEdit(item: Notification) {
    setEditing(item);
    setForm({
      student_id: item.student_id ? String(item.student_id) : "",
      title: item.title,
      message: item.message,
      type: item.type,
      date: item.date,
      is_read: item.is_read,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editing ? "PUT" : "POST";
      const payload = {
        student_id: form.student_id ? parseInt(form.student_id) : null,
        title: form.title,
        message: form.message,
        type: form.type,
        date: form.date,
        is_read: form.is_read,
      };
      const body = editing ? { id: editing.id, ...payload } : payload;
      const res = await fetch("/api/admin/notifications", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast({ title: editing ? "Notification updated" : "Notification created" });
      setDialogOpen(false); fetchData();
    } catch (err: unknown) { toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to save", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/notifications", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: deleting.id }) });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      toast({ title: "Notification deleted" }); setDeleteOpen(false); setDeleting(null); fetchData();
    } catch (err: unknown) { toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to delete", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  const filtered = items.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.message.toLowerCase().includes(search.toLowerCase()) ||
    n.type.toLowerCase().includes(search.toLowerCase()) ||
    n.students?.name?.toLowerCase().includes(search.toLowerCase()) ||
    n.students?.registration_number?.toLowerCase().includes(search.toLowerCase())
  );

  const { totalItems, totalPages, pageSize, getPageItems } = usePagination(filtered, 10);
  const paginatedItems = getPageItems(currentPage);

  // Reset page when search changes
  useEffect(() => { setCurrentPage(1); }, [search]);

  function typeBadgeVariant(type: string) {
    switch (type) {
      case "alert": return "destructive" as const;
      case "academic": return "default" as const;
      case "fee": return "secondary" as const;
      default: return "outline" as const;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="h-6 w-6 text-slate-600" /> Notifications
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage student notifications</p>
        </div>
        <Button onClick={openCreate} className="bg-slate-900 hover:bg-slate-800"><Plus className="h-4 w-4 mr-2" /> Add Notification</Button>
      </div>

      <Card>
        <CardHeader className="pb-3"><div className="flex items-center gap-2"><Search className="h-4 w-4 text-slate-400" /><Input placeholder="Search by title, message, type, student..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" /></div></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Read</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12"><Loader2 className="h-6 w-6 animate-spin mx-auto text-slate-400" /></TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12 text-slate-400">No notifications found</TableCell></TableRow>
                ) : paginatedItems.map(n => (
                  <TableRow key={n.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{n.title}</div>
                        <div className="text-xs text-slate-500 max-w-[250px] truncate">{n.message}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{n.students ? n.students.name : <span className="text-slate-400 italic">Global</span>}</TableCell>
                    <TableCell><Badge variant={typeBadgeVariant(n.type)}>{n.type}</Badge></TableCell>
                    <TableCell className="text-sm">{n.date}</TableCell>
                    <TableCell>
                      <Badge variant={n.is_read ? "secondary" : "outline"}>{n.is_read ? "Read" : "Unread"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(n)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { setDeleting(n); setDeleteOpen(true); }} className="text-red-600 hover:text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? "Edit Notification" : "Add New Notification"}</DialogTitle><DialogDescription>{editing ? "Update notification details." : "Create a new notification."}</DialogDescription></DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Student (leave empty for global)</Label>
              <Select value={form.student_id} onValueChange={(v) => setForm({ ...form, student_id: v === "none" ? "" : v })}>
                <SelectTrigger><SelectValue placeholder="All students (global)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">All students (global)</SelectItem>
                  {students.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name} ({s.registration_number})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type *</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {notificationTypes.map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2"><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Notification title" /></div>
            <div className="space-y-2 md:col-span-2"><Label>Message *</Label><Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Notification message..." rows={3} /></div>
            <div className="space-y-2"><Label>Date *</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div className="space-y-2 flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_read} onChange={(e) => setForm({ ...form, is_read: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />
                <span className="text-sm">Mark as read</span>
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.title || !form.message} className="bg-slate-900 hover:bg-slate-800">{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} {editing ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Notification</DialogTitle><DialogDescription>Are you sure you want to delete &quot;{deleting?.title}&quot;?</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={saving}>{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
