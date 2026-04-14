import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { exportReportToPDF } from '../utils/pdfExport2';

interface SavedReport {
  id: number;
  deviceName: string;
  location: string;
  date: string;
  data: string;
  deviceId: number;
  pic?: string;
}

interface SavedReportsViewerProps {
  filterDeviceId?: number | null;
}

const SavedReportsViewer: React.FC<SavedReportsViewerProps> = ({ filterDeviceId }) => {
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  // Sync State
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncUrl, setSyncUrl] = useState('http://192.168.7.220/juniper-maintenance'); // Default example
  const [syncUsername, setSyncUsername] = useState('');
  const [syncPassword, setSyncPassword] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState('');

  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    fetchReports();
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserRole(user.role);
      } catch (e) {
        console.error('Error parsing user data', e);
      }
    }
  }, []);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/reports', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setReports(data);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Gagal memuat laporan');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async (report: SavedReport) => {
    try {
      const data = JSON.parse(report.data);
      const filename = `Laporan_${report.location}_${report.deviceName}_${new Date(report.date).toISOString().split('T')[0]}.pdf`;
      await exportReportToPDF(data, filename);
      toast.success('PDF berhasil diunduh');
    } catch (error: any) {
      console.error('Error downloading PDF:', error);
      alert(`Gagal download PDF: ${error.message || JSON.stringify(error)}`);
      toast.error('Gagal mengunduh PDF: ' + error.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus laporan ini?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/reports/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        toast.success('Laporan berhasil dihapus');
        setReports(prev => prev.filter(r => r.id !== id));
      } else {
        const errText = await res.text();
        throw new Error(`Delete failed: ${res.status} ${errText}`);
      }
    } catch (error: any) {
      console.error('Error deleting report:', error);
      alert(`Gagal menghapus laporan: ${error.message}`);
      toast.error('Gagal menghapus laporan');
    }
  };

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncing(true);
    setSyncProgress('Menghubungkan ke server pusat...');

    try {
      // 1. Login to Remote Server
      // Remove trailing slash if present
      const baseUrl = syncUrl.replace(/\/$/, '');
      
      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: syncUsername, password: syncPassword })
      });

      if (!loginRes.ok) {
        throw new Error('Gagal login ke server pusat. Periksa URL, Username, atau Password.');
      }

      const loginData = await loginRes.json();
      const remoteToken = loginData.token;

      setSyncProgress('Login berhasil. Memulai upload laporan...');

      // 2. Upload Reports
      let successCount = 0;
      let failCount = 0;

      // Filter reports to sync (currently syncing ALL visible/filtered reports)
      const reportsToSync = filteredReports;

      for (let i = 0; i < reportsToSync.length; i++) {
        const report = reportsToSync[i];
        setSyncProgress(`Mengupload laporan ${i + 1} dari ${reportsToSync.length}: ${report.deviceName}...`);

        try {
          // Parse the stored data string back to object
          const reportDataObj = JSON.parse(report.data);

          const saveRes = await fetch(`${baseUrl}/api/reports/save`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${remoteToken}`
            },
            body: JSON.stringify({
              deviceId: report.deviceId,
              reportData: reportDataObj
            })
          });

          if (saveRes.ok) {
            successCount++;
          } else {
            failCount++;
            console.error(`Failed to sync report ${report.id}:`, await saveRes.text());
          }
        } catch (err) {
          failCount++;
          console.error(`Error syncing report ${report.id}:`, err);
        }
      }

      toast.success(`Sinkronisasi Selesai! Berhasil: ${successCount}, Gagal: ${failCount}`);
      setIsSyncModalOpen(false);

    } catch (error: any) {
      console.error('Sync error:', error);
      toast.error(error.message || 'Terjadi kesalahan saat sinkronisasi');
    } finally {
      setIsSyncing(false);
      setSyncProgress('');
    }
  };



  const handleImportClick = () => {
    document.getElementById('import-file')?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const jsonContent = event.target?.result as string;
        const importedData = JSON.parse(jsonContent);

        if (!importedData.deviceId || !importedData.data) {
          toast.error('Format file tidak valid');
          return;
        }

        const token = localStorage.getItem('token');
        const response = await fetch('/api/reports/save', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            deviceId: importedData.deviceId,
            reportData: JSON.parse(importedData.data)
          })
        });

        if (response.ok) {
          toast.success('Laporan berhasil diimport');
          fetchReports(); // Refresh list
        } else {
          const errData = await response.json();
          toast.error(errData.message || 'Gagal mengimport laporan');
        }
      } catch (error) {
        console.error('Error importing file:', error);
        toast.error('Terjadi kesalahan saat import file');
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  // Get unique months from reports
  const availableMonths = Array.from(new Set(reports.map(r => {
    const d = new Date(r.date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }))).sort().reverse();

  // Filter logic
  const filteredReports = reports.filter(report => {
    const reportDate = new Date(report.date);
    const monthYear = `${reportDate.getFullYear()}-${String(reportDate.getMonth() + 1).padStart(2, '0')}`;
    
    const matchesSearch = 
      report.deviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (report.pic && report.pic.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesMonth = selectedMonth ? monthYear === selectedMonth : true;
    
    // Debugging filter logic
    const matchesDevice = (filterDeviceId !== null && filterDeviceId !== undefined) 
      ? report.deviceId === filterDeviceId 
      : true;

    return matchesSearch && matchesMonth && matchesDevice;
  });

  // Temporary Debugging
  useEffect(() => {
    console.log('Reports:', reports.length, 'FilterDevice:', filterDeviceId);
    // toast.info(`Debug: Total ${reports.length} Reports, Filter: ${filterDeviceId}`);
  }, [reports, filterDeviceId]);

  const formatMonth = (monthYear: string) => {
    const [year, month] = monthYear.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <input 
        type="file" 
        id="import-file" 
        className="hidden" 
        accept=".json" 
        onChange={handleFileChange} 
      />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-3 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Riwayat Laporan</h2>
            <p className="text-sm text-gray-500">Total {filteredReports.length} laporan</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {userRole === 'engineer' && (
            <>
              {/* Sync Button */}
              <button
                onClick={() => setIsSyncModalOpen(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Upload ke Pusat
              </button>

              {/* Import Button */}
              <button
                onClick={handleImportClick}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 text-sm font-medium shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                Import Laporan
              </button>
            </>
          )}

          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              placeholder="Cari Site / Device / PIC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-full sm:w-64 text-sm"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 absolute left-3 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Month Filter */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white"
          >
            <option value="">Semua Bulan</option>
            {availableMonths.map(month => (
              <option key={month} value={month}>{formatMonth(month)}</option>
            ))}
          </select>

          <button
            onClick={fetchReports}
            className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
            title="Refresh Data"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      {/* Sync Modal */}
      {isSyncModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">Upload ke Server Pusat</h3>
              {!isSyncing && (
                <button onClick={() => setIsSyncModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
            
            <form onSubmit={handleSync} className="p-6 space-y-4">
              {isSyncing ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 font-medium">{syncProgress}</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">URL Server Pusat</label>
                    <input
                      type="text"
                      value={syncUrl}
                      onChange={(e) => setSyncUrl(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="https://juniper-pusat.ngrok-free.app atau http://192.168.x.x"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Masukkan alamat IP atau domain server pusat</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Username (Akun Pusat)</label>
                    <input
                      type="text"
                      value={syncUsername}
                      onChange={(e) => setSyncUsername(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="Masukkan username anda"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input
                      type="password"
                      value={syncPassword}
                      onChange={(e) => setSyncPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="Masukkan password anda"
                      required
                    />
                  </div>

                  <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-700">
                    <p><strong>Info:</strong> Semua laporan yang tampil di daftar saat ini ({filteredReports.length} laporan) akan diupload ke server pusat.</p>
                  </div>

                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsSyncModalOpen(false)}
                      className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Mulai Upload
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {filteredReports.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">Tidak ada laporan yang ditemukan</p>
          <p className="text-sm text-gray-400 mt-1">Coba ubah kata kunci pencarian atau filter bulan</p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Device
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nama Site
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    PIC
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(report.date).toLocaleString('id-ID', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{report.deviceName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {report.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 uppercase">
                          {report.pic ? report.pic.substring(0, 2) : 'SY'}
                        </div>
                        <span className="font-medium text-gray-700">{report.pic || 'System'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200">
                        ✓ Tersimpan
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">

                        <button
                          onClick={() => handleDownloadPDF(report)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-xs font-medium shadow-sm"
                          title="Download PDF"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                          PDF
                        </button>
                        <button
                          onClick={() => handleDelete(report.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-xs font-medium shadow-sm"
                          title="Hapus Laporan"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedReportsViewer;
