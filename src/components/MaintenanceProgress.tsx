import React, { useEffect, useState } from 'react';

const MaintenanceProgress = () => {
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const targetCount = 15; // Target bulanan default

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem('token');
      // Fetch reports untuk menghitung realisasi bulan ini
      const response = await fetch('/api/reports', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const reports = await response.json();
        
        // Filter laporan bulan ini
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const thisMonthReports = reports.filter((r: any) => {
          const reportDate = new Date(r.date);
          return reportDate.getMonth() === currentMonth && reportDate.getFullYear() === currentYear;
        });

        // Hitung lokasi unik yang sudah dikunjungi
        const uniqueLocations = new Set(thisMonthReports.map((r: any) => r.location)).size;
        setCompletedCount(uniqueLocations);
      }
    } catch (error) {
      console.error('Failed to fetch progress', error);
    } finally {
      setLoading(false);
    }
  };

  const percentage = Math.min(Math.round((completedCount / targetCount) * 100), 100);
  const remaining = Math.max(0, targetCount - completedCount);
  const currentMonthName = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  if (loading) return <div className="animate-pulse h-40 bg-gray-100 rounded-xl"></div>;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Progress Maintenance</h2>
          <p className="text-sm text-gray-500">Target: {targetCount} Site / Bulan</p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100">
          {currentMonthName}
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-end gap-2 mb-3">
          <span className="text-5xl font-bold text-blue-600">{completedCount}</span>
          <span className="text-gray-500 mb-1.5 font-medium">/ {targetCount} Site Selesai</span>
        </div>
        
        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <div>
              <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                {percentage}%
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-gray-100">
            <div 
              style={{ width: `${percentage}%` }} 
              className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-1000 ease-out ${percentage >= 100 ? 'bg-green-500' : 'bg-blue-500'}`}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
        <div className="text-center p-2 rounded-lg bg-gray-50">
          <div className="text-xs text-gray-500 mb-1">Sisa Target</div>
          <div className="font-bold text-gray-800 text-lg">{remaining}</div>
        </div>
        <div className="text-center p-2 rounded-lg bg-gray-50">
          <div className="text-xs text-gray-500 mb-1">Status</div>
          <div className={`font-bold text-lg ${percentage >= 100 ? 'text-green-600' : 'text-blue-600'}`}>
            {percentage >= 100 ? 'Tercapai 🎉' : 'On Track'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceProgress;
