import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, CheckCircle, Users, BookOpen, Heart, MessageCircle } from 'lucide-react';

export default function InterventionPanel({ student, onClose, isFullWidth = false }) {
  const intervention = student?.intervention_plan;
  const weakAreas = student?.weak_areas || [];
  const factors = student?.contributing_factors || [];

  if (!intervention) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={`glass-card p-6 ${isFullWidth ? '' : ''}`}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            student.risk_category?.includes('High') 
              ? 'bg-red-500/20' 
              : student.risk_category?.includes('Medium')
              ? 'bg-yellow-500/20'
              : 'bg-green-500/20'
          }`}>
            <AlertTriangle className={`w-5 h-5 ${
              student.risk_category?.includes('High')
                ? 'text-red-400'
                : student.risk_category?.includes('Medium')
                ? 'text-yellow-400'
                : 'text-green-400'
            }`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">AI Intervention Plan</h3>
            <p className="text-sm text-slate-400">{intervention.priority_level}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Recommended Actions
          </h4>
          <ul className="space-y-2">
            {intervention.general_actions?.map((action, idx) => (
              <motion.li
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-start gap-2 text-sm"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
                <span className="text-slate-300">{action}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Resources
          </h4>
          <ul className="space-y-2">
            {intervention.recommended_resources?.map((resource, idx) => (
              <motion.li
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-start gap-2 text-sm"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                <span className="text-slate-300">{resource}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      {weakAreas.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
            <Users className="w-4 h-4" />
            Specific Focus Areas
          </h4>
          <div className="flex flex-wrap gap-2">
            {weakAreas.map((area, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm"
              >
                {area}
              </motion.span>
            ))}
          </div>
        </div>
      )}

      {intervention.specific_focus_areas?.length > 0 && (
        <div className="mt-6 p-4 bg-slate-800/30 rounded-lg">
          <h4 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4" />
            Targeted Interventions
          </h4>
          <div className="space-y-3">
            {intervention.specific_focus_areas.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="border-l-2 border-indigo-500/50 pl-3"
              >
                <p className="font-medium text-indigo-300 text-sm">{item.issue}</p>
                <p className="text-slate-400 text-sm">{item.action}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
        <p className="text-sm text-indigo-300">
          <MessageCircle className="w-4 h-4 inline mr-2" />
          {intervention.summary}
        </p>
      </div>
    </motion.div>
  );
}
