import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface CommandTemplate {
  id: number;
  name: string;
  command: string;
  description?: string;
  isActive: boolean;
}

interface CommandManagerProps {
  onSelectCommand?: (command: string) => void;
}

const CommandManager: React.FC<CommandManagerProps> = ({ onSelectCommand }) => {
  const [commands, setCommands] = useState<CommandTemplate[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCommand, setEditingCommand] = useState<CommandTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    command: '',
    description: ''
  });

  useEffect(() => {
    fetchCommands();
  }, []);

  const fetchCommands = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/commands', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCommands(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching commands:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const url = editingCommand ? `/api/commands/${editingCommand.id}` : '/api/commands';
      const method = editingCommand ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        toast.success(editingCommand ? 'Command berhasil diupdate' : 'Command berhasil ditambahkan');
        setIsFormOpen(false);
        setEditingCommand(null);
        setFormData({ name: '', command: '', description: '' });
        fetchCommands();
      } else {
        const data = await response.json();
        toast.error(data.message || 'Gagal menyimpan command');
      }
    } catch (error) {
      toast.error('Error menyimpan command');
    }
  };

  const handleEdit = (cmd: CommandTemplate) => {
    setEditingCommand(cmd);
    setFormData({
      name: cmd.name,
      command: cmd.command,
      description: cmd.description || ''
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus command ini?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/commands/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        toast.success('Command berhasil dihapus');
        fetchCommands();
      } else {
        toast.error('Gagal menghapus command');
      }
    } catch (error) {
      toast.error('Error menghapus command');
    }
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingCommand(null);
    setFormData({ name: '', command: '', description: '' });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">Command Templates</h2>
        <button
          onClick={() => setIsFormOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          + Tambah Command
        </button>
      </div>

      {isFormOpen && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="text-lg font-semibold mb-3">
            {editingCommand ? 'Edit Command' : 'Tambah Command Baru'}
          </h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Nama Command</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 block w-full border rounded p-2"
                placeholder="e.g., Info Host"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Command</label>
              <input
                type="text"
                value={formData.command}
                onChange={(e) => setFormData({ ...formData, command: e.target.value })}
                className="mt-1 block w-full border rounded p-2"
                placeholder="e.g., show version"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Deskripsi (Opsional)</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="mt-1 block w-full border rounded p-2"
                placeholder="Deskripsi command..."
                rows={2}
              />
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              {editingCommand ? 'Update' : 'Simpan'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                No
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nama Command
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Command
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Deskripsi
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {commands.length === 0 && !isFormOpen ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  Belum ada command template. Klik "Tambah Command" untuk menambahkan.
                </td>
              </tr>
            ) : (
              commands.map((cmd, index) => (
                <tr key={cmd.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{cmd.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {cmd.command}
                    </code>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-600">
                      {cmd.description || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      {onSelectCommand && (
                        <button
                          onClick={() => onSelectCommand(cmd.command)}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Gunakan
                        </button>
                      )}
                      <button
                        onClick={() => handleEdit(cmd)}
                        className="text-yellow-600 hover:text-yellow-800 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(cmd.id)}
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        Hapus
                      </button>
                    </div>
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

export default CommandManager;
