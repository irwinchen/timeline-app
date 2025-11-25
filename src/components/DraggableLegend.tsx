import React, { useState, useEffect, useRef } from 'react';
import type { Category } from '../types';
import { CATEGORY_COLORS } from '../utils/timelineUtils';

interface DraggableLegendProps {
    categories: Category[];
    selectedCategories: Category[];
    onToggleCategory: (category: Category) => void;
}

export const DraggableLegend: React.FC<DraggableLegendProps> = ({
    categories,
    selectedCategories,
    onToggleCategory
}) => {
    const [isOpen, setIsOpen] = useState(true);
    const [position, setPosition] = useState({ x: 20, y: window.innerHeight - 300 }); // Initial position
    const [isDragging, setIsDragging] = useState(false);
    const dragOffset = useRef({ x: 0, y: 0 });
    const legendRef = useRef<HTMLDivElement>(null);

    // Set initial position to bottom-right on mount
    useEffect(() => {
        setPosition({ x: window.innerWidth - 220, y: window.innerHeight - 400 }); 
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (isDragging) {
                setPosition({
                    x: e.clientX - dragOffset.current.x,
                    y: e.clientY - dragOffset.current.y
                });
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging]);

    const handleMouseDown = (e: React.MouseEvent) => {
        // Only start drag if not clicking the toggle button (though button stops propagation now)
        // and if it's the primary mouse button
        if (e.button !== 0) return;
        
        if (legendRef.current) {
            const rect = legendRef.current.getBoundingClientRect();
            dragOffset.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
            setIsDragging(true);
        }
    };

    const toggleOpen = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    return (
        <div
            ref={legendRef}
            className="fixed z-20 bg-[#141414]/95 border border-[#333] rounded-lg shadow-xl backdrop-blur-sm overflow-hidden select-none transition-[height] duration-300 ease-in-out"
            style={{
                left: position.x,
                top: position.y,
                width: '200px',
                cursor: isDragging ? 'grabbing' : 'default'
            }}
        >
            {/* Header / Drag Handle */}
            <div
                className="flex items-center justify-between p-3 bg-[#1a1a1a] border-b border-[#333] cursor-grab active:cursor-grabbing hover:bg-[#222] transition-colors"
                onMouseDown={handleMouseDown}
            >
                <div className="font-semibold text-[#E53E33] text-[11px] uppercase tracking-wider">
                    Categories
                </div>
                <button
                    onClick={toggleOpen}
                    className="text-[#666] hover:text-white cursor-pointer transition-colors p-1 rounded-full border border-[#444] hover:border-[#888] flex items-center justify-center w-6 h-6"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-3 w-3 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* Content */}
            <div 
                className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
            >
                <div className="p-4">
                    <div className="flex flex-col gap-1.5">
                        {categories.map(cat => (
                            <label key={cat} className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-0.5 rounded transition-colors" onClick={(e) => e.stopPropagation()}>
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.includes(cat)}
                                    onChange={() => onToggleCategory(cat)}
                                    className="hidden"
                                />
                                <div
                                    className={`w-4 h-4 border-[0.5px] border-[#666] transition-opacity ${selectedCategories.includes(cat) ? 'opacity-100' : 'opacity-30'}`}
                                    style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                                />
                                <span className={`text-[10px] ${selectedCategories.includes(cat) ? 'text-[#999]' : 'text-[#555]'}`}>
                                    {cat}
                                </span>
                            </label>
                        ))}
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#333] text-[9px] text-[#666] leading-relaxed">
                        Each horizontal line represents a communication technology's timeline. Hover for details.
                    </div>
                </div>
            </div>
        </div>
    );
};
