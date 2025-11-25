import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { VizState, SimulationType, DimensionMode } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables");
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey });
};

const getShapeName = (type: SimulationType) => {
    switch(type) {
        case SimulationType.RECTANGLE: return "직사각형/평행사변형 (Rectangle)";
        case SimulationType.TRIANGLE: return "삼각형 (Triangle)";
        case SimulationType.SEMI_CIRCLE: return "반원 (Semi-circle)";
        case SimulationType.PRISM: return "사각기둥 (Prism)";
        case SimulationType.PYRAMID: return "사각뿔 (Pyramid)";
        case SimulationType.HEMISPHERE: return "반구 (Hemisphere)";
        default: return "도형";
    }
};

export const generateExplanation = async (
  prompt: string,
  vizState: VizState,
  simType: SimulationType,
  mode: DimensionMode,
  history: { role: string; parts: { text: string }[] }[]
): Promise<string> => {
  const ai = getAiClient();
  
  // Contextualize the prompt with the current visual state
  const context = `
    현재 학습 모드: ${mode === '2D' ? '2차원 평면도형 (넓이 탐구)' : '3차원 입체도형 (부피 탐구)'}
    현재 시각화 상태:
    - 선택된 도형: ${getShapeName(simType)}
    - 슬라이스 개수(Layer Count): ${vizState.sliceCount}
    - 기울기(Shear Factor): ${vizState.shearFactor.toFixed(2)} (0은 수직, 값이 클수록 기울어짐)
    - 3D 회전 상태: ${mode === '3D' ? '사용자가 3D 뷰를 회전하며 입체적으로 관찰 중' : '2D 단면 뷰'}
    
    사용자 질문: ${prompt}
    
    당신은 카발리에리 불가분량법(Cavalieri's Principle)을 가르치는 친절하고 똑똑한 수학 튜터입니다.
    한국어로 답변해 주세요.
    현재 ${mode} 모드이므로, ${mode === '2D' ? "'넓이(Area)'" : "'부피(Volume)'"}가 보존되는 원리를 중심으로 설명하세요.
    수식보다는 직관적인 개념(동전 쌓기, 책 쌓기 등)을 예시로 들어 설명하세요.
    Markdown 형식을 사용하여 가독성을 높이세요.
  `;

  try {
    const model = 'gemini-2.5-flash';
    const chat = ai.chats.create({
      model,
      history: history.map(h => ({
        role: h.role,
        parts: h.parts
      })),
      config: {
        systemInstruction: "당신은 카발리에리 불가분량법(Cavalieri's Principle) 전문가입니다. 항상 친절하고 명확하게 한국어로 설명하세요.",
        temperature: 0.7,
      }
    });

    const result: GenerateContentResponse = await chat.sendMessage({ message: context });
    return result.text || "죄송합니다. 설명을 생성하는 데 문제가 발생했습니다.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI 서비스 연결에 실패했습니다. API 키를 확인하거나 잠시 후 다시 시도해 주세요.";
  }
};

export const generateQuiz = async (simType: SimulationType, mode: DimensionMode): Promise<string> => {
  const ai = getAiClient();
  const shapeName = getShapeName(simType);
  const concept = mode === '2D' ? "넓이(Area)" : "부피(Volume)";
  
  try {
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `카발리에리 원리와 관련된 간단하고 흥미로운 객관식 퀴즈 하나를 한국어로 만들어주세요. 
      현재 사용자는 '${shapeName}' 도형을 탐구하며 '${concept}'에 대해 학습 중입니다. 
      이 맥락에 맞는 문제를 만들어주세요.
      정답과 해설은 숨겨두고(나중에 알려주겠다고 하거나, 스포일러 방지), 사용자가 생각할 수 있게 문제만 먼저 명확하게 제시해주세요.`,
    });
    return response.text || "퀴즈 생성 실패";
  } catch (error) {
    console.error("Quiz Gen Error", error);
    return "퀴즈를 불러올 수 없습니다.";
  }
};