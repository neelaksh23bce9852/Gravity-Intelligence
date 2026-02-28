import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pie, Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler
} from 'chart.js';
import { 
  getInstitutionalAnalytics, 
  getHighRiskStudents, 
  downloadAnalyzedDataset 
} from '../api';
import { 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  Download, 
  RefreshCw,
  Database,
  Target,
  Activity
} from 'lucide-react';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler
);

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [highRiskStudents, setHighRiskStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setRefreshing(true);
    try {
      const [analyticsData, highRiskData] = await Promise.all([
        getInstitutionalAnalytics().catch(err => {
          console.error('Analytics API error:', err);
          return null;
        }),
        getHighRiskStudents(20).catch(err => {
          console.error('High risk students API error:', err);
          return [];
        })
      ]);
      
      setAnalytics(analyticsData);
      setHighRiskStudents(highRiskData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await downloadAnalyzedDataset();
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'gravityshield_analyzed_dataset.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const pieData = analytics ? {
    labels: ['Low Risk', 'Medium Risk', 'High Risk'],
    datasets: [{
      data: [
        analytics.risk_distribution.low,
        analytics.risk_distribution.medium,
        analytics.risk_distribution.high
      ],
      backgroundColor: ['rgba(34, 197, 94, 0.6)', 'rgba(234, 179, 8, 0.6)', 'rgba(239, 68, 68, 0.6)'],
      borderColor: ['#22c55e', '#eab308', '#ef4444'],
      borderWidth: 2,
      hoverOffset: 10
    }],
  } : null;

  const barData = analytics ? {
    labels: ['Low Risk', 'Medium Risk', 'High Risk'],
    datasets: [{
      label: 'Number of Students',
      data: [
        analytics.risk_distribution.low,
        analytics.risk_distribution.medium,
        analytics.risk_distribution.high
      ],
      backgroundColor: ['rgba(34, 197, 94, 0.6)', 'rgba(234, 179, 8, 0.6)', 'rgba(239, 68, 68, 0.6)'],
      borderColor: ['#22c55e', '#eab308', '#ef4444'],
      borderWidth: 2,
    }],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          padding: 20,
          font: { size: 12 }
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-block p-4 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
          <TrendingUp className="w-12 h-12 text-indigo-400" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Institutional <span className="gradient-text">Analytics</span>
        </h1>
        <p className="text-slate-400 mt-4 max-w-2xl mx-auto text-lg">
          Comprehensive insights into student risk patterns and institutional performance metrics.
        </p>
      </motion.div>

      {/* Action Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap gap-4 mb-8 justify-center"
      >
        <button
          onClick={loadAnalytics}
          disabled={refreshing}
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
        
        <button
          onClick={handleDownload}
          className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Download Dataset
        </button>
      </motion.div>

      {analytics ? (
        <div className="space-y-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 border border-white/5"
            >
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-5 h-5 text-indigo-400" />
                <span className="text-slate-400 text-sm">Total Students</span>
              </div>
              <p className="text-3xl font-bold text-white">{analytics.total_students}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6 border border-white/5"
            >
              <div className="flex items-center gap-3 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span className="text-slate-400 text-sm">High Risk</span>
              </div>
              <p className="text-3xl font-bold text-red-400">{analytics.high_risk_count}</p>
              <p className="text-slate-400 text-sm">{analytics.high_risk_percentage}%</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6 border border-white/5"
            >
              <div className="flex items-center gap-3 mb-2">
                <Target className="w-5 h-5 text-yellow-400" />
                <span className="text-slate-400 text-sm">Avg Risk Score</span>
              </div>
              <p className="text-3xl font-bold text-white">{analytics.institutional_average_risk}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6 border border-white/5"
            >
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-5 h-5 text-purple-400" />
                <span className="text-slate-400 text-sm">Top Risk Factor</span>
              </div>
              <p className="text-lg font-bold text-white truncate">{analytics.top_risk_factor}</p>
            </motion.div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6 border border-white/5"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Risk Distribution</h3>
              <div className="h-64">
                {pieData && <Pie data={pieData} options={chartOptions} />}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6 border border-white/5"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Risk Categories</h3>
              <div className="h-64">
                {barData && <Bar data={barData} options={chartOptions} />}
              </div>
            </motion.div>
          </div>

          {/* High Risk Students Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 border border-white/5"
          >
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              High Risk Students (Top 20)
            </h3>
            
            {highRiskStudents.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="pb-3 text-slate-400 font-medium">Student ID</th>
                      <th className="pb-3 text-slate-400 font-medium">Name</th>
                      <th className="pb-3 text-slate-400 font-medium">Risk Score</th>
                      <th className="pb-3 text-slate-400 font-medium">Attendance</th>
                      <th className="pb-3 text-slate-400 font-medium">Marks</th>
                      <th className="pb-3 text-slate-400 font-medium">Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {highRiskStudents.map((student, index) => (
                      <motion.tr
                        key={student.student_id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b border-slate-800 last:border-b-0"
                      >
                        <td className="py-3 text-white font-mono text-sm">{student.student_id}</td>
                        <td className="py-3 text-white">{student.name || 'N/A'}</td>
                        <td className="py-3">
                          <span className="text-red-400 font-bold">{student.final_risk_score}</span>
                        </td>
                        <td className="py-3 text-slate-300">{student.attendance}%</td>
                        <td className="py-3 text-slate-300">{student.internal_marks}%</td>
                        <td className="py-3">
                          <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium">
                            {student.intervention_priority}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No high-risk students found</p>
              </div>
            )}
          </motion.div>
        </div>
      ) : (
        <div className="text-center py-12">
          <Database className="w-16 h-16 mx-auto mb-4 text-slate-500" />
          <p className="text-slate-400 text-lg">No analytics data available</p>
          <p className="text-slate-500 text-sm mt-2">Upload a dataset to see institutional insights</p>
        </div>
      )}
    </div>
  );
}
