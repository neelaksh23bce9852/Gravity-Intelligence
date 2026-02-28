import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import RiskGauge from '../components/RiskGauge';
import StudentNodes from '../components/StudentNodes';
import InterventionPanel from '../components/InterventionPanel';
import { getStats, getStudents } from '../api';
import { Users, TrendingUp, AlertCircle, Activity, RefreshCw } from 'lucide-react';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_students: 0,
    risk_distribution: { high: 0, medium: 0, low: 0 }
  });
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setRefreshing(true);
    try {
      const [statsData, studentsData] = await Promise.all([
        getStats().catch(err => {
          console.error('Stats API error:', err);
          return { total_students: 0, risk_distribution: { high: 0, medium: 0, low: 0 } };
        }),
        getStudents().catch(err => {
          console.error('Students API error:', err);
          return [];
        })
      ]);
      setStats(statsData);
      setStudents(studentsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const pieData = {
    labels: ['Low Risk', 'Medium Risk', 'High Risk'],
    datasets: [{
      data: [
        stats.risk_distribution.low || 0,
        stats.risk_distribution.medium || 0,
        stats.risk_distribution.high || 0
      ],
      backgroundColor: ['rgba(34, 197, 94, 0.6)', 'rgba(234, 179, 8, 0.6)', 'rgba(239, 68, 68, 0.6)'],
      borderColor: ['#22c55e', '#eab308', '#ef4444'],
      borderWidth: 2,
      hoverOffset: 10
    }],
  };

  const lineData = {
    labels: students.slice(-10).map(s => s.student_id),
    datasets: [{
      label: 'Student Risk Level',
      data: students.slice(-10).map(s => s.risk_level),
      borderColor: '#818cf8',
      backgroundColor: 'rgba(129, 140, 248, 0.2)',
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#818cf8',
      pointRadius: 4,
    }],
  };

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
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: 'rgba(99, 102, 241, 0.05)' }
      },
      y: {
        min: 0,
        max: 2,
        ticks: {
          color: '#94a3b8',
          stepSize: 1,
          callback: (value) => ['Low', 'Med', 'High'][value]
        },
        grid: { color: 'rgba(99, 102, 241, 0.05)' }
      },
    },
  };

  // Static color mapping for stats cards to avoid dynamic Tailwind class issues
  const statsConfig = [
    { icon: Users, label: 'Total Students', value: stats.total_students, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { icon: Activity, label: 'Low Risk', value: stats.risk_distribution.low, color: 'text-green-400', bg: 'bg-green-500/10' },
    { icon: TrendingUp, label: 'Medium Risk', value: stats.risk_distribution.medium, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { icon: AlertCircle, label: 'High Risk', value: stats.risk_distribution.high, color: 'text-red-400', bg: 'bg-red-500/10' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"
        />
        <p className="text-slate-400 animate-pulse">Initializing Early Warning System...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Risk Intelligence Dashboard</h2>
        <button
          onClick={loadData}
          disabled={refreshing}
          className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsConfig.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-5"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${item.bg}`}>
                <item.icon className={`w-6 h-6 ${item.color}`} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{item.label}</p>
                <p className="text-2xl font-bold text-white">{item.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 min-h-[400px]"
        >
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            Risk Distribution
          </h3>
          <div className="relative h-64">
            <Pie data={pieData} options={chartOptions} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 lg:col-span-2 min-h-[400px]"
        >
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            Risk Trend Analysis
          </h3>
          <div className="relative h-64">
            <Line data={lineData} options={chartOptions} />
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Student Risk Nodes
          </h3>
          <StudentNodes students={students} onSelect={setSelectedStudent} />
          <p className="text-[10px] text-slate-500 mt-4 text-center">
            Nodes represent individual students. Hover to highlight, click to analyze.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6 flex flex-col justify-center items-center"
        >
          <h3 className="text-lg font-semibold mb-4 self-start flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            Risk Focus
          </h3>
          {selectedStudent ? (
            <div className="flex flex-col items-center">
              <RiskGauge
                riskScore={selectedStudent.risk_level === 0 ? 20 : selectedStudent.risk_level === 1 ? 50 : 85}
                category={['Low Risk', 'Medium Risk', 'High Risk'][selectedStudent.risk_level]}
                showLabel
              />
              <div className="mt-4 text-center">
                <p className="text-indigo-300 font-bold">{selectedStudent.student_id}</p>
                <p className="text-xs text-slate-400 mt-1">Status: {['Stable', 'Vulnerable', 'Critical'][selectedStudent.risk_level]}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-slate-500">
              <Activity className="w-12 h-12 opacity-20 mb-2" />
              <p className="text-sm">Select a node or table row to view details</p>
            </div>
          )}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-card p-6 overflow-hidden"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-indigo-400" />
            Vulnerability Records
          </h3>
          <span className="text-xs text-slate-500">Showing last {Math.min(students.length, 10)} records</span>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-400 border-b border-indigo-500/10">
                <th className="pb-4 font-medium">Student ID</th>
                <th className="pb-4 font-medium">Attendance</th>
                <th className="pb-4 font-medium">Academic</th>
                <th className="pb-4 font-medium">Engagement</th>
                <th className="pb-4 font-medium">Risk Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-500/5">
              {students.slice(0, 10).map((student, idx) => (
                <tr
                  key={idx}
                  onClick={() => setSelectedStudent(student)}
                  className={`cursor-pointer transition-colors hover:bg-indigo-500/5 ${selectedStudent?.student_id === student.student_id ? 'bg-indigo-500/10' : ''
                    }`}
                >
                  <td className="py-4 font-mono text-indigo-300">{student.student_id}</td>
                  <td className="py-4">{student.attendance}%</td>
                  <td className="py-4">{student.internal_marks}%</td>
                  <td className="py-4 font-semibold">{student.engagement_score}%</td>
                  <td className="py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter ${student.risk_level === 0 ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                        student.risk_level === 1 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                          'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}>
                      {['Low', 'Medium', 'High'][student.risk_level]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {selectedStudent && (
        <div className="fixed inset-x-0 bottom-6 px-6 pointer-events-none z-50">
          <div className="max-w-7xl mx-auto pointer-events-auto">
            <InterventionPanel
              student={selectedStudent}
              onClose={() => setSelectedStudent(null)}
              isFullWidth
            />
          </div>
        </div>
      )}
    </div>
  );
}
