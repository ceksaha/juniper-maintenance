import React from 'react';
import DeviceList from '../components/DeviceList';
import DeviceForm from '../components/DeviceForm';
import ReportGenerator from '../components/ReportGenerator';
import MaintenanceProgress from '../components/MaintenanceProgress';
import DeviceSummaryDashboard from '../components/DeviceSummaryDashboard';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Dashboard = () => {
  const handleDeviceSubmit = async (data: any) => {
    try {
      const response = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        toast.success('Perangkat berhasil ditambahkan');
        window.location.reload();
      } else {
        toast.error('Gagal menambahkan perangkat');
      }
    } catch (error) {
      toast.error('Terjadi kesalahan');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-gray-900">Dashboard Maintenance Juniper</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <MaintenanceProgress />
          <DeviceSummaryDashboard />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Tambah Perangkat Baru</h2>
            <DeviceForm onSubmit={handleDeviceSubmit} />
          </div>
          
          <ReportGenerator />
        </div>

        <div className="mt-6">
          <DeviceList />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;