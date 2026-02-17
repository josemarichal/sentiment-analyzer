import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

interface SentimentRequest {
  text: string;
}

interface SentimentResult {
  sentiment: "positive" | "negative" | "neutral";
  confidence: number;
  scores: {
    positive: number;
    negative: number;
    neutral: number;
  };
  emotions: {
    joy: number;
    sadness: number;
    anger: number;
    fear: number;
    surprise: number;
    disgust: number;
    trust: number;
    anticipation: number;
  };
  explanation: string;
  keywords: string[];
}

const SYSTEM_PROMPT = `You are an expert sentiment analysis AI. Your task is to analyze text and provide detailed sentiment analysis.

You MUST respond with a valid JSON object in exactly this format (no additional text, no markdown code blocks):
{
  "sentiment": "positive" | "negative" | "neutral",
  "confidence": <number between 0 and 1>,
  "scores": {
    "positive": <number between 0 and 1>,
    "negative": <number between 0 and 1>,
    "neutral": <number between 0 and 1>
  },
  "emotions": {
    "joy": <number between 0 and 1>,
    "sadness": <number between 0 and 1>,
    "anger": <number between 0 and 1>,
    "fear": <number between 0 and 1>,
    "surprise": <number between 0 and 1>,
    "disgust": <number between 0 and 1>,
    "trust": <number between 0 and 1>,
    "anticipation": <number between 0 and 1>
  },
  "explanation": "<brief explanation of the sentiment analysis>",
  "keywords": ["<list of key sentiment-bearing words>"]
}

Important rules:
1. The scores must sum to 1.0
2. The sentiment should match the highest score
3. Provide at least 3-5 keywords that influenced the sentiment
4. Be accurate and nuanced in your analysis
5. Return ONLY the JSON object, no other text`;

export async function POST(request: NextRequest) {
  try {
    const body: SentimentRequest = await request.json();
    const { text } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { success: false, error: "Text is required" },
        { status: 400 }
      );
    }

    if (text.trim().length < 3) {
      return NextResponse.json(
        { success: false, error: "Text must be at least 3 characters" },
        { status: 400 }
      );
    }

    if (text.length > 10000) {
      return NextResponse.json(
        { success: false, error: "Text must be less than 10000 characters" },
        { status: 400 }
      );
    }

    // Initialize AI
    const zai = await ZAI.create();

    // Get sentiment analysis from AI
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: `Analyze the sentiment of the following text:\n\n"${text}"`,
        },
      ],
      thinking: { type: "disabled" },
    });

    const responseContent = completion.choices?.[0]?.message?.content;

    if (!responseContent) {
      throw new Error("No response from AI");
    }

    // Parse the JSON response
    let result: SentimentResult;
    try {
      // Clean up the response - remove any markdown code blocks if present
      let cleanedResponse = responseContent.trim();
      if (cleanedResponse.startsWith("```json")) {
        cleanedResponse = cleanedResponse.slice(7);
      } else if (cleanedResponse.startsWith("```")) {
        cleanedResponse = cleanedResponse.slice(3);
      }
      if (cleanedResponse.endsWith("```")) {
        cleanedResponse = cleanedResponse.slice(0, -3);
      }
      cleanedResponse = cleanedResponse.trim();

      result = JSON.parse(cleanedResponse);
    } catch {
      console.error("Failed to parse AI response:", responseContent);
      throw new Error("Failed to parse sentiment analysis result");
    }

    // Validate the result
    if (
      !result.sentiment ||
      !result.scores ||
      !result.emotions ||
      typeof result.confidence !== "number"
    ) {
      throw new Error("Invalid sentiment analysis result structure");
    }

    // Ensure scores sum to 1
    const totalScore = result.scores.positive + result.scores.negative + result.scores.neutral;
    if (Math.abs(totalScore - 1) > 0.01) {
      const factor = 1 / totalScore;
      result.scores.positive *= factor;
      result.scores.negative *= factor;
      result.scores.neutral *= factor;
    }

    // Ensure emotions are valid numbers
    for (const emotion of Object.keys(result.emotions)) {
      const value = result.emotions[emotion as keyof typeof result.emotions];
      if (typeof value !== "number" || isNaN(value)) {
        result.emotions[emotion as keyof typeof result.emotions] = 0;
      }
      // Clamp to 0-1 range
      result.emotions[emotion as keyof typeof result.emotions] = Math.max(
        0,
        Math.min(1, result.emotions[emotion as keyof typeof result.emotions])
      );
    }

    // Ensure confidence is valid
    result.confidence = Math.max(0, Math.min(1, result.confidence));

    // Ensure keywords is an array
    if (!Array.isArray(result.keywords)) {
      result.keywords = [];
    }

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("Sentiment analysis error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to analyze sentiment",
      },
      { status: 500 }
    );
  }
}
