import React, { useMemo } from 'react';
import { VizState, SimulationType } from '../types';

interface CoinStackProps {
  vizState: VizState;
  simType: SimulationType;
  showOverlay?: boolean;
}

export const CoinStack: React.FC<CoinStackProps> = ({ vizState, simType, showOverlay = false }) => {
  const { sliceCount, shearFactor, shapeWidth, shapeHeight } = vizState;

  // Calculate dimensions for each slice
  const sliceHeight = shapeHeight / sliceCount;
  
  const slices = useMemo(() => {
    return Array.from({ length: sliceCount }).map((_, index) => {
      // Calculate offset based on shear factor and index (height)
      const normalizedHeight = index / (sliceCount - 1 || 1); // 0 to 1
      const xOffset = normalizedHeight * shearFactor * 100; // max 100px shift

      let currentWidth = shapeWidth;

      if (simType === SimulationType.PYRAMID) {
          // Linearly decrease width from bottom to top
          currentWidth = shapeWidth * (1 - normalizedHeight);
      } else if (simType === SimulationType.HEMISPHERE) {
          // Circular profile: w = W * sqrt(1 - h^2)
          const h = normalizedHeight;
          // Ensure non-negative before sqrt
          currentWidth = shapeWidth * Math.sqrt(Math.max(0, 1 - h * h));
      }

      // Ensure minimal visibility
      currentWidth = Math.max(4, currentWidth);

      return {
        id: index,
        xOffset,
        width: currentWidth,
        color: `hsl(220, 80%, ${50 + (index / sliceCount) * 20}%)` // Gradient blue
      };
    });
  }, [sliceCount, shearFactor, shapeWidth, shapeHeight, simType]);

  return (
    <div className="relative flex flex-col-reverse items-center justify-center w-full h-[300px] bg-slate-100 rounded-xl border border-slate-200 overflow-hidden shadow-inner p-4">
        {/* Background Grid Lines for Reference */}
        <div className="absolute inset-0 pointer-events-none opacity-10" 
             style={{ 
               backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', 
               backgroundSize: '20px 20px' 
             }} 
        />
        
        {/* The Stack */}
        <div className="relative z-10 flex flex-col-reverse items-center" style={{ height: shapeHeight, width: '100%' }}>
          {slices.map((slice) => (
            <div
              key={slice.id}
              className="absolute border border-white/20 shadow-sm transition-all duration-300 ease-out flex items-center justify-center text-[8px] text-white/50 select-none"
              style={{
                width: `${slice.width}px`,
                height: `${sliceHeight}px`,
                bottom: `${slice.id * sliceHeight}px`,
                backgroundColor: slice.color,
                transform: `translateX(${slice.xOffset}px)`,
                borderRadius: '4px', 
              }}
            >
              {sliceCount <= 10 && <span>{slice.id + 1}</span>}
            </div>
          ))}
        </div>

        {/* Height Indicator */}
        {showOverlay && (
             <div className="absolute left-4 top-1/2 -translate-y-1/2 h-[200px] border-l-2 border-dashed border-slate-400 flex flex-col justify-between items-start pl-2 pointer-events-none">
                 <span className="text-xs text-slate-500 font-mono">h = {shapeHeight}px</span>
             </div>
        )}
        
        {/* Area Text Overlay */}
        <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur px-2 py-1 rounded text-xs font-mono text-slate-600 border border-slate-200 shadow-sm pointer-events-none">
            Base Width: {shapeWidth}px
        </div>
    </div>
  );
};