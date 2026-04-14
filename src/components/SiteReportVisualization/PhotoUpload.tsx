import React from 'react';

type PhotoUploadProps = {
  photos: string[];
  onUpload: (files: FileList) => void;
  onRemove: (idx: number) => void;
};

/**
 * Component for uploading and previewing photos.
 * Uses Tailwind CSS for styling.
 */
const PhotoUpload: React.FC<PhotoUploadProps> = ({ photos, onUpload, onRemove }) => {
  return (
    <div className="mb-6">
      <h4 className="text-xl font-bold mb-4 text-gray-800">📸 Dokumentasi / Foto</h4>
      <div className="flex items-center gap-4 mb-4">
        <label className="cursor-pointer inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 mr-2"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5zm2 3a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2zm-8 4a1 1 0 100 2 1 1 0 000-2zm8 0a1 1 0 100 2 1 1 0 000-2z" />
          </svg>
          Upload Foto
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={e => {
              if (e.target.files) onUpload(e.target.files);
            }}
          />
        </label>
      </div>

      {photos && photos.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {photos.map((url, idx) => (
            <div key={idx} className="relative group">
              <img
                src={url}
                alt={`Foto ${idx + 1}`}
                className="object-cover w-full h-48 rounded-lg border border-gray-200"
              />
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label={`Hapus foto ${idx + 1}`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M6 8a1 1 0 011 1v6a1 1 0 11-2 0V9a1 1 0 011-1zm4 0a1 1 0 011 1v6a1 1 0 11-2 0V9a1 1 0 011-1zm4 0a1 1 0 011 1v6a1 1 0 11-2 0V9a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                  <path
                    fillRule="evenodd"
                    d="M4 5a1 1 0 011-1h10a1 1 0 011 1v1H4V5zm2 2h8v9a2 2 0 01-2 2H8a2 2 0 01-2-2V7z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 italic">Tidak ada foto yang diunggah.</p>
      )}
    </div>
  );
};

export default PhotoUpload;
