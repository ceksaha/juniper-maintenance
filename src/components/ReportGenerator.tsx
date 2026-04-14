import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const ReportGenerator = () => {
    const [loading, setLoading] = useState(false);
    const [lastReportUrl, setLastReportUrl] = useState<string | null>(null);

    const generateReport = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/reports', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (response.ok) {
                setLastReportUrl(data.url);
                toast.success('Report generated successfully!');
            } else {
                toast.error('Failed to generate report: ' + data.message);
            }
        } catch (error) {
            console.error('Error generating report:', error);
            toast.error('Error generating report');
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateExcel = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/reports/excel', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `network-report-${Date.now()}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success('Laporan Excel berhasil diunduh!');
      } else {
        const data = await response.json();
        toast.error(data.message || 'Gagal membuat laporan Excel');
      }
    } catch (error: any) {
      toast.error('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Generator Laporan Perangkat</h2>
      <p className="text-gray-600 mb-4">
        Buat laporan PDF yang merangkum status dan log semua perangkat.
      </p>
      <div className="flex gap-3">
        <button
          onClick={generateReport} // Changed from handleGenerate to generateReport
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors font-semibold"
        >
          {loading ? 'Membuat...' : 'Buat Laporan PDF'}
        </button>
        <button
          onClick={handleGenerateExcel}
          disabled={loading}
          className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors font-semibold"
        >
          {loading ? 'Membuat...' : 'Export ke Excel'}
        </button>
      </div>

            {lastReportUrl && (
                <div className="mt-4">
                    <a 
                        href={lastReportUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 underline"
                    >
                        Unduh Laporan Terakhir
                    </a>
                </div>
            )}
        </div>
    );
};

export default ReportGenerator;