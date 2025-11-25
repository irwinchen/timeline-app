import React from 'react';
import type { ProcessedTechnology } from '../types';
import { CATEGORY_COLORS, formatYear } from '../utils/timelineUtils';

interface OverlayProps {
    tech: ProcessedTechnology | null;
    onClose: () => void;
}

export const Overlay: React.FC<OverlayProps> = ({ tech, onClose }) => {
    if (!tech) return null;

    const categoryColor = CATEGORY_COLORS[tech.Category];

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
            <div 
                className="bg-[#0a0a0a] border border-[#333] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl p-8 relative"
                onClick={e => e.stopPropagation()}
            >
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 text-[#666] hover:text-white cursor-pointer transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="mb-6">
                    <span 
                        className="inline-block px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider mb-2"
                        style={{ backgroundColor: `${categoryColor}20`, color: categoryColor }}
                    >
                        {tech.Category}
                    </span>
                    <h2 className="text-3xl font-bold text-primary mb-2">{tech.Watershed}</h2>
                    <div className="text-[#888] font-mono text-sm">
                        {formatYear(tech.Year_Numeric)} — Speed: {tech.Speed_MPH > 1000000 ? 'Instant' : `${tech.Speed_MPH} MPH`}
                    </div>
                </div>

                <div className="prose prose-invert prose-sm max-w-none">
                    <p className="text-lg leading-relaxed text-[#e0e0e0] mb-6">
                        {tech.details || tech.Description}
                    </p>
                    
                    {tech.image_url && (
                        <div className="my-6">
                            <img 
                                src={tech.image_url.startsWith('/') ? import.meta.env.BASE_URL + tech.image_url.slice(1) : tech.image_url} 
                                alt={tech.Watershed} 
                                className="w-full rounded-lg border border-[#333]" 
                            />
                            <p className="text-center text-[#666] text-xs mt-2">Visual representation of {tech.Watershed}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-6 mt-8 pt-8 border-t border-[#333]">
                        <div>
                            <h3 className="text-white font-semibold mb-2">Impact</h3>
                            <p className="text-[#999]">
                                {tech.Impact || `Reached ${tech.Access_Pop_Percent}% of the population at its peak. This technology fundamentally shifted how humans communicate.`}
                            </p>
                        </div>
                        <div>
                            <h3 className="text-white font-semibold mb-2">Evolution</h3>
                            <p className="text-[#999]">
                                {tech.Evolution || `Originated around ${formatYear(tech.Year_Numeric)} and continues to influence modern systems.`}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
