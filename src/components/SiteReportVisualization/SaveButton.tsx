import React from 'react';

interface SaveButtonProps {
  saving: boolean;
  onSave: () => void;
}

const SaveButton: React.FC<SaveButtonProps> = ({ saving, onSave }) => {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 flex justify-center print:hidden">
      <button
        onClick={onSave}
        disabled={saving}
        className={`px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-lg font-semibold shadow-lg hover:shadow-xl transition-all`}
      >
        {saving ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Menyimpan Laporan...
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6h5a2 2 0 012 2v7a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h5v5.586l-1.293-1.293zM9 4a1 1 0 012 0v2H9V4z" />
            </svg>
            Simpan Laporan
          </>
        )}
      </button>
    </div>
  );
};

export default SaveButton;
