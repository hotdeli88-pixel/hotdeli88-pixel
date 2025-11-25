import React, { useMemo, useRef, useState, useEffect } from 'react';
import { VizState, SimulationType, DimensionMode } from '../types';
import { Move3d } from 'lucide-react';

interface CoinStackProps {
  vizState: VizState;
  simType: SimulationType;
  mode: DimensionMode;
  showOverlay?: boolean;
  onRotate?: (x: number, y: number) => void;
}

export const CoinStack: React.FC<CoinStackProps> = ({ 
  vizState, 
  simType, 
  mode, 
  showOverlay = false,
  onRotate
}) => {
  const { sliceCount, shearFactor, shapeWidth, shapeHeight, viewRotation } = vizState;
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const lastMousePos = useRef<{ x: number, y: number } | null>(null);

  // Constants for rendering
  const is3D = mode === '3D';
  const sliceHeight = shapeHeight / sliceCount;

  // Interaction handlers for rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!is3D || !onRotate) return;
    setIsDragging(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !lastMousePos.current || !onRotate) return;
    
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    
    // Update rotation
    // Rotate Y (horizontal drag) -> spins around vertical axis
    // Rotate X (vertical drag) -> tilts up/down
    const newY = viewRotation.y + deltaX * 0.5;
    const newX = Math.max(-15, Math.min(90, viewRotation.x - deltaY * 0.5)); // Clamp tilt

    onRotate(newX, newY);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    lastMousePos.current = null;
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  // Generate Slice Data
  const slices = useMemo(() => {
    return Array.from({ length: sliceCount }).map((_, index) => {
      // 0 at bottom, 1 at top
      const normalizedHeight = index / (sliceCount - 1 || 1); 
      
      // Calculate Shear (Offset in X)
      const xOffset = normalizedHeight * shearFactor * (is3D ? 100 : 100); 

      // Calculate Width (Size of slice)
      let currentSize = shapeWidth;

      if (simType === SimulationType.PYRAMID || simType === SimulationType.TRIANGLE) {
          // Linear decrease
          currentSize = shapeWidth * (1 - normalizedHeight);
      } else if (simType === SimulationType.HEMISPHERE || simType === SimulationType.SEMI_CIRCLE) {
          // Circular/Spherical profile
          const h = normalizedHeight; // 0 to 1
          // For a hemisphere, width at h is sqrt(1 - h^2)
          // Note: In 2D viz, this matches a semi-circle profile.
          currentSize = shapeWidth * Math.sqrt(Math.max(0, 1 - h * h));
      }
      
      // Minimum size for visibility
      currentSize = Math.max(is3D ? 1 : 2, currentSize);

      // Colors
      const hue = is3D ? 220 : 210;
      const saturation = is3D ? 80 : 90;
      const lightness = 50 + (index / sliceCount) * 20;
      
      return {
        id: index,
        xOffset,
        size: currentSize,
        color: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
        borderColor: `hsl(${hue}, ${saturation}%, ${lightness - 10}%)`
      };
    });
  }, [sliceCount, shearFactor, shapeWidth, shapeHeight, simType, mode, is3D]);

  // Determine Shape Geometry for 3D
  // Prism/Pyramid -> Square plates
  // Hemisphere -> Circular plates
  // (We could mix this up, but let's keep it simple for now)
  const isRound = simType === SimulationType.HEMISPHERE;
  // Let's make Prisms/Pyramids square for contrast, unless user wants cylinders.
  // Actually, standard Cavalieri coin stack is Cylinders.
  // Let's use Rounds for everything in 3D for the classic "Coin" look?
  // User asked for "Shapes". Let's stick to:
  // Prism/Pyramid = Square
  // Hemisphere = Round
  const borderRadius = isRound || is3D && simType === SimulationType.HEMISPHERE ? '50%' : '2px';
  // Wait, Prism (Cylinder) usually implies Round. Prism (Box) implies Square.
  // Let's check the Types. PRISM = Cylinder/Box.
  // Let's make Prism/Pyramid SQUARES and Hemisphere CIRCLES to differentiate.
  
  return (
    <div 
      ref={containerRef}
      className={`relative flex items-center justify-center w-full h-[350px] bg-slate-100 rounded-xl border border-slate-200 overflow-hidden shadow-inner select-none ${is3D ? 'cursor-grab active:cursor-grabbing' : ''}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
        {/* Background Grid */}
        <div className="absolute inset-0 pointer-events-none opacity-10" 
             style={{ 
               backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', 
               backgroundSize: '20px 20px',
               // If 3D, we can rotate the background too? Maybe too complex. Keep it flat.
             }} 
        />

        {/* 3D Rotation Hint */}
        {is3D && (
          <div className="absolute top-4 right-4 bg-black/5 text-slate-500 p-1.5 rounded-lg pointer-events-none flex items-center gap-1 text-xs">
            <Move3d className="w-4 h-4" />
            <span>Drag to rotate</span>
          </div>
        )}
        
        {/* Render Logic Switch */}
        {is3D ? (
          // === 3D RENDERING ===
          <div 
            style={{
              perspective: '1000px',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              className="relative transition-transform duration-75 ease-out"
              style={{
                width: shapeWidth,
                height: shapeHeight,
                transformStyle: 'preserve-3d',
                transform: `rotateX(${viewRotation.x}deg) rotateY(${viewRotation.y}deg)`,
              }}
            >
              {/* Ground Plane for reference */}
              <div 
                className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-slate-300/30 rounded-full"
                style={{ 
                  transform: 'rotateX(90deg) translateZ(-10px)',
                  background: 'radial-gradient(circle, rgba(0,0,0,0.05) 0%, transparent 70%)'
                 }}
              />

              {/* The Slices */}
              {slices.map((slice) => (
                <div
                  key={slice.id}
                  className="absolute left-1/2 top-full" // Position at bottom center as origin
                  style={{
                    width: `${slice.size}px`,
                    height: `${slice.size}px`, // It's a plate, so width=height
                    backgroundColor: slice.color,
                    border: `1px solid ${slice.borderColor}`,
                    borderRadius: simType === SimulationType.HEMISPHERE ? '50%' : '4px', // Round for Hemisphere, Square for others
                    // Transform Order:
                    // 1. Center the element (-50%, -50%)
                    // 2. Rotate to lay flat (rotateX 90)
                    // 3. Move up the stack (translateZ negative because we rotated X? No, let's use Y)
                    // Let's construct matrix manually or use simpler chain.
                    // Origin is bottom center.
                    transform: `
                      translate(-50%, -50%) 
                      translateY(${-slice.id * sliceHeight}px) 
                      translateX(${slice.xOffset}px)
                      rotateX(90deg)
                    `,
                    // Add a slight shadow for depth
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  {/* Optional: Add thickness using a pseudo-element or nested div if needed, 
                      but flat planes often suffice for this demo. 
                      For better visibility, we can add a small dot in center.
                  */}
                </div>
              ))}
            </div>
          </div>
        ) : (
          // === 2D RENDERING (Legacy) ===
          <div className="relative z-10 flex flex-col-reverse items-center" style={{ height: shapeHeight, width: '100%' }}>
            {slices.map((slice) => (
              <div
                key={slice.id}
                className="absolute transition-all duration-300 ease-out flex items-center justify-center border-b border-white/10"
                style={{
                  width: `${slice.size}px`,
                  height: `${sliceHeight}px`,
                  bottom: `${slice.id * sliceHeight}px`,
                  backgroundColor: slice.color,
                  transform: `translateX(${slice.xOffset}px)`,
                  borderRadius: '1px', 
                }}
              />
            ))}
          </div>
        )}

        {/* Height Indicator (only useful in specific views, maybe hide in 3D for cleanliness or make 3D text) */}
        {showOverlay && !is3D && (
             <div className="absolute left-4 top-1/2 -translate-y-1/2 h-[200px] border-l-2 border-dashed border-slate-400 flex flex-col justify-between items-start pl-2 pointer-events-none">
                 <span className="text-xs text-slate-500 font-mono">h</span>
             </div>
        )}
        
        {/* Label */}
        <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur px-2 py-1 rounded text-xs font-mono text-slate-600 border border-slate-200 shadow-sm pointer-events-none select-none">
            {is3D ? '3D View' : 'Side View'}
        </div>
    </div>
  );
};