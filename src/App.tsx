import React, { useEffect, useState } from 'react';
import { TimelineChart } from './components/TimelineChart';
import { Tooltip } from './components/Tooltip';
import { Overlay } from './components/Overlay';
import { IntroOverlay } from './components/IntroOverlay';
import { DraggableLegend } from './components/DraggableLegend';
import { loadData } from './utils/dataLoader';
import type { ProcessedTechnology, Category, ExternalEvent } from './types';
import { CATEGORIES } from './utils/timelineUtils';

function App() {
  const [data, setData] = useState<ProcessedTechnology[]>([]);
  // Filtered data is derived from data and selectedCategories, so we use useMemo instead of state
  // to avoid the "setState in useEffect" warning and unnecessary re-renders.
  const [events, setEvents] = useState<ExternalEvent[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(CATEGORIES as Category[]);
  const [hoveredTech, setHoveredTech] = useState<ProcessedTechnology | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{x: number, y: number} | null>(null);
  const [selectedTech, setSelectedTech] = useState<ProcessedTechnology | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData().then(({ technologies, events }) => {
      setData(technologies);
      setEvents(events);
      setLoading(false);
    });
  }, []);

  const filteredData = React.useMemo(() => {
    return data.filter(d => selectedCategories.includes(d.Category));
  }, [data, selectedCategories]);

  const handleCategoryToggle = React.useCallback((category: Category) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  }, []);

  const handleTooltip = React.useCallback((event: React.MouseEvent | MouseEvent, tech: ProcessedTechnology | null) => {
    if (tech) {
      setHoveredTech(tech);
      setTooltipPos({ x: event.clientX, y: event.clientY });
    } else {
      setHoveredTech(null);
      setTooltipPos(null);
    }
  }, []);

  const handleTechClick = React.useCallback((tech: ProcessedTechnology) => {
    setSelectedTech(tech);
  }, []);

  if (loading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-background text-primary">Loading Timeline...</div>;
  }

  return (
    <div className="h-screen w-screen bg-background overflow-hidden relative">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 p-6 z-10 pointer-events-none bg-gradient-to-b from-background via-background/85 to-transparent">
        <h1 className="text-2xl font-semibold text-[#E53E33] mb-1">The History of Human Communication</h1>
        <div className="text-xs font-light text-[#888]">Timeline of communication technologies from 50,000 BCE to present</div>
      </div>

      {/* Intro Overlay */}
      {showIntro && (
        <IntroOverlay onClose={() => setShowIntro(false)} />
      )}

      {/* Draggable Legend */}
      <DraggableLegend 
        categories={CATEGORIES as Category[]}
        selectedCategories={selectedCategories}
        onToggleCategory={handleCategoryToggle}
      />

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
