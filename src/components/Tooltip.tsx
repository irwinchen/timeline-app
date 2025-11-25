import React from 'react';
import type { ProcessedTechnology } from '../types';
import { CATEGORY_COLORS, DECLINING_TECHNOLOGIES, formatYear } from '../utils/timelineUtils';

interface TooltipProps {
    tech: ProcessedTechnology | null;
    position: { x: number; y: number } | null;
}

export const Tooltip: React.FC<TooltipProps> = ({ tech, position }) => {
    const tooltipRef = React.useRef<HTMLDivElement>(null);
    const [adjustedPos, setAdjustedPos] = React.useState<{left: number, top: number} | null>(null);

    React.useLayoutEffect(() => {
        if (!tech || !position || !tooltipRef.current) return;

        const rect = tooltipRef.current.getBoundingClientRect();
        const padding = 15; // Padding from mouse
        const margin = 10; // Margin from screen edge

        let left = position.x + padding;
        let top = position.y - padding;

        // Check horizontal overflow
        if (left + rect.width > window.innerWidth - margin) {
            // Try flipping to left
            left = position.x - rect.width - padding;
            
            // If that also overflows (too far left), just pin to right edge
            if (left < margin) {
                left = window.innerWidth - rect.width - margin;
            }
        }
        // Ensure not off-screen left
        if (left < margin) left = margin;

        // Check vertical overflow
        if (top + rect.height > window.innerHeight - margin) {
            // Shift up
            top = window.innerHeight - rect.height - margin;
        }
        // Ensure not off-screen top
        if (top < margin) top = margin;

        setAdjustedPos({ left, top });
    }, [tech, position]);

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

    // Initial render off-screen to measure, or use adjusted position
    const style: React.CSSProperties = adjustedPos ? {
        left: adjustedPos.left,
        top: adjustedPos.top,
        opacity: 1,
        visibility: 'visible',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
    } : {
        left: 0,
        top: 0,
        opacity: 0,
        visibility: 'hidden',
        pointerEvents: 'none'
    };

    return (
        <div 
            ref={tooltipRef}
            className="fixed z-50 bg-[#141414]/98 border border-primary p-3 pointer-events-none shadow-lg transition-opacity duration-150 max-w-[280px]"
            style={style}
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
