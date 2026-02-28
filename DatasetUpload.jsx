import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { uploadDataset } from '../api';
import { 
  Upload, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Loader2, 
  Database,
  TrendingUp,
  Users,
  Download,
  ArrowRight
} from 'lucide-react';

export default function DatasetUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile);
      setError('');
    } else {
      setError('Please upload a CSV file');
    }
  }, []);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Please upload a CSV file');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const result = await uploadDataset(file);
      setUploadResult(result);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.detail || 'Failed to upload dataset. Please check the file format and try again.');
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const requiredColumns = [
    'student_id',
    'attendance',
    'internal_marks', 
    'assignment_delay_days',
    'fee_delay_days',
    'engagement_score',
    'feedback_text'
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-block p-4 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
          <Database className="w-12 h-12 text-indigo-400" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Institutional <span className="gradient-text">Dataset Analysis</span>
        </h1>
        <p className="text-slate-400 mt-4 max-w-2xl mx-auto text-lg">
          Upload your student dataset for comprehensive AI-powered risk analysis and institutional insights.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-8 border border-white/5"
          >
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-400" />
              Upload Dataset
            </h2>

            {/* Upload Area */}
            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                isDragging
                  ? 'border-indigo-400 bg-indigo-500/10'
                  : 'border-slate-600 hover:border-indigo-500/50 bg-slate-800/30'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploading}
              />
              
              <div className="pointer-events-none">
                <Upload className={`w-12 h-12 mx-auto mb-4 transition-colors ${
                  isDragging ? 'text-indigo-400' : 'text-slate-500'
                }`} />
                <p className="text-white font-medium mb-2">
                  {isDragging ? 'Drop your CSV file here' : 'Drag & drop your CSV file here'}
                </p>
                <p className="text-slate-400 text-sm">or click to browse</p>
                <p className="text-slate-500 text-xs mt-2">Maximum file size: 50MB | Maximum rows: 5,000</p>
              </div>
            </div>

            {/* File Info */}
            {file && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    <div>
                      <p className="text-white font-medium">{file.name}</p>
                      <p className="text-slate-400 text-sm">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setFile(null);
                      setError('');
                      setUploadResult(null);
                    }}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </motion.div>
            )}

            {/* Error Display */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <p className="text-red-400">{error}</p>
                </div>
              </motion.div>
            )}

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="mt-6 w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing Dataset...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Upload & Analyze
                </>
              )}
            </button>
          </motion.div>

          {/* Requirements Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 border border-white/5 mt-6"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-400" />
              Required CSV Columns
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {requiredColumns.map((column, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span className="text-slate-300 font-mono">{column}</span>
                </div>
              ))}
            </div>
            <p className="text-slate-400 text-sm mt-4">
              Optional columns: name, email
            </p>
          </motion.div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-1">
          <AnimatePresence>
            {uploadResult && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                {/* Summary Card */}
                <div className="glass-card p-6 border border-white/5">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-400" />
                    Analysis Summary
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Total Students</span>
                      <span className="text-white font-bold">{uploadResult.summary.total_students}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">High Risk</span>
                      <span className="text-red-400 font-bold">{uploadResult.summary.high_risk_count}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Medium Risk</span>
                      <span className="text-yellow-400 font-bold">{uploadResult.summary.medium_risk_count}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Low Risk</span>
                      <span className="text-green-400 font-bold">{uploadResult.summary.low_risk_count}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">High Risk %</span>
                      <span className="text-white font-bold">{uploadResult.summary.high_risk_percentage}%</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Avg Risk Score</span>
                      <span className="text-white font-bold">{uploadResult.summary.institutional_average_risk}</span>
                    </div>
                    
                    <div className="pt-4 border-t border-slate-700">
                      <p className="text-slate-400 text-sm mb-2">Top Risk Factor:</p>
                      <p className="text-white font-medium">{uploadResult.summary.top_risk_factor}</p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={() => navigate('/analytics')}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <TrendingUp className="w-5 h-5" />
                    View Analytics Dashboard
                  </button>
                  
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Users className="w-5 h-5" />
                    Back to Dashboard
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
