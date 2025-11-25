import React from 'react';

interface IntroOverlayProps {
    onClose: () => void;
}

export const IntroOverlay: React.FC<IntroOverlayProps> = ({ onClose }) => {
    const [isExiting, setIsExiting] = React.useState(false);

    const handleStart = () => {
        setIsExiting(true);
        setTimeout(onClose, 700); // Match transition duration
    };

    return (
        <div 
            className={`fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity duration-700 ease-in-out ${isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
            <div className="bg-[#0a0a0a] border border-[#333] w-full max-w-lg rounded-lg shadow-2xl p-8 relative text-center">
                <h2 className="text-2xl font-bold text-[#E53E33] mb-4">A Timeline of Human Communication</h2>
                
                <p className="text-[#e0e0e0] mb-8 leading-relaxed">
                    Explore the evolution of how we connect, from the first spoken words to the digital age. 
                    This interactive timeline visualizes the speed, reach, and impact of communication technologies throughout history.
                </p>

                <div className="grid grid-cols-2 gap-4 mb-8 text-left bg-[#141414] p-4 rounded border border-[#333]">
                    <div>
                        <h3 className="text-white font-semibold mb-1 text-sm">Navigate</h3>
                        <p className="text-[#888] text-xs">
                            • <strong>Scroll</strong> to zoom in/out<br/>
                            • <strong>Drag</strong> to pan the timeline
                        </p>
                    </div>
                    <div>
                        <h3 className="text-white font-semibold mb-1 text-sm">Interact</h3>
                        <p className="text-[#888] text-xs">
                            • <strong>Hover</strong> lines for quick stats<br/>
                            • <strong>Click</strong> labels for full details
                        </p>
                    </div>
                </div>

                <button 
                    onClick={handleStart}
                    className="bg-[#E53E33] hover:bg-[#ff4d40] cursor-pointer text-white font-semibold py-2 px-6 rounded transition-all duration-200 transform hover:scale-105 active:scale-95 hover:shadow-lg hover:shadow-red-500/20"
                >
                    Start Exploring
                </button>
            </div>
        </div>
    );
};
