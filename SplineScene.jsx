import Spline from '@splinetool/react-spline';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SplineScene() {
    const [isLoading, setIsLoading] = useState(true);

    return (
        <div className="w-full h-[600px] relative overflow-hidden rounded-[2rem] mb-12 glass-card group">
            <AnimatePresence>
                {isLoading && (
                    <motion.div
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 flex items-center justify-center bg-[#0a0f1c]"
                    >
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                            <p className="text-indigo-300 text-sm font-medium animate-pulse">Loading 3D Universe...</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-t from-[#0a0f1c] via-transparent to-transparent opacity-80" />
            <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-r from-[#0a0f1c]/80 via-transparent to-transparent" />

            <div className="w-full h-full scale-105 group-hover:scale-100 transition-transform duration-[3s] ease-out">
                <Spline
                    scene="https://prod.spline.design/uc5BhQNzmtysjLwe/scene.splinecode"
                    onLoad={() => setIsLoading(false)}
                />
            </div>

            <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: isLoading ? 0 : 1, x: isLoading ? -50 : 0 }}
                transition={{ duration: 1, delay: 0.5 }}
                className="absolute bottom-16 left-12 z-20 max-w-2xl px-8 py-10 rounded-2xl backdrop-blur-md bg-white/5 border border-white/10"
            >
                <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-6">
                    Phase 1: Deployment
                </div>
                <h1 className="text-6xl font-black mb-6 tracking-tight leading-none">
                    <span className="gradient-text">Gravity</span>
                    <br />
                    <span className="text-white">Intelligence</span>
                </h1>
                <p className="text-slate-300 text-xl leading-relaxed opacity-90 max-w-lg">
                    Revolutionizing student success with 3D gravitational risk modeling and predictive behavioral physics.
                </p>

                <div className="mt-8 flex gap-4">
                    <div className="flex flex-col">
                        <span className="text-2xl font-bold text-white">98%</span>
                        <span className="text-xs text-slate-400 uppercase tracking-wider">Accuracy</span>
                    </div>
                    <div className="w-px h-10 bg-white/10 mx-2" />
                    <div className="flex flex-col">
                        <span className="text-2xl font-bold text-white">Real-time</span>
                        <span className="text-xs text-slate-400 uppercase tracking-wider">Analysis</span>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
