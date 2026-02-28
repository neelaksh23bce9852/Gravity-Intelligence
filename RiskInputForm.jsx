import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import RiskGauge from '../components/RiskGauge';
import InterventionPanel from '../components/InterventionPanel';
import { predictRisk } from '../api';
import { Shield, Send, Loader2, User, Mail, BookOpen, Clock, DollarSign, Heart, MessageSquare, AlertCircle } from 'lucide-react';

export default function RiskInputForm() {
  const [formData, setFormData] = useState({
    student_id: '',
    name: '',
    email: '',
    attendance: 85,
    internal_marks: 75,
    assignment_delay_days: 0,
    fee_delay_days: 0,
    engagement_score: 70,
    feedback_text: '',
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Data Validation
      if (formData.attendance < 0 || formData.attendance > 100) {
        throw new Error('Attendance must be between 0 and 100');
      }
      if (formData.internal_marks < 0 || formData.internal_marks > 100) {
        throw new Error('Internal marks must be between 0 and 100');
      }
      if (formData.engagement_score < 0 || formData.engagement_score > 100) {
        throw new Error('Engagement score must be between 0 and 100');
      }

      // Data Cleaning before submission
      const payload = {
        ...formData,
        attendance: Number(formData.attendance),
        internal_marks: Number(formData.internal_marks),
        assignment_delay_days: Math.max(0, Math.round(Number(formData.assignment_delay_days))),
        fee_delay_days: Math.max(0, Math.round(Number(formData.fee_delay_days))),
        engagement_score: Number(formData.engagement_score),
        feedback_text: formData.feedback_text || "No feedback provided",
      };

      console.log('Sending prediction request:', payload);
      const response = await predictRisk(payload);
      console.log('Prediction response:', response);
      setResult(response);

      // Scroll to result on desktop
      if (window.innerWidth > 1024) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error('Prediction Error:', err);
      const errorMessage = err.response?.data?.detail || 
                          err.message || 
                          'The AI engine encountered an error while analyzing the data. Please ensure all fields are filled correctly.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-block p-4 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
          <Shield className="w-12 h-12 text-indigo-400" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Early Risk <span className="gradient-text">Detection</span>
        </h1>
        <p className="text-slate-400 mt-4 max-w-2xl mx-auto text-lg">
          Our specialized ML model analyzes behavioral and academic patterns to identify students who may need support.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-7 glass-card p-8 border border-white/5 shadow-2xl"
        >
          <h2 className="text-xl font-bold text-white mb-8 flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-400" />
            Vulnerability Indicators
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Student Identity (Optional)</label>
                <div className="relative group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                  <input
                    type="text"
                    name="student_id"
                    value={formData.student_id}
                    onChange={handleChange}
                    placeholder="e.g. STU-2024"
                    className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 focus:outline-none transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Acdemic Name</label>
                <div className="relative group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Contact Email</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@institution.edu"
                  className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-4">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="text-sm font-medium text-slate-300">Class Attendance</label>
                  <span className="text-xl font-bold text-indigo-400">{formData.attendance}%</span>
                </div>
                <input
                  type="range"
                  name="attendance"
                  min="0"
                  max="100"
                  value={formData.attendance}
                  onChange={handleChange}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <p className="text-[10px] text-slate-500 underline decoration-indigo-500/30">Target: &gt;75% for stability</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="text-sm font-medium text-slate-300">Internal Assessment Score</label>
                  <span className="text-xl font-bold text-indigo-400">{formData.internal_marks}%</span>
                </div>
                <input
                  type="range"
                  name="internal_marks"
                  min="0"
                  max="100"
                  value={formData.internal_marks}
                  onChange={handleChange}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <p className="text-[10px] text-slate-500 underline decoration-indigo-500/30">Target: &gt;60% for passing</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-400/70" />
                  Submission Delay (Days)
                </label>
                <input
                  type="number"
                  name="assignment_delay_days"
                  min="0"
                  placeholder="0"
                  value={formData.assignment_delay_days}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:border-indigo-500/50 focus:outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-400/70" />
                  Stall Payment Delay (Days)
                </label>
                <input
                  type="number"
                  name="fee_delay_days"
                  min="0"
                  placeholder="0"
                  value={formData.fee_delay_days}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:border-indigo-500/50 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-4 py-2">
              <div className="flex justify-between items-end">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-400" />
                  Engagement Metric
                </label>
                <span className="text-xl font-bold text-indigo-400">{formData.engagement_score}%</span>
              </div>
              <input
                type="range"
                name="engagement_score"
                min="0"
                max="100"
                value={formData.engagement_score}
                onChange={handleChange}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-purple-400/70" />
                Qualitative Feedback (Sentiment)
              </label>
              <textarea
                name="feedback_text"
                value={formData.feedback_text}
                onChange={handleChange}
                placeholder="Paste recent student feedback or emotional statements here for AI sentiment analysis..."
                rows={4}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:border-indigo-500/50 focus:outline-none resize-none transition-all"
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-lg shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-3 disabled:opacity-50 transition-all mt-4"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Neural Analysis in Progress...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Process Risk Assessment
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        <div className="lg:col-span-5 space-y-6 sticky top-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card p-8 border border-white/10"
              >
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-white">Analysis Result</h3>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${result.risk_level === 0 ? 'bg-green-500/20 text-green-400' :
                      result.risk_level === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                    }`}>
                    {result.risk_category} Priority
                  </span>
                </div>

                <div className="flex justify-center mb-10">
                  <RiskGauge
                    riskScore={result.final_risk_score}
                    showLabel
                    category={result.risk_category}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="p-5 bg-white/5 rounded-2xl border border-white/5 text-center">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">Academic</p>
                    <p className="text-3xl font-black text-indigo-400">{result.academic_risk_score}</p>
                  </div>
                  <div className="p-5 bg-white/5 rounded-2xl border border-white/5 text-center">
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">Sentiment</p>
                    <p className="text-3xl font-black text-purple-400">{result.sentiment_score}</p>
                  </div>
                </div>

                {result.weak_areas?.length > 0 && (
                  <div className="mb-8 p-4 bg-red-500/5 rounded-2xl border border-red-500/10">
                    <p className="text-xs font-bold text-red-300 uppercase mb-3 flex items-center gap-2">
                      <AlertCircle className="w-3 h-3" />
                      Detected Weaknesses
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {result.weak_areas.map((area, idx) => (
                        <span key={idx} className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs font-semibold">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-5 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                  <div className="flex items-center gap-3 mb-2">
                    <Heart className="w-4 h-4 text-purple-400" />
                    <p className="text-xs font-bold text-slate-300 uppercase tracking-wide">Emotional State</p>
                  </div>
                  <p className="text-lg font-medium text-white mb-1">{result.sentiment_details?.emotion_label || 'Neutral'}</p>
                  <p className="text-xs text-slate-500">Polarity Index: {result.sentiment_details?.polarity || 0}</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card p-12 flex flex-col items-center justify-center min-h-[500px] border-dashed border-slate-700/50"
              >
                <div className="text-center">
                  <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <BookOpen className="w-10 h-10 text-slate-500" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Awaiting Input</h3>
                  <p className="text-slate-500 text-sm max-w-xs mx-auto">
                    Configure student parameters and execute the analysis engine to view ML-driven risk scores.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <div className="mt-12">
            <InterventionPanel
              student={result}
              onClose={() => setResult(null)}
              isFullWidth
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
