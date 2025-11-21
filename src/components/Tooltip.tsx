import React from 'react';
import type { ProcessedTechnology } from '../types';
import { CATEGORY_COLORS, DECLINING_TECHNOLOGIES, formatYear } from '../utils/timelineUtils';

interface TooltipProps {
    tech: ProcessedTechnology | null;
    position: { x: number; y: number } | null;
}

export const Tooltip: React.FC<TooltipProps> = ({ tech, position }) => {
    if (!tech || !position) return null;

    const categoryColor = CATEGORY_COLORS[tech.Category];
    
    const getTooltipDescription = (tech: ProcessedTechnology) => {
        // In a real app, we might have a separate mapping or field for this
        // For now, using the description from the data
        return tech.Description;
    };

    const getDateRange = (tech: ProcessedTechnology) => {
        const startYear = formatYear(tech.Year_Numeric);
        const declineInfo = DECLINING_TECHNOLOGIES[tech.Watershed];

        if (declineInfo && declineInfo.endYear) {
            if (declineInfo.endYear === 2025) {
                return `${startYear} – Present`;
            }
            return `${startYear} – ${formatYear(declineInfo.endYear)}`;
        }
        return `${startYear} – Present`;
    };

    // Calculate position to keep tooltip on screen
    const tooltipWidth = 280;
    const tooltipHeight = 150;
    let left = position.x + 15;
    let top = position.y - 15;

    if (left + tooltipWidth > window.innerWidth) {
        left = position.x - tooltipWidth - 15;
    }
    if (top + tooltipHeight > window.innerHeight) {
        top = window.innerHeight - tooltipHeight - 10;
    }

    return (
        <div 
            className="fixed z-50 bg-[#141414]/98 border border-primary p-3 pointer-events-none shadow-lg transition-opacity duration-150 max-w-[280px]"
            style={{ 
                left: left, 
                top: top,
                opacity: 1,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
            }}
        >
            <div className="flex justify-between items-start mb-1">
                <div className="font-semibold text-primary text-[13px] flex-1">{tech.Watershed}</div>
                <div 
                    className="text-[10px] font-semibold ml-3 whitespace-nowrap"
                    style={{ color: categoryColor }}
                >
                    {tech.Category}
                </div>
            </div>
            <div className="text-[#999] text-[10px] mb-2">{getDateRange(tech)}</div>
            <div className="text-[#e0e0e0] text-[11px] leading-relaxed">
                {getTooltipDescription(tech)}
            </div>
            {tech.image_url && (
                <div className="mt-2">
                    <img 
                        src={tech.image_url.startsWith('/') ? import.meta.env.BASE_URL + tech.image_url.slice(1) : tech.image_url} 
                        alt={tech.Watershed} 
                        className="w-full h-auto rounded border border-[#333]" 
                    />
                </div>
            )}
            <div className="mt-2 text-[9px] text-[#666] italic">Click for more details</div>
        </div>
    );
};
