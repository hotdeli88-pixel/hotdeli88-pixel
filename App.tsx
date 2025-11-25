import React, { useState } from 'react';
import { VizState, SimulationType, DimensionMode } from './types';
import { CoinStack } from './components/CoinStack';
import { AiTutor } from './components/AiTutor';
import { Layers, RotateCw, Info, Menu, Box, Triangle, Circle, Square, Minus } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<DimensionMode>('3D');
  
  const [vizState, setVizState] = useState<VizState>({
    sliceCount: 20,
    shearFactor: 0,
    shapeWidth: 140,
    shapeHeight: 200,
    viewRotation: { x: 15, y: 30 } // Default angle
  });

  // Default shape when switching modes
  const [simType, setSimType] = useState<SimulationType>(SimulationType.PRISM);

  const handleModeChange = (newMode: DimensionMode) => {
    setMode(newMode);
    // Reset shape to default for that mode
    if (newMode === '2D') {
      setSimType(SimulationType.RECTANGLE);
    } else {
      setSimType(SimulationType.PRISM);
    }
    resetViz();
  };

  const resetViz = () => {
    setVizState({
      sliceCount: 20,
      shearFactor: 0,
      shapeWidth: 140,
      shapeHeight: 200,
      viewRotation: { x: 15, y: 30 }
    });
  };

  const handleRotate = (x: number, y: number) => {
    setVizState(prev => ({
      ...prev,
      viewRotation: { x, y }
    }));
  };

  const getDescription = () => {
    if (mode === '2D') {
        switch (simType) {
            case SimulationType.RECTANGLE:
                return "직사각형입니다. 옆으로 기울이면 평행사변형이 되지만, 밑변과 높이가 같으므로 넓이는 같습니다.";
            case SimulationType.TRIANGLE:
                return "삼각형입니다. 꼭짓점을 옆으로 밀어도 밑변과 높이가 변하지 않으므로 넓이는 유지됩니다.";
            case SimulationType.SEMI_CIRCLE:
                return "반원입니다. 카발리에리 원리를 이용해 원의 넓이를 구하는 과정을 상상해보세요.";
            default: return "";
        }
    } else {
        switch (simType) {
            case SimulationType.PRISM:
                return "사각기둥(Prism)입니다. 3D 뷰를 회전시켜보세요! 높이와 단면적이 같다면 기울여도 부피는 같습니다.";
            case SimulationType.PYRAMID:
                return "사각뿔(Pyramid)입니다. 바닥에서 정상까지 폭이 일정하게 줄어듭니다. 드래그하여 입체적으로 확인해보세요.";
            case SimulationType.HEMISPHERE:
                return "반구(Hemisphere)입니다. 구의 부피를 구할 때 카발리에리 원리가 어떻게 사용되는지 단면을 통해 확인하세요.";
            default: return "";
        }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row overflow-hidden">
      
      {/* Left Panel: Visualization & Controls */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        
        {/* Header */}
        <header className="bg-white border-b border-slate-200 p-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Cavalieri Explorer</h1>
            <p className="text-slate-500 text-sm mt-1">카발리에리 불가분량법 시각화 도구</p>
          </div>
          
          {/* Mode Toggle Switch */}
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
             <button
                onClick={() => handleModeChange('2D')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${mode === '2D' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
                2D 넓이
             </button>
             <button
                onClick={() => handleModeChange('3D')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${mode === '3D' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
                3D 부피
             </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-6 md:p-8 flex flex-col gap-8 max-w-4xl mx-auto w-full">
          
          {/* Shape Selector - Dynamic based on Mode */}
          <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 flex gap-2 overflow-x-auto">
             {mode === '2D' ? (
                <>
                  <button 
                    onClick={() => setSimType(SimulationType.RECTANGLE)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${simType === SimulationType.RECTANGLE ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-500' : 'hover:bg-slate-50 text-slate-600'}`}
                  >
                    <Square className="w-4 h-4" />
                    사각형 (Rectangle)
                  </button>
                  <button 
                    onClick={() => setSimType(SimulationType.TRIANGLE)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${simType === SimulationType.TRIANGLE ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-500' : 'hover:bg-slate-50 text-slate-600'}`}
                  >
                    <Triangle className="w-4 h-4" />
                    삼각형 (Triangle)
                  </button>
                  <button 
                    onClick={() => setSimType(SimulationType.SEMI_CIRCLE)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${simType === SimulationType.SEMI_CIRCLE ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-500' : 'hover:bg-slate-50 text-slate-600'}`}
                  >
                    <Circle className="w-4 h-4 overflow-hidden" style={{ clipPath: 'inset(50% 0 0 0)' }} />
                    반원 (Semi-circle)
                  </button>
                </>
             ) : (
                <>
                  <button 
                    onClick={() => setSimType(SimulationType.PRISM)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${simType === SimulationType.PRISM ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-500' : 'hover:bg-slate-50 text-slate-600'}`}
                  >
                    <Box className="w-4 h-4" />
                    사각기둥 (Prism)
                  </button>
                  <button 
                    onClick={() => setSimType(SimulationType.PYRAMID)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${simType === SimulationType.PYRAMID ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-500' : 'hover:bg-slate-50 text-slate-600'}`}
                  >
                    <Triangle className="w-4 h-4" />
                    사각뿔 (Pyramid)
                  </button>
                  <button 
                    onClick={() => setSimType(SimulationType.HEMISPHERE)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${simType === SimulationType.HEMISPHERE ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-500' : 'hover:bg-slate-50 text-slate-600'}`}
                  >
                    <Circle className="w-4 h-4" />
                    반구 (Hemisphere)
                  </button>
                </>
             )}
          </div>

          {/* Main Visualization Card */}
          <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100 flex flex-col md:flex-row gap-8 items-center justify-center relative">
            <div className="w-full flex-1">
              <h3 className="text-center font-semibold text-slate-700 mb-4 flex items-center justify-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-400"></span>
                Original
              </h3>
              <CoinStack 
                vizState={{ ...vizState, shearFactor: 0 }} 
                simType={simType} 
                mode={mode} 
                onRotate={handleRotate} 
              />
            </div>
            
            <div className="md:w-px md:h-64 h-px w-64 bg-slate-200 shrink-0"></div>

            <div className="w-full flex-1">
               <h3 className="text-center font-semibold text-indigo-600 mb-4 flex items-center justify-center gap-2">
                <span className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse"></span>
                Transformed
              </h3>
              <CoinStack 
                vizState={vizState} 
                simType={simType} 
                mode={mode} 
                showOverlay 
                onRotate={handleRotate}
              />
            </div>
            
            {/* Equality Sign */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full p-2 shadow-xl border border-slate-100 z-10 hidden md:block">
              <span className="text-2xl font-bold text-slate-600">=</span>
            </div>
          </div>

          {/* Controls */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Menu className="w-5 h-5 text-indigo-500" />
                Controls ({mode})
              </h2>
              <button 
                onClick={resetViz}
                className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors"
              >
                <RotateCw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Shear Control */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">기울기 (Shear)</label>
                  <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600">
                    {vizState.shearFactor.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="-1"
                  max="1"
                  step="0.01"
                  value={vizState.shearFactor}
                  onChange={(e) => setVizState(prev => ({ ...prev, shearFactor: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-500"
                />
                <p className="text-xs text-slate-500">
                  {mode === '2D' 
                    ? '도형의 선들을 옆으로 밀어보세요. 밑변의 길이가 변하지 않는다면 넓이는 같습니다.'
                    : '도형을 옆으로 밀어보세요. 뷰를 드래그하여 회전시키면 입체적인 형태를 더 잘 볼 수 있습니다.'}
                </p>
              </div>

              {/* Slice Count Control */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">
                      {mode === '2D' ? '선의 개수 (Lines)' : '단면 개수 (Slices)'}
                  </label>
                  <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600">
                    {vizState.sliceCount}
                  </span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="1"
                  value={vizState.sliceCount}
                  onChange={(e) => setVizState(prev => ({ ...prev, sliceCount: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-500"
                />
                <p className="text-xs text-slate-500">
                  {mode === '2D' 
                    ? '더 많은 선으로 채울수록 원래 도형의 넓이와 가까워집니다.' 
                    : '더 많은 단면으로 쪼갤수록 부드러운 입체도형에 가까워집니다.'}
                </p>
              </div>
            </div>
          </div>
          
          {/* Explanation Text */}
           <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
            <h3 className="font-semibold text-indigo-900 mb-2 flex items-center gap-2">
                <Layers className="w-4 h-4"/>
                원리 이해하기
            </h3>
            <p className="text-sm text-indigo-800 leading-relaxed">
              {getDescription()} <br/><br/>
              <strong>카발리에리의 원리 ({mode === '2D' ? '넓이' : '부피'}):</strong> 
              {mode === '2D' 
                ? ' 두 평면도형이 평행한 두 직선 사이에 있고, 이 두 직선과 평행한 임의의 선분으로 잘랐을 때 그 선분의 길이가 항상 같다면, 두 평면도형의 넓이는 같습니다.'
                : ' 두 입체도형이 평행한 두 평면 사이에 있고, 이 두 평면과 평행한 임의의 평면으로 잘랐을 때 그 단면의 넓이가 항상 같다면, 두 입체도형의 부피는 같습니다.'}
            </p>
          </div>

        </div>
      </div>

      {/* Right Panel: AI Chat */}
      <div className="w-full md:w-[400px] bg-white border-l border-slate-200 h-[50vh] md:h-screen sticky bottom-0 md:static z-30 shadow-2xl md:shadow-none">
        <div className="h-full p-4">
            <AiTutor vizState={vizState} simType={simType} mode={mode} />
        </div>
      </div>
      
    </div>
  );
};

export default App;