import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, HelpCircle, Loader2 } from 'lucide-react';
import { ChatMessage, VizState, SimulationType, DimensionMode } from '../types';
import { generateExplanation, generateQuiz } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface AiTutorProps {
  vizState: VizState;
  simType: SimulationType;
  mode: DimensionMode;
}

export const AiTutor: React.FC<AiTutorProps> = ({ vizState, simType, mode }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: '안녕하세요! 저는 카발리에리 원리 도우미입니다. 왼쪽의 시각화 도구를 움직여보세요. 2D 평면도형과 3D 입체도형을 모두 탐구할 수 있습니다!',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset chat when mode changes to encourage new context, optional but helpful
  // useEffect(() => {
  //   setMessages(prev => [...prev, {
  //       id: Date.now().toString(),
  //       role: 'model',
  //       text: `모드가 ${mode}로 변경되었습니다. 이제 ${mode === '2D' ? '넓이' : '부피'}에 대해 이야기해볼까요?`,
  //       timestamp: Date.now()
  //   }]);
  // }, [mode]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() && !isLoading) return;
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Prepare history for API
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));
    history.push({ role: 'user', parts: [{ text: text }] });

    const responseText = await generateExplanation(text, vizState, simType, mode, history);

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  const handleQuickAction = async (action: 'explain' | 'quiz') => {
    if (isLoading) return;
    
    if (action === 'explain') {
        const target = mode === '2D' ? "넓이" : "부피";
        await handleSend(`지금 보고 있는 ${mode} 도형에 대해 설명해주고, 왜 ${target}가 변하지 않는지 알려줘.`);
    } else if (action === 'quiz') {
        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: "관련된 퀴즈를 하나 내주세요!",
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, userMsg]);
        setIsLoading(true);
        const quiz = await generateQuiz(simType, mode);
        const botMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: quiz,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, botMsg]);
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl border border-indigo-100 overflow-hidden">
      {/* Header */}
      <div className="bg-indigo-600 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-300" />
          <h2 className="font-semibold text-lg">AI 수학 튜터 ({mode})</h2>
        </div>
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 scrollbar-hide"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
              }`}
            >
              <ReactMarkdown 
                components={{
                    p: ({node, ...props}) => <p className="mb-1 last:mb-0" {...props} />,
                    strong: ({node, ...props}) => <span className="font-bold text-indigo-700" {...props} />
                }}
              >
                {msg.text}
              </ReactMarkdown>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
              <span className="text-xs text-slate-500">생각하는 중...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="p-2 bg-white border-t border-slate-100 flex gap-2 overflow-x-auto">
        <button
          onClick={() => handleQuickAction('explain')}
          disabled={isLoading}
          className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs rounded-full hover:bg-indigo-100 transition-colors whitespace-nowrap"
        >
          <HelpCircle className="w-3 h-3" />
          원리 설명해줘
        </button>
        <button
          onClick={() => handleQuickAction('quiz')}
          disabled={isLoading}
          className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 text-purple-700 text-xs rounded-full hover:bg-purple-100 transition-colors whitespace-nowrap"
        >
          <Sparkles className="w-3 h-3" />
          퀴즈 풀기
        </button>
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`${mode} 도형에 대해 물어보세요...`}
            className="flex-1 bg-slate-100 text-slate-800 text-sm rounded-full px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-indigo-600 text-white p-2.5 rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};