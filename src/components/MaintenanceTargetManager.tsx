import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

interface User {
  id: number;
  username: string;
  role: string;
}

interface Target {
  id: number;
  location: string;
  month: number;
  year: number;
  user?: User;
}

const MaintenanceTargetManager: React.FC = () => {
  const [targets, setTargets] = useState<Target[]>([]);
  const [newLocation, setNewLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLocation, setEditLocation] = useState('');
  
  // Initialize with current date
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [editUserId, setEditUserId] = useState<string>('');

  useEffect(() => {
    fetchTargets();
    fetchUsers();
  }, [selectedMonth, selectedYear]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Filter only engineers if needed, but let's show all for now or filter by role
        setUsers(data.filter((u: User) => u.role === 'engineer'));
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchTargets = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const targetRes = await fetch(`/api/maintenance/targets?month=${selectedMonth}&year=${selectedYear}`, { headers });
      if (targetRes.ok) {
        const targetData = await targetRes.json();
        // Sort by city name (text after KPPBC prefix)
        const sortedTargets = Array.isArray(targetData) 
          ? targetData.sort((a: Target, b: Target) => {
              const getCityName = (location: string) => {
                // Remove common prefixes like "KPPBC TMC C", "KPPBC TMP C", "KPU BC Tipe C", etc.
                const prefixPatterns = [
                  /^KPPBC\s+TM[CP]\s+C\s+/i,
                  /^KPPBC\s+TJ\.\s+/i,
                  /^KPPBC\s+Tipe\s+[A-Z]\s+/i,
                  /^KPU\s+BC\s+Tipe\s+C\s+/i,
                  /^KPPBC\s+/i
                ];
                
                let cityName = location.trim();
                for (const pattern of prefixPatterns) {
                  cityName = cityName.replace(pattern, '');
                }
                
                return cityName.toLowerCase();
              };
              const cityA = getCityName(a.location);
              const cityB = getCityName(b.location);
              return cityA.localeCompare(cityB);
            })
          : [];
        setTargets(sortedTargets);
      } else {
        const errorData = await targetRes.json().catch(() => ({}));
        console.error('Failed to fetch targets:', targetRes.status, errorData);
        if (targetRes.status === 401) {
          toast.error('Sesi habis, silakan login ulang');
          // Optional: redirect to login
        } else {
          toast.error(`Gagal memuat target: ${errorData.message || targetRes.statusText}`);
        }
      }
    } catch (error) {
      console.error('Error fetching targets:', error);
      toast.error('Gagal memuat target');
    } finally {
      setLoading(false);
    }
  };

  const addTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/maintenance/targets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          location: newLocation,
          month: selectedMonth,
          year: selectedYear,
          userId: selectedUserId
        })
      });

      if (response.ok) {
        toast.success('Target lokasi ditambahkan');
        setNewLocation('');
        fetchTargets();
      } else {
        const err = await response.json();
        toast.error(`Gagal menambah target: ${err.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding target:', error);
      toast.error('Gagal menambah target');
    }
  };

  const startEdit = (target: Target) => {
    setEditingId(target.id);
    setEditLocation(target.location);
    setEditUserId(target.user?.id.toString() || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditLocation('');
  };

  const updateTarget = async (id: number) => {
    if (!editLocation.trim()) {
      toast.error('Lokasi tidak boleh kosong');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/maintenance/targets?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          location: editLocation,
          userId: editUserId
        })
      });

      if (response.ok) {
        toast.success('Target berhasil diupdate');
        setEditingId(null);
        setEditLocation('');
        fetchTargets();
      } else {
        const err = await response.json();
        toast.error(`Gagal mengupdate target: ${err.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error updating target:', error);
      toast.error('Gagal mengupdate target');
    }
  };

  const deleteTarget = async (id: number) => {
    if (!confirm('Hapus target ini?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/maintenance/targets?id=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        toast.success('Target dihapus');
        fetchTargets();
      }
    } catch (error) {
      console.error('Error deleting target:', error);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Jadwal Maintenance</h2>
          <p className="text-sm text-gray-500">Tentukan lokasi wajib kunjungan per bulan</p>
        </div>
        <div className="flex gap-2">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="border rounded-lg px-3 py-2 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleDateString('id-ID', { month: 'long' })}
              </option>
            ))}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="border rounded-lg px-3 py-2 text-sm bg-gray-50 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={2024}>2024</option>
            <option value={2025}>2025</option>
          </select>
        </div>
      </div>

      {/* Add Target Form */}
      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
        <form onSubmit={addTarget} className="flex gap-3">
          <input
            type="text"
            placeholder="Masukkan nama lokasi (misal: KPPBC TMC C Belawan)..."
            value={newLocation}
            onChange={(e) => setNewLocation(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-48"
          >
            <option value="">Pilih Engineer</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.username}</option>
            ))}
          </select>
          <button 
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            Tambah Jadwal
          </button>
        </form>
        <p className="text-xs text-gray-500 mt-2 ml-1">
          * Nama lokasi harus sesuai dengan yang diinput Engineer saat membuat laporan.
        </p>
      </div>

      {/* Target List Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lokasi Target</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Engineer</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {targets.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-gray-500 text-sm">
                  Belum ada target lokasi untuk periode ini.
                </td>
              </tr>
            ) : (
              targets.map((target, index) => (
                <tr key={target.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{index + 1}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {editingId === target.id ? (
                      <input
                        type="text"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="border border-blue-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
                        autoFocus
                      />
                    ) : (
                      target.location
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {editingId === target.id ? (
                      <select
                        value={editUserId}
                        onChange={(e) => setEditUserId(e.target.value)}
                        className="border border-blue-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
                      >
                        <option value="">Pilih Engineer</option>
                        {users.map(user => (
                          <option key={user.id} value={user.id}>{user.username}</option>
                        ))}
                      </select>
                    ) : (
                      target.user?.username || '-'
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {editingId === target.id ? (
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => updateTarget(target.id)}
                          className="text-green-600 hover:text-green-900 bg-green-50 px-3 py-1 rounded-md transition-colors"
                        >
                          Simpan
                        </button>
                        <button 
                          onClick={cancelEdit}
                          className="text-gray-600 hover:text-gray-900 bg-gray-100 px-3 py-1 rounded-md transition-colors"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => startEdit(target)}
                          className="text-blue-600 hover:text-blue-900 bg-blue-50 px-3 py-1 rounded-md transition-colors"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => deleteTarget(target.id)}
                          className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1 rounded-md transition-colors"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MaintenanceTargetManager;
