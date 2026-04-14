import React, { useState, useEffect } from 'react';

interface DeviceFormProps {
  onSubmit: (data: any) => void;
  initialData?: any;
}

const DeviceForm: React.FC<DeviceFormProps> = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    ipAddress: initialData.ipAddress || '',
    username: initialData.username || '',
    password: initialData.password || '',
    port: initialData.port || '22',
    connectionType: initialData.connectionType || 'SSH',
    type: initialData.type || 'Router',
    status: initialData.status || 'Disconnected',
    location: initialData.location || '',
  });

  const [availableLocations, setAvailableLocations] = useState<string[]>([]);
  const [useCustomType, setUseCustomType] = useState(false);

  const predefinedTypes = ['Router', 'Switch', 'Firewall', 'EX-2200', 'EX-2300', 'EX-3400', 'EX-4300', 'SRX-300', 'SRX-340'];

  // Fetch available locations from maintenance targets
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/maintenance/locations', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const locations = await response.json();
          
          // Sort by city name (text after KPPBC prefix)
          const sortedLocations = locations.sort((a: string, b: string) => {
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
            const cityA = getCityName(a);
            const cityB = getCityName(b);
            return cityA.localeCompare(cityB);
          });
          
          setAvailableLocations(sortedLocations);
          

        }
      } catch (error) {
        console.error('Error fetching locations:', error);
      }
    };
    fetchLocations();
  }, [initialData.location]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        ipAddress: initialData.ipAddress || '',
        username: initialData.username || '',
        password: initialData.password || '',
        port: initialData.port || '22',
        connectionType: initialData.connectionType || 'SSH',
        type: initialData.type || 'Router',
        status: initialData.status || 'Disconnected',
        location: initialData.location || '',
      });

      // Check if type is custom
      if (initialData.type && !predefinedTypes.includes(initialData.type)) {
        setUseCustomType(true);
      }
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Handle custom type selection
    if (name === 'type' && value === '__custom__') {
      setUseCustomType(true);
      setFormData(prev => ({ ...prev, type: '' }));
      return;
    }
    
    // Auto-format port for Serial connections
    if (name === 'port' && formData.connectionType === 'Serial') {
      // If user enters just a number (e.g., "3"), convert to "COM3"
      if (value && /^\d+$/.test(value)) {
        setFormData(prev => ({ ...prev, [name]: `COM${value}` }));
        return;
      }
      // If user enters "com3" (lowercase), convert to "COM3"
      if (value && /^com\d+$/i.test(value)) {
        setFormData(prev => ({ ...prev, [name]: value.toUpperCase() }));
        return;
      }
    }
    
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Ensure ipAddress has a value for Serial connections
    const submitData = {
      ...formData,
      ipAddress: formData.connectionType === 'Serial' ? '127.0.0.1' : (formData.ipAddress || '127.0.0.1')
    };
    
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-white rounded shadow" autoComplete="off">
      <div>
        <label className="block text-sm font-medium text-gray-700">Nama / Identitas Perangkat</label>
        <input 
          type="text" 
          name="name" 
          value={formData.name} 
          onChange={handleChange} 
          className="mt-1 block w-full border rounded p-2" 
          placeholder="Contoh: Switch KPPBC Belawan, Router Kantor Pusat"
          required 
        />
        <p className="text-xs text-gray-500 mt-1">Nama untuk identifikasi perangkat, bukan model/tipe</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Lokasi / Site</label>
        {availableLocations.length > 0 ? (
          <select 
            name="location" 
            value={formData.location} 
            onChange={handleChange} 
            className="mt-1 block w-full border rounded p-2 bg-white"
            required
          >
            <option value="">-- Pilih Lokasi (Sesuai Jadwal) --</option>
            {availableLocations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        ) : (
          <div className="mt-1 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-700">
            Belum ada data lokasi jadwal maintenance. Silakan minta Admin untuk membuat Jadwal Maintenance terlebih dahulu.
          </div>
        )}
        <p className="text-xs text-gray-500 mt-1">
          Pilih lokasi dari daftar Jadwal Maintenance. Jika lokasi tidak ada, silakan tambahkan di menu "Kelola Jadwal" terlebih dahulu.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
            <label className="block text-sm font-medium text-gray-700">Tipe Koneksi</label>
            <select 
              name="connectionType" 
              value={formData.connectionType} 
              onChange={handleChange} 
              className="mt-1 block w-full border rounded p-2"
            >
              <option value="SSH">SSH</option>
              <option value="Serial">Serial (COM)</option>
            </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700">{formData.connectionType === 'SSH' ? 'Port' : 'COM Port'}</label>
            <input 
              type="text" 
              name="port" 
              value={formData.port} 
              onChange={handleChange} 
              placeholder={formData.connectionType === 'SSH' ? '22' : 'COM1'}
              className="mt-1 block w-full border rounded p-2" 
              required 
            />
        </div>
      </div>
      
      
      {formData.connectionType === 'SSH' ? (
        <div>
            <label className="block text-sm font-medium text-gray-700">Alamat IP</label>
            <input 
              type="text" 
              name="ipAddress" 
              value={formData.ipAddress} 
              onChange={handleChange} 
              className="mt-1 block w-full border rounded p-2" 
              required 
            />
        </div>
      ) : (
        <input type="hidden" name="ipAddress" value="127.0.0.1" />
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
            <label className="block text-sm font-medium text-gray-700">Username</label>
            <input 
              type="text" 
              name="username" 
              value={formData.username} 
              onChange={handleChange} 
              className="mt-1 block w-full border rounded p-2" 
              autoComplete="off"
              required 
            />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={handleChange} 
              className="mt-1 block w-full border rounded p-2" 
              autoComplete="new-password"
            />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Tipe / Model Perangkat</label>
        {useCustomType ? (
          <div className="flex gap-2">
            <input 
              type="text"
              name="type" 
              value={formData.type} 
              onChange={handleChange} 
              className="mt-1 block w-full border rounded p-2"
              placeholder="Contoh: EX-2200, SRX-300"
            />
            <button
              type="button"
              onClick={() => {
                setUseCustomType(false);
                setFormData(prev => ({ ...prev, type: 'Router' }));
              }}
              className="mt-1 px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm"
            >
              Pilih dari List
            </button>
          </div>
        ) : (
          <select 
            name="type" 
            value={formData.type} 
            onChange={handleChange} 
            className="mt-1 block w-full border rounded p-2"
          >
            {predefinedTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
            <option value="__custom__">✏️ Custom / Lainnya...</option>
          </select>
        )}
        <p className="text-xs text-gray-500 mt-1">Model/tipe teknis perangkat (misal: EX-2200, SRX-300)</p>
      </div>
      <button 
        type="submit" 
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full"
      >
        Simpan Perangkat
      </button>
    </form>
  );
};

export default DeviceForm;