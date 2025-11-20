import React, { useEffect, useState } from 'react';
import { TimelineChart } from './components/TimelineChart';
import { Tooltip } from './components/Tooltip';
import { Overlay } from './components/Overlay';
import { loadData } from './utils/dataLoader';
import type { ProcessedTechnology, Category, ExternalEvent } from './types';
import { CATEGORIES, CATEGORY_COLORS } from './utils/timelineUtils';

function App() {
  const [data, setData] = useState<ProcessedTechnology[]>([]);
  const [filteredData, setFilteredData] = useState<ProcessedTechnology[]>([]);
  const [events, setEvents] = useState<ExternalEvent[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(CATEGORIES as Category[]);
  const [hoveredTech, setHoveredTech] = useState<ProcessedTechnology | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{x: number, y: number} | null>(null);
  const [selectedTech, setSelectedTech] = useState<ProcessedTechnology | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData().then(({ technologies, events }) => {
      setData(technologies);
      setFilteredData(technologies);
      setEvents(events);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    setFilteredData(data.filter(d => selectedCategories.includes(d.Category)));
  }, [selectedCategories, data]);

  const handleCategoryToggle = (category: Category) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleTooltip = (event: React.MouseEvent | MouseEvent, tech: ProcessedTechnology | null) => {
    if (tech) {
      setHoveredTech(tech);
      setTooltipPos({ x: event.clientX, y: event.clientY });
    } else {
      setHoveredTech(null);
      setTooltipPos(null);
    }
  };

  // Add click handler to the chart container to capture clicks on nodes
  // Note: The actual click handling on nodes is done in D3, but we can also pass a handler
  // For now, let's modify TimelineChart to accept an onClick prop, or just use the fact that we can't easily pass React functions into D3 events without some wrapping.
  // Actually, in TimelineChart.tsx we didn't add an onClick handler yet. Let's do that.
  // Wait, I can't edit TimelineChart.tsx in this file. I will assume I'll update it or use a workaround.
  // Workaround: The D3 component can handle the click and call a prop.
  
  // Let's assume TimelineChart will be updated to accept onTechClick
  const handleTechClick = (tech: ProcessedTechnology) => {
    setSelectedTech(tech);
  };

  if (loading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-background text-primary">Loading Timeline...</div>;
  }

  return (
    <div className="h-screen w-screen bg-background overflow-hidden relative">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 p-6 z-10 pointer-events-none bg-gradient-to-b from-background via-background/85 to-transparent">
        <h1 className="text-2xl font-semibold text-primary mb-1">The History of Human Communication</h1>
        <div className="text-xs font-light text-[#888]">Timeline of communication technologies from 50,000 BCE to present</div>
      </div>

      {/* Instructions */}
      <div className="fixed top-5 right-5 text-[10px] text-[#555] max-w-[250px] leading-relaxed bg-[#141414]/95 border border-[#333] p-3 z-10 pointer-events-none">
        Scroll to zoom • Drag to pan in any direction • Hover over areas for details • Click for more info
      </div>

      {/* Legend / Controls */}
      <div className="fixed bottom-16 left-5 bg-[#141414]/95 border border-[#333] p-4 z-10 max-w-[200px]">
        <div className="font-semibold mb-2 text-primary text-[11px]">Categories (Filter)</div>
        <div className="flex flex-col gap-1.5">
          {CATEGORIES.map(cat => (
            <label key={cat} className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-0.5 rounded transition-colors">
              <input 
                type="checkbox" 
                checked={selectedCategories.includes(cat as Category)}
                onChange={() => handleCategoryToggle(cat as Category)}
                className="hidden"
              />
              <div 
                className={`w-4 h-4 border-[0.5px] border-[#666] transition-opacity ${selectedCategories.includes(cat as Category) ? 'opacity-100' : 'opacity-30'}`}
                style={{ backgroundColor: CATEGORY_COLORS[cat] }}
              />
              <span className={`text-[10px] ${selectedCategories.includes(cat as Category) ? 'text-[#999]' : 'text-[#555]'}`}>
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Main Chart */}
      <div className="w-full h-full">
        <TimelineChart 
            data={filteredData} 
            events={events}
            onTooltip={handleTooltip} 
            onTechClick={handleTechClick}
        />
      </div>

      {/* Tooltip */}
      <Tooltip tech={hoveredTech} position={tooltipPos} />

      {/* Overlay */}
      {selectedTech && (
        <Overlay tech={selectedTech} onClose={() => setSelectedTech(null)} />
      )}
    </div>
  );
}

export default App;
