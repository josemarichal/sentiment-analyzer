// Frontend API types and functions for sentiment analysis

export interface SentimentResult {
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

export interface AnalyzeResponse {
  success: boolean;
  result?: SentimentResult;
  error?: string;
}

export interface ExtractTextResponse {
  success: boolean;
  text?: string;
  error?: string;
}

/**
 * Analyze sentiment of the given text
 */
export async function analyzeSentiment(text: string): Promise<SentimentResult> {
  const response = await fetch("/api/sentiment/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  const data: AnalyzeResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to analyze sentiment");
  }

  return data.result!;
}

/**
 * Extract text from uploaded file
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/sentiment/extract", {
    method: "POST",
    body: formData,
  });

  const data: ExtractTextResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || "Failed to extract text from file");
  }

  return data.text!;
}
