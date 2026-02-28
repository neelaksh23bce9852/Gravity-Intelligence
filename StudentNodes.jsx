import { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function StudentNodes({ students, onSelect }) {
  const nodes = useMemo(() => {
    // Show up to 24 students in a grid
    return students.slice(0, 24).map((student, idx) => ({
      id: student.student_id,
      risk: student.risk_level,
      x: (idx % 6) * 60 + 40, // Slightly more compact grid
      y: Math.floor(idx / 6) * 60 + 40,
      delay: idx * 0.05,
    }));
  }, [students]);

  const getNodeStyle = (risk) => {
    if (risk === 2) {
      return {
        color: '#ef4444',
        bgColor: 'rgba(239, 68, 68, 0.2)',
        glow: 'rgba(239, 68, 68, 0.5)',
      };
    }
    if (risk === 1) {
      return {
        color: '#eab308',
        bgColor: 'rgba(234, 179, 8, 0.2)',
        glow: 'rgba(234, 179, 8, 0.5)',
      };
    }
    return {
      color: '#22c55e',
      bgColor: 'rgba(34, 197, 94, 0.2)',
      glow: 'rgba(34, 197, 94, 0.5)',
    };
  };

  const getGravityEffect = (risk) => {
    if (risk === 2) {
      return { y: [0, 10, 0], transition: { repeat: Infinity, duration: 2, ease: "easeInOut" } };
    }
    if (risk === 1) {
      return { y: [0, -4, 0], transition: { repeat: Infinity, duration: 4, ease: "easeInOut" } };
    }
    return { y: [0, -8, 0], transition: { repeat: Infinity, duration: 3, ease: "easeInOut" } };
  };

  if (students.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 bg-slate-900/20 rounded-xl border border-dashed border-slate-700">
        No student data available
      </div>
    );
  }

  return (
    <div className="relative h-64 overflow-hidden bg-slate-900/30 rounded-xl border border-indigo-500/10">
      <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.1 }}>
        <defs>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <circle cx="15" cy="15" r="0.5" fill="rgba(99, 102, 241, 0.5)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      <div className="relative w-full h-full p-4 overflow-y-auto scrollbar-thin">
        <div className="relative w-full h-full">
          {nodes.map((node) => {
            const style = getNodeStyle(node.risk);
            
            return (
              <motion.button
                key={node.id}
                initial={{ 
                  opacity: 0, 
                  scale: 0,
                  y: node.risk === 2 ? -50 : node.risk === 0 ? 50 : 0
                }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  y: 0,
                  ...getGravityEffect(node.risk)
                }}
                transition={{ 
                  delay: node.delay,
                  duration: 0.6,
                }}
                onClick={() => {
                  const target = students.find(s => s.student_id === node.id);
                  if (target) onSelect(target);
                }}
                className="absolute w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:z-10"
                style={{
                  left: node.x,
                  top: node.y,
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: style.bgColor,
                  border: `2px solid ${style.color}`,
                  boxShadow: `0 0 10px ${style.glow}`,
                }}
                whileHover={{ 
                  scale: 1.2,
                  boxShadow: `0 0 20px ${style.color}`,
                }}
                whileTap={{ scale: 0.9 }}
              >
                <span className="text-[10px] font-bold" style={{ color: style.color }}>
                  {node.risk === 0 ? 'L' : node.risk === 1 ? 'M' : 'H'}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-2 right-2 flex gap-3 text-[10px] bg-slate-900/80 px-2 py-1 rounded-full backdrop-blur-sm border border-slate-700">
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          <span className="text-slate-400 font-medium">L</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
          <span className="text-slate-400 font-medium">M</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          <span className="text-slate-400 font-medium">H</span>
        </div>
      </div>
    </div>
  );
}
