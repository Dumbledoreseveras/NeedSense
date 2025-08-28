import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function processTextQuery(text: string): Promise<{
  intent: string;
  entities: string[];
  category?: string;
  priceRange?: { min: number; max: number };
  features?: string[];
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an e-commerce query analyzer. Analyze the user's text query and extract shopping intent, product entities, category, price range, and desired features. Respond with JSON in this format: {
            "intent": "search|browse|compare|question",
            "entities": ["product1", "product2"],
            "category": "Electronics|Clothing|Home|etc",
            "priceRange": {"min": 0, "max": 1000},
            "features": ["feature1", "feature2"]
          }`
        },
        {
          role: "user",
          content: text,
        },
      ],
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (error) {
    console.error("Failed to process text query:", error);
    return {
      intent: "search",
      entities: [text],
      features: []
    };
  }
}

export async function generateChatResponse(query: string, context: any): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a helpful e-commerce shopping assistant. Provide friendly, informative responses to help users find products. Keep responses concise and engaging."
        },
        {
          role: "user",
          content: `User query: ${query}\nContext: ${JSON.stringify(context)}`
        }
      ],
    });

    return response.choices[0].message.content || "I'm here to help you find the perfect products!";
  } catch (error) {
    console.error("Failed to generate chat response:", error);
    return "I'm here to help you find the perfect products! Can you tell me more about what you're looking for?";
  }
}

export async function analyzeProductImage(base64Image: string): Promise<{
  productType: string;
  features: string[];
  category: string;
  description: string;
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this product image and identify the product type, key features, category, and provide a brief description. Respond with JSON in this format: {
                "productType": "specific product name",
                "features": ["feature1", "feature2"],
                "category": "Electronics|Clothing|Home|etc",
                "description": "brief description"
              }`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 500,
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (error) {
    console.error("Failed to analyze image:", error);
    return {
      productType: "unknown",
      features: [],
      category: "Electronics",
      description: "Product analysis unavailable"
    };
  }
}

export async function transcribeAudio(audioBuffer: Buffer): Promise<{
  text: string;
  language: string;
}> {
  try {
    // Convert buffer to a temporary file-like object for OpenAI
    const audioFile = new File([audioBuffer], "audio.wav", { type: "audio/wav" });
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      language: "auto", // Auto-detect language
    });

    return {
      text: transcription.text,
      language: "auto" // Whisper auto-detects language
    };
  } catch (error) {
    console.error("Failed to transcribe audio:", error);
    return {
      text: "",
      language: "en"
    };
  }
}
