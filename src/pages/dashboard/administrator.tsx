import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import MaintenanceScheduler from '../../components/MaintenanceScheduler';
import MaintenanceTargetManager from '../../components/MaintenanceTargetManager'; // New Component
import DeviceSummaryDashboard from '../../components/DeviceSummaryDashboard';
import SavedReportsViewer from '../../components/SavedReportsViewer';
import UserManagement from '../../components/UserManagement';

const AdministratorDashboard = () => {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string; role: string; photoUrl?: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'schedule' | 'users'>('dashboard');

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');

      if (!token || !userData) {
        router.push('/login');
        return;
      }

      try {
        const parsedUser = JSON.parse(userData);
        if (parsedUser.role !== 'administrator') {
          router.push('/login');
          return;
        }

        setUser(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
      }
    };

    checkAuth();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          <p className="text-gray-500 font-medium">Memuat Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Head>
        <title>Dashboard Administrator - Juniper Maintenance</title>
      </Head>

      <ToastContainer position="top-right" autoClose={3000} />

      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800 tracking-tight">Dashboard Administrator</h1>
                <p className="text-xs text-gray-500">Monitoring & Manajemen User - {user.username}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === 'dashboard' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('schedule')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === 'schedule' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Kelola Jadwal
                </button>
                <button
                  onClick={() => setActiveTab('users')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === 'users' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Manajemen User
                </button>
              </div>



              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                 {user.photoUrl ? (
                    <img className="h-9 w-9 rounded-full object-cover border border-gray-200" src={user.photoUrl} alt={user.username} />
                 ) : (
                    <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                 )}
                 <div className="hidden md:block text-right mr-2">
                    <div className="text-sm font-medium text-gray-700">{user.username}</div>
                    <div className="text-xs text-gray-500 capitalize">{user.role}</div>
                 </div>
              </div>

              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm hover:shadow-md"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Scheduler (Read Only) */}
              <div className="lg:col-span-1">
                <MaintenanceScheduler />
              </div>
              
              {/* Right Column: Device Summary */}
              <div className="lg:col-span-2">
                <DeviceSummaryDashboard />
              </div>
            </div>

            {/* Reports Table */}
            <SavedReportsViewer />
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="animate-fade-in">
            <MaintenanceTargetManager />
          </div>
        )}

        {activeTab === 'users' && (
          <div className="animate-fade-in">
            <UserManagement />
          </div>
        )}
      </main>
    </div>
  );
};

export default AdministratorDashboard;
