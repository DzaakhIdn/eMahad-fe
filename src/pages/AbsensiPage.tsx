import React, { useEffect, useState } from "react";
import { absensiAPI, santriAPI, kelasAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Calendar as CalendarIcon,
  CheckCircle,
  XCircle,
  AlertCircle,
  Circle,
} from "lucide-react";
import { toast } from "sonner";
import type { Absensi, Santri, Kelas } from "@/types";
import { useAuth } from "@/context/AuthContext";

const AbsensiPage: React.FC = () => {
  const { user } = useAuth();
  const [absensiList, setAbsensiList] = useState<Absensi[]>([]);
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [formData, setFormData] = useState({
    santri_id: "",
    kelas_id: "",
    tanggal: new Date().toISOString().split("T")[0],
    status: "hadir",
    keterangan: "",
  });

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      const [absensiRes, santriRes, kelasRes] = await Promise.all([
        absensiAPI.getAll({ tanggal: selectedDate }),
        santriAPI.getAll(),
        kelasAPI.getAll(),
      ]);
      setAbsensiList(absensiRes.data);
      setSantriList(santriRes.data);
      setKelasList(kelasRes.data);
    } catch (error) {
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await absensiAPI.create(formData);
      toast.success("Absensi berhasil ditambahkan");
      setDialogOpen(false);
      setFormData({
        santri_id: "",
        kelas_id: "",
        tanggal: new Date().toISOString().split("T")[0],
        status: "hadir",
        keterangan: "",
      });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Terjadi kesalahan");
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: any = {
      hadir: {
        color: "bg-emerald-100 text-emerald-700 border-emerald-200",
        icon: CheckCircle,
      },
      izin: {
        color: "bg-blue-100 text-blue-700 border-blue-200",
        icon: AlertCircle,
      },
      sakit: {
        color: "bg-amber-100 text-amber-700 border-amber-200",
        icon: AlertCircle,
      },
      alpa: { color: "bg-red-100 text-red-700 border-red-200", icon: XCircle },
    };
    const variant = variants[status] || variants.hadir;
    const Icon = variant.icon;
    return (
      <Badge
        className={`${variant.color} border flex items-center gap-1 w-fit`}
      >
        <Icon className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const stats = {
    hadir: absensiList.filter((a) => a.status === "hadir").length,
    izin: absensiList.filter((a) => a.status === "izin").length,
    sakit: absensiList.filter((a) => a.status === "sakit").length,
    alpa: absensiList.filter((a) => a.status === "alpa").length,
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );

  return (
    <div className="space-y-6" data-testid="absensi-page">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex items-center gap-3">
          <CalendarIcon className="w-5 h-5 text-emerald-600" />
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-fit border-emerald-200"
            data-testid="date-filter"
          />
        </div>
        {user?.role !== "santri" && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-gradient-to-r from-emerald-600 to-emerald-700"
                data-testid="add-absensi-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Tambah Absensi
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Tambah Absensi</DialogTitle>
              </DialogHeader>
              <form
                onSubmit={handleSubmit}
                className="space-y-4"
                data-testid="absensi-form"
              >
                <div className="space-y-2">
                  <Label>Santri</Label>
                  <Select
                    value={formData.santri_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, santri_id: value })
                    }
                    required
                  >
                    <SelectTrigger data-testid="santri-select">
                      <SelectValue placeholder="Pilih Santri" />
                    </SelectTrigger>
                    <SelectContent>
                      {santriList.map((santri) => (
                        <SelectItem key={santri.id} value={santri.id}>
                          {santri.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Kelas</Label>
                  <Select
                    value={formData.kelas_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, kelas_id: value })
                    }
                    required
                  >
                    <SelectTrigger data-testid="kelas-select">
                      <SelectValue placeholder="Pilih Kelas" />
                    </SelectTrigger>
                    <SelectContent>
                      {kelasList.map((kelas) => (
                        <SelectItem key={kelas.id} value={kelas.id}>
                          {kelas.nama}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tanggal</Label>
                  <Input
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) =>
                      setFormData({ ...formData, tanggal: e.target.value })
                    }
                    required
                    data-testid="tanggal-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                    required
                  >
                    <SelectTrigger data-testid="status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hadir">Hadir</SelectItem>
                      <SelectItem value="izin">Izin</SelectItem>
                      <SelectItem value="sakit">Sakit</SelectItem>
                      <SelectItem value="alpa">Alpa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Keterangan</Label>
                  <Input
                    value={formData.keterangan}
                    onChange={(e) =>
                      setFormData({ ...formData, keterangan: e.target.value })
                    }
                    data-testid="keterangan-input"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-emerald-600 to-emerald-700"
                    data-testid="submit-absensi"
                  >
                    Simpan
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Hadir",
            value: stats.hadir,
            color: "from-emerald-500 to-emerald-600",
            icon: CheckCircle,
          },
          {
            label: "Izin",
            value: stats.izin,
            color: "from-blue-500 to-blue-600",
            icon: AlertCircle,
          },
          {
            label: "Sakit",
            value: stats.sakit,
            color: "from-amber-500 to-amber-600",
            icon: AlertCircle,
          },
          {
            label: "Alpa",
            value: stats.alpa,
            color: "from-red-500 to-red-600",
            icon: XCircle,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="glass-effect border-emerald-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-emerald-600 font-medium">
                      {stat.label}
                    </p>
                    <h3 className="text-2xl font-bold text-emerald-900 mt-1">
                      {stat.value}
                    </h3>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Absensi Table */}
      <Card className="glass-effect border-emerald-100">
        <CardHeader>
          <CardTitle>
            Daftar Absensi -{" "}
            {new Date(selectedDate).toLocaleDateString("id-ID", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Santri</TableHead>
                <TableHead>Kelas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Keterangan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {absensiList.map((absensi) => {
                const santri = santriList.find(
                  (s) => s.id === absensi.santri_id
                );
                const kelas = kelasList.find((k) => k.id === absensi.kelas_id);
                return (
                  <TableRow key={absensi.id}>
                    <TableCell className="font-medium">
                      {santri?.name}
                    </TableCell>
                    <TableCell>{kelas?.nama}</TableCell>
                    <TableCell>{getStatusBadge(absensi.status)}</TableCell>
                    <TableCell>{absensi.keterangan || "-"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {absensiList.length === 0 && (
            <div className="text-center py-8 text-emerald-600">
              Tidak ada data absensi untuk tanggal ini
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AbsensiPage;
