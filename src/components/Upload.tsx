import { useState, useRef } from 'react';
import styles from './Upload.module.css';
import { UploadCloud, File, AlertCircle, Loader2 } from 'lucide-react';

export default function Upload({ onUploadSuccess }: { onUploadSuccess: (data: any) => void }) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError(null);
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    
    if (!validTypes.includes(selectedFile.type)) {
      setError('Please upload a PDF or DOCX file.');
      return;
    }
    
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size should be less than 5MB.');
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setIsUploading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload and parse resume');
      }

      onUploadSuccess(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={styles.uploadSection}>
      <h2 className={styles.sectionTitle}>Let's get started</h2>
      <p className={styles.sectionSubtitle}>Upload your resume to generate a personalized interview</p>
      
      <div 
        className={`${styles.dropZone} ${isDragging ? styles.dragging : ''} ${file ? styles.hasFile : ''} glass`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className={styles.fileInput} 
        />

        {!file ? (
          <div className={styles.dropZoneContent}>
            <div className={styles.uploadIconWrapper}>
              <UploadCloud size={40} className={styles.uploadIcon} />
            </div>
            <h3>Drag & drop your resume</h3>
            <p>or click to browse (PDF, DOCX up to 5MB)</p>
          </div>
        ) : (
          <div className={styles.fileInfo}>
            <div className={styles.fileIconWrapper}>
              <File size={32} />
            </div>
            <div className={styles.fileDetails}>
              <h4>{file.name}</h4>
              <p>{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button 
              className={styles.removeBtn} 
              onClick={(e) => { e.stopPropagation(); setFile(null); }}
              disabled={isUploading}
            >
              Change
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className={styles.errorAlert}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {file && (
        <button 
          className={`btn btn-primary ${styles.startBtn}`} 
          onClick={handleUpload}
          disabled={isUploading}
        >
          {isUploading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Analyzing Resume...
            </>
          ) : (
            'Start Interview'
          )}
        </button>
      )}
    </div>
  );
}
