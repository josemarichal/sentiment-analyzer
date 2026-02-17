"use client";

import { useState, useCallback, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  RadialBarChart,
  RadialBar,
} from "recharts";
import {
  SentimentResult,
  analyzeSentiment,
  extractTextFromFile,
} from "@/lib/sentiment-api";
import {
  Upload,
  Send,
  FileText,
  Smile,
  Frown,
  Meh,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  History,
  BarChart3,
  PieChartIcon,
  FileUp,
  X,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Sentiment colors
const SENTIMENT_COLORS = {
  positive: "#22c55e",
  negative: "#ef4444",
  neutral: "#6b7280",
  joy: "#fbbf24",
  sadness: "#3b82f6",
  anger: "#ef4444",
  fear: "#8b5cf6",
  surprise: "#f97316",
  disgust: "#84cc16",
  trust: "#06b6d4",
  anticipation: "#ec4899",
};

// Emotion icons mapping
const emotionIcons: Record<string, React.ReactNode> = {
  positive: <Smile className="w-5 h-5" />,
  negative: <Frown className="w-5 h-5" />,
  neutral: <Meh className="w-5 h-5" />,
  joy: <Sparkles className="w-5 h-5" />,
  sadness: <Frown className="w-5 h-5" />,
  anger: <AlertTriangle className="w-5 h-5" />,
  fear: <TrendingDown className="w-5 h-5" />,
  surprise: <Sparkles className="w-5 h-5" />,
  disgust: <Minus className="w-5 h-5" />,
  trust: <TrendingUp className="w-5 h-5" />,
  anticipation: <TrendingUp className="w-5 h-5" />,
};

interface AnalysisHistory {
  id: string;
  text: string;
  result: SentimentResult;
  timestamp: Date;
}

export default function SentimentAnalysisApp() {
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SentimentResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AnalysisHistory[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("input");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = useCallback(async () => {
    if (!inputText.trim()) {
      setError("Please enter some text to analyze");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const sentimentResult = await analyzeSentiment(inputText);
      setResult(sentimentResult);
      
      // Add to history
      const historyItem: AnalysisHistory = {
        id: Date.now().toString(),
        text: inputText.substring(0, 100) + (inputText.length > 100 ? "..." : ""),
        result: sentimentResult,
        timestamp: new Date(),
      };
      setHistory((prev) => [historyItem, ...prev].slice(0, 10));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze sentiment");
    } finally {
      setIsLoading(false);
    }
  }, [inputText]);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setIsLoading(true);
    setError(null);

    try {
      const extractedText = await extractTextFromFile(file);
      setInputText(extractedText);
      setActiveTab("input");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract text from file");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearInput = useCallback(() => {
    setInputText("");
    setResult(null);
    setError(null);
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const loadFromHistory = useCallback((item: AnalysisHistory) => {
    setInputText(item.text);
    setResult(item.result);
    setActiveTab("input");
  }, []);

  // Prepare chart data
  const pieChartData = result
    ? [
        { name: "Positive", value: result.scores.positive, color: SENTIMENT_COLORS.positive },
        { name: "Negative", value: result.scores.negative, color: SENTIMENT_COLORS.negative },
        { name: "Neutral", value: result.scores.neutral, color: SENTIMENT_COLORS.neutral },
      ]
    : [];

  const emotionBarData = result
    ? Object.entries(result.emotions).map(([emotion, score]) => ({
        emotion: emotion.charAt(0).toUpperCase() + emotion.slice(1),
        score: Math.round(score * 100),
        color: SENTIMENT_COLORS[emotion as keyof typeof SENTIMENT_COLORS] || "#6b7280",
      }))
    : [];

  const radialBarData = result
    ? [
        {
          name: "Confidence",
          value: result.confidence * 100,
          fill: result.confidence > 0.7 ? "#22c55e" : result.confidence > 0.4 ? "#fbbf24" : "#ef4444",
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Sentiment Analyzer
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  AI-Powered Emotional Tone Detection
                </p>
              </div>
            </div>
            <Badge variant="outline" className="hidden sm:flex">
              <Sparkles className="w-3 h-3 mr-1" />
              Powered by AI
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 pb-24">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="space-y-4">
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-violet-500" />
                  Input Text
                </CardTitle>
                <CardDescription>
                  Enter text or upload a document to analyze its emotional tone
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="input" className="flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Text Input
                    </TabsTrigger>
                    <TabsTrigger value="upload" className="flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      Upload File
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="input" className="space-y-4">
                    <div className="relative">
                      <Textarea
                        placeholder="Enter or paste your text here to analyze its sentiment..."
                        className="min-h-[200px] resize-none"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                      />
                      {inputText && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute top-2 right-2 h-6 w-6 p-0"
                          onClick={clearInput}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {inputText.split(/\s+/).filter(Boolean).length} words
                      </span>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={clearInput}
                          disabled={!inputText}
                        >
                          Clear
                        </Button>
                        <Button
                          onClick={handleAnalyze}
                          disabled={isLoading || !inputText.trim()}
                          className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4 mr-2" />
                              Analyze Sentiment
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="upload" className="space-y-4">
                    <div
                      className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-violet-500 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt,.pdf,.doc,.docx"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <FileUp className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                      <p className="text-slate-600 dark:text-slate-300 font-medium">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-sm text-slate-400 mt-1">
                        Supports TXT, PDF, DOC, DOCX
                      </p>
                    </div>

                    {uploadedFile && (
                      <div className="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-violet-500" />
                          <span className="text-sm font-medium">{uploadedFile.name}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setUploadedFile(null);
                            if (fileInputRef.current) {
                              fileInputRef.current.value = "";
                            }
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                {error && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertTriangle className="w-4 h-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* History Section */}
            {history.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <History className="w-4 h-4 text-violet-500" />
                    Recent Analyses
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[200px]">
                    <div className="p-4 pt-0 space-y-2">
                      {history.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => loadFromHistory(item)}
                          className="w-full text-left p-3 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <Badge
                              variant="outline"
                              style={{
                                borderColor: SENTIMENT_COLORS[item.result.sentiment],
                                color: SENTIMENT_COLORS[item.result.sentiment],
                              }}
                            >
                              {item.result.sentiment.charAt(0).toUpperCase() +
                                item.result.sentiment.slice(1)}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(item.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-300 truncate">
                            {item.text}
                          </p>
                        </button>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Results Section */}
          <div className="space-y-4">
            {result ? (
              <>
                {/* Overall Sentiment */}
                <Card className="border-0 shadow-lg overflow-hidden">
                  <div
                    className="h-2"
                    style={{
                      background: `linear-gradient(90deg, ${SENTIMENT_COLORS.positive} 0%, ${SENTIMENT_COLORS.positive} ${result.scores.positive * 100}%, ${SENTIMENT_COLORS.neutral} ${result.scores.positive * 100}%, ${SENTIMENT_COLORS.neutral} ${(result.scores.positive + result.scores.neutral) * 100}%, ${SENTIMENT_COLORS.negative} ${(result.scores.positive + result.scores.neutral) * 100}%, ${SENTIMENT_COLORS.negative} 100%)`,
                    }}
                  />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardDescription>Overall Sentiment</CardDescription>
                        <CardTitle className="text-2xl flex items-center gap-2">
                          {emotionIcons[result.sentiment]}
                          <span
                            style={{ color: SENTIMENT_COLORS[result.sentiment] }}
                          >
                            {result.sentiment.charAt(0).toUpperCase() +
                              result.sentiment.slice(1)}
                          </span>
                        </CardTitle>
                      </div>
                      <div className="text-right">
                        <CardDescription>Confidence</CardDescription>
                        <CardTitle className="text-2xl">
                          {Math.round(result.confidence * 100)}%
                        </CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                      {result.explanation}
                    </p>

                    {/* Sentiment Scores */}
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium flex items-center gap-1">
                            <Smile className="w-4 h-4 text-green-500" />
                            Positive
                          </span>
                          <span className="text-sm font-semibold">
                            {Math.round(result.scores.positive * 100)}%
                          </span>
                        </div>
                        <Progress
                          value={result.scores.positive * 100}
                          className="h-2"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium flex items-center gap-1">
                            <Meh className="w-4 h-4 text-gray-500" />
                            Neutral
                          </span>
                          <span className="text-sm font-semibold">
                            {Math.round(result.scores.neutral * 100)}%
                          </span>
                        </div>
                        <Progress
                          value={result.scores.neutral * 100}
                          className="h-2"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium flex items-center gap-1">
                            <Frown className="w-4 h-4 text-red-500" />
                            Negative
                          </span>
                          <span className="text-sm font-semibold">
                            {Math.round(result.scores.negative * 100)}%
                          </span>
                        </div>
                        <Progress
                          value={result.scores.negative * 100}
                          className="h-2"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Visualizations */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Pie Chart */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <PieChartIcon className="w-4 h-4 text-violet-500" />
                        Sentiment Distribution
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieChartData}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={80}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {pieChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value: number) => `${Math.round(value * 100)}%`}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Confidence Gauge */}
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-violet-500" />
                        Confidence Level
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadialBarChart
                            cx="50%"
                            cy="50%"
                            innerRadius="60%"
                            outerRadius="100%"
                            data={radialBarData}
                            startAngle={180}
                            endAngle={0}
                          >
                            <RadialBar
                              background
                              dataKey="value"
                              cornerRadius={10}
                            />
                            <text
                              x="50%"
                              y="50%"
                              textAnchor="middle"
                              dominantBaseline="middle"
                              className="text-3xl font-bold"
                              fill={radialBarData[0]?.fill}
                            >
                              {Math.round(result.confidence * 100)}%
                            </text>
                          </RadialBarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Emotion Breakdown */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-violet-500" />
                      Emotion Breakdown
                    </CardTitle>
                    <CardDescription>
                      Detailed analysis of detected emotions
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={emotionBarData} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis type="number" domain={[0, 100]} />
                          <YAxis type="category" dataKey="emotion" width={80} />
                          <Tooltip formatter={(value: number) => `${value}%`} />
                          <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                            {emotionBarData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Emotion Tags */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {Object.entries(result.emotions)
                        .filter(([, score]) => score > 0.1)
                        .sort(([, a], [, b]) => b - a)
                        .map(([emotion, score]) => (
                          <Badge
                            key={emotion}
                            variant="outline"
                            className="py-1.5 px-3"
                            style={{
                              borderColor: SENTIMENT_COLORS[emotion as keyof typeof SENTIMENT_COLORS],
                              backgroundColor: `${SENTIMENT_COLORS[emotion as keyof typeof SENTIMENT_COLORS]}20`,
                              color: SENTIMENT_COLORS[emotion as keyof typeof SENTIMENT_COLORS],
                            }}
                          >
                            {emotionIcons[emotion]}
                            <span className="ml-1 capitalize">{emotion}</span>
                            <span className="ml-2 opacity-70">
                              {Math.round(score * 100)}%
                            </span>
                          </Badge>
                        ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Keywords */}
                {result.keywords.length > 0 && (
                  <Card className="border-0 shadow-lg">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-violet-500" />
                        Key Sentiment Words
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {result.keywords.map((keyword, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="py-1.5 px-3"
                          >
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card className="border-0 shadow-lg h-[500px] flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 flex items-center justify-center">
                    <BarChart3 className="w-10 h-10 text-violet-500" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-slate-700 dark:text-slate-200">
                    Ready to Analyze
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 max-w-sm">
                    Enter text or upload a document to see detailed sentiment
                    analysis with visualizations and emotional breakdown
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 border-t bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm py-3">
        <div className="container mx-auto px-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>Sentiment Analysis powered by AI</span>
          <span>Built with Next.js & Recharts</span>
        </div>
      </footer>
    </div>
  );
}
