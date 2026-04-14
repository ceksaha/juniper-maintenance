import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import DeviceForm from '../../components/DeviceForm';
// Production mode: Use DeviceListProduction for hybrid SSH + Web Serial API support
import DeviceList from '../../components/DeviceListProduction';
import CommandManager from '../../components/CommandManager';
import SiteReportVisualization from '../../components/SiteReportVisualization';
import SavedReportsViewer from '../../components/SavedReportsViewer';


const EngineerDashboard = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingDevice, setEditingDevice] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'devices' | 'commands' | 'reports'>('devices');
  const [selectedReportDeviceId, setSelectedReportDeviceId] = useState<number | null>(null);
  
  // Profile Edit State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    password: '',
    photoUrl: ''
  });

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');

      if (!token || !userStr) {
        console.log('No token or user found, redirecting to login');
        router.push('/login');
        return;
      }

      try {
        const userData = JSON.parse(userStr);
        
        if (userData.role !== 'engineer') {
          console.log('Role mismatch, redirecting');
          if (userData.role === 'administrator') {
             router.push('/dashboard/administrator');
          } else {
             router.push('/login');
          }
          return;
        }

        setUser(userData);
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

  const handleSaveDevice = async (deviceData: any) => {
    try {
      const token = localStorage.getItem('token');
      const url = editingDevice ? `/api/devices/${editingDevice.id}` : '/api/devices';
      const method = editingDevice ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(deviceData),
      });

      if (response.ok) {
        toast.success(editingDevice ? 'Perangkat berhasil diupdate' : 'Perangkat berhasil ditambahkan');
        setRefreshKey(prev => prev + 1);
        setEditingDevice(null);
      } else {
        const data = await response.json();
        toast.error(data.message || (editingDevice ? 'Gagal mengupdate perangkat' : 'Gagal menambahkan perangkat'));
      }
    } catch (error) {
      toast.error('Terjadi kesalahan saat menyimpan perangkat');
    }
  };

  const handleEditDevice = (device: any) => {
    setEditingDevice(device);
    setActiveTab('devices'); // Switch to devices tab when editing
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingDevice(null);
  };

  const handleOpenProfileModal = () => {
    setProfileFormData({
      password: '',
      photoUrl: user.photoUrl || ''
    });
    setIsProfileModalOpen(true);
  };

  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
  };

  const handleProfileFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Format file tidak didukung. Gunakan JPEG, PNG, GIF, atau WebP');
      return;
    }

    // Limit file size to 5MB
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB');
      return;
    }

    const formDataUpload = new FormData();
    formDataUpload.append('photo', file);

    try {
      toast.info('Mengupload foto...');
      
      const token = localStorage.getItem('token');
      const response = await fetch('/api/users/upload-photo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataUpload
      });

      const data = await response.json();

      if (response.ok) {
        setProfileFormData(prev => ({ ...prev, photoUrl: data.photoUrl }));
        toast.success('Foto berhasil diupload');
      } else {
        toast.error(data.message || data.error || 'Gagal mengupload foto');
      }
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Terjadi kesalahan saat mengupload foto');
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      const body: any = {};
      if (profileFormData.password) body.password = profileFormData.password;
      if (profileFormData.photoUrl !== user.photoUrl) body.photoUrl = profileFormData.photoUrl;

      if (Object.keys(body).length === 0) {
        handleCloseProfileModal();
        return;
      }

      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Profil berhasil diupdate');
        
        // Update local state and localStorage
        // We need to preserve the existing user data and only update what changed
        // The API returns the updated user object
        const updatedUser = { ...user, ...data };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        handleCloseProfileModal();
      } else {
        toast.error(data.error || 'Gagal mengupdate profil');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Terjadi kesalahan saat mengupdate profil');
    }
  };

  if (!user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer />
      
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            {/* User Photo */}
            {/* User Photo */}
            <img 
              className="h-12 w-12 rounded-full object-cover border-2 border-blue-200 shadow-sm" 
              src={user.photoUrl || "/uploads/engineer-profile.png"} 
              alt={user.username}
            />
            {/* User Info */}
            <div 
              className="cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors group"
              onClick={handleOpenProfileModal}
              title="Klik untuk edit profil"
            >
              <h1 className="text-2xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors">Dashboard Engineer</h1>
              <p className="text-sm text-gray-600">Selamat datang, <span className="font-semibold text-blue-600">{user.username}</span></p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
            Logout
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('devices')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'devices'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Manajemen Perangkat
            </button>
            <button
              onClick={() => setActiveTab('commands')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'commands'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Command Templates
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'reports'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📊 Laporan Site
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'devices' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">
                    {editingDevice ? 'Edit Perangkat' : 'Tambah Perangkat Baru'}
                  </h2>
                  {editingDevice && (
                    <button 
                      onClick={handleCancelEdit}
                      className="text-sm text-red-600 hover:text-red-800 underline"
                    >
                      Batal
                    </button>
                  )}
                </div>
                <DeviceForm 
                  onSubmit={handleSaveDevice} 
                  initialData={editingDevice || {}} 
                  key={editingDevice ? editingDevice.id : 'new'}
                />
              </div>
            </div>

            {/* List Section */}
            <div className="lg:col-span-2">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <DeviceList key={refreshKey} onEdit={handleEditDevice} />
              </div>
            </div>
          </div>
        ) : activeTab === 'commands' ? (
          <CommandManager />
        ) : (
          <div className="space-y-8">
            <SiteReportVisualization onDeviceChange={setSelectedReportDeviceId} />
            <SavedReportsViewer filterDeviceId={selectedReportDeviceId} />
          </div>
        )}
      </div>

      {/* Profile Edit Modal */}
      {isProfileModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">Edit Profil</h3>
              <button onClick={handleCloseProfileModal} className="text-gray-400 hover:text-gray-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleUpdateProfile} className="p-6 space-y-4">
              {/* Photo Upload */}
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100 border-2 border-gray-200">
                    {profileFormData.photoUrl ? (
                      <img src={profileFormData.photoUrl} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-1.5 rounded-full cursor-pointer hover:bg-blue-700 shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <input type="file" className="hidden" accept="image/*" onChange={handleProfileFileChange} />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  value={user.username}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password Baru <span className="text-gray-400 font-normal">(Kosongkan jika tidak ingin mengubah)</span>
                </label>
                <input
                  type="password"
                  value={profileFormData.password}
                  onChange={(e) => setProfileFormData({...profileFormData, password: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="Masukkan password baru"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={handleCloseProfileModal}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EngineerDashboard;
