import { motion } from 'framer-motion';

export default function RiskGauge({ riskScore, showLabel = false, category }) {
  const normalizedScore = Math.min(100, Math.max(0, riskScore));
  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  const getColor = () => {
    if (normalizedScore >= 66) return { stroke: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)' };
    if (normalizedScore >= 33) return { stroke: '#eab308', glow: 'rgba(234, 179, 8, 0.4)' };
    return { stroke: '#22c55e', glow: 'rgba(34, 197, 94, 0.4)' };
  };

  const getAnimation = () => {
    if (normalizedScore >= 66) return { y: [0, 10, 0], transition: { repeat: Infinity, duration: 2 } };
    if (normalizedScore >= 33) return { y: 0 };
    return { y: [0, -5, 0], transition: { repeat: Infinity, duration: 3 } };
  };

  const color = getColor();

  return (
    <motion.div 
      className="risk-gauge flex flex-col items-center justify-center"
      animate={getAnimation()}
    >
      <svg width="200" height="200" className="transform -rotate-90">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="rgba(99, 102, 241, 0.1)"
          strokeWidth="20"
        />
        
        <motion.circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke={color.stroke}
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          filter="url(#glow)"
        />
        
        <circle
          cx="100"
          cy="100"
          r="60"
          fill="rgba(10, 10, 26, 0.8)"
        />
      </svg>

      <motion.div
        className="absolute flex flex-col items-center justify-center"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
      >
        <span className="text-4xl font-bold" style={{ color: color.stroke }}>
          {Math.round(normalizedScore)}
        </span>
        <span className="text-xs text-slate-400">Risk Score</span>
      </motion.div>

      {showLabel && category && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-2"
        >
          <span 
            className="px-3 py-1 rounded-full text-sm font-medium"
            style={{ 
              backgroundColor: `${color.stroke}20`, 
              color: color.stroke 
            }}
          >
            {category}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}
