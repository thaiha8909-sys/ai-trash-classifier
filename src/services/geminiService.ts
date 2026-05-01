import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export interface WasteAnalysisResult {
  objectName: string;
  category: "Recyclable" | "Organic" | "Hazardous" | "Unknown";
  confidence: number;
  description: string;
  handlingInstructions: string[];
}

export async function analyzeWaste(base64Image: string, mimeType: string): Promise<WasteAnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `Bạn là một nhà nghiên cứu rác thải chuyên nghiệp. 
Nhiệm vụ của bạn là phân loại rác thải từ hình ảnh thành 3 nhóm chính:
1. Rác tái chế (Recyclable)
2. Rác hữu cơ (Organic)
3. Rác thải nguy hại (Hazardous)

Hãy trả về kết quả dưới định dạng JSON chính xác. 
Ngôn ngữ trả về phải hoàn toàn bằng tiếng Việt.`;

  const response = await ai.models.generateContent({
    model: model,
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: "Hãy phân loại mục này và cung cấp hướng dẫn xử lý cụ thể.",
          },
        ],
      },
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          objectName: { type: Type.STRING, description: "Tên của vật thể rác thải" },
          category: { 
            type: Type.STRING, 
            enum: ["Recyclable", "Organic", "Hazardous", "Unknown"],
            description: "Phân loại rác thải" 
          },
          confidence: { type: Type.NUMBER, description: "Độ tin cậy từ 0-1" },
          description: { type: Type.STRING, description: "Mô tả ngắn gọn về vật thể" },
          handlingInstructions: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Danh sách các bước hướng dẫn xử lý"
          },
        },
        required: ["objectName", "category", "confidence", "description", "handlingInstructions"],
      },
    },
  });

  try {
    const rawResult = JSON.parse(response.text || "{}");
    return rawResult as WasteAnalysisResult;
  } catch (error) {
    console.error("Error parsing Gemini response:", error);
    throw new Error("Không thể phân tích kết quả từ AI.");
  }
}
