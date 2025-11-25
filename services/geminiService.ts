import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { VizState, SimulationType } from "../types";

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
        case SimulationType.PRISM: return "원기둥/사각기둥 (Prism)";
        case SimulationType.PYRAMID: return "원뿔/사각뿔 (Pyramid)";
        case SimulationType.HEMISPHERE: return "반구 (Hemisphere)";
        default: return "도형";
    }
};

export const generateExplanation = async (
  prompt: string,
  vizState: VizState,
  simType: SimulationType,
  history: { role: string; parts: { text: string }[] }[]
): Promise<string> => {
  const ai = getAiClient();
  
  // Contextualize the prompt with the current visual state
  const context = `
    현재 시각화 상태:
    - 선택된 도형: ${getShapeName(simType)}
    - 슬라이스 개수(Layer Count): ${vizState.sliceCount}
    - 기울기(Shear Factor): ${vizState.shearFactor.toFixed(2)} (0은 직각, 값이 클수록 기울어짐)
    - 너비: ${vizState.shapeWidth}
    - 높이: ${vizState.shapeHeight}
    
    사용자 질문: ${prompt}
    
    당신은 카발리에리 불가분량법(Cavalieri's Principle)을 가르치는 친절하고 똑똑한 수학 튜터입니다.
    한국어로 답변해 주세요.
    수학적 개념을 직관적으로 설명하고, 현재 선택된 '${getShapeName(simType)}' 형태의 동전 쌓기 모델을 예시로 들어 설명하세요.
    특히 이 도형이 기울어지거나(Shear), 단면으로 쪼개졌을 때 부피가 어떻게 유지되는지 설명에 포함하세요.
    수식보다는 개념적 이해에 집중하세요.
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

export const generateQuiz = async (simType: SimulationType): Promise<string> => {
  const ai = getAiClient();
  const shapeName = getShapeName(simType);
  try {
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `카발리에리 원리와 관련된 간단하고 흥미로운 객관식 퀴즈 하나를 한국어로 만들어주세요. 
      현재 사용자는 '${shapeName}' 도형을 탐구하고 있습니다. 이 도형과 관련된 문제면 더 좋습니다.
      정답과 해설은 숨겨두고(나중에 알려주겠다고 하거나, 스포일러 방지), 사용자가 생각할 수 있게 문제만 먼저 명확하게 제시해주세요.`,
    });
    return response.text || "퀴즈 생성 실패";
  } catch (error) {
    console.error("Quiz Gen Error", error);
    return "퀴즈를 불러올 수 없습니다.";
  }
};