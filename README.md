---
title: Sentiment Analyzer
emoji: 📊
colorFrom: violet
colorTo: purple
sdk: docker
pinned: false
license: mit
---

# Sentiment Analyzer - AI-Powered Emotional Tone Detection

A beautiful web application that analyzes emotional tone in text using AI. Detects positive, negative, and neutral sentiment with detailed emotion breakdown and visualizations.

![Sentiment Analyzer](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC)

## ✨ Features

### Text Input
- Large text area for entering or pasting text to analyze
- Word count display
- Clear button for easy reset

### Document Upload
- Support for TXT, PDF, DOC, and DOCX files
- Drag-and-drop file upload interface
- Automatic text extraction from uploaded documents

### AI-Powered Sentiment Analysis
- Uses LLM (Large Language Model) to analyze emotional tone
- Provides detailed sentiment classification:
  - **Positive, Negative, Neutral** scores
  - **Confidence level** percentage
  - **8 emotion dimensions**: Joy, Sadness, Anger, Fear, Surprise, Disgust, Trust, Anticipation
  - **Key sentiment-bearing words** identification
  - **Explanation** of the analysis

### Visualizations
- **Pie Chart**: Sentiment distribution (positive/negative/neutral)
- **Radial Bar Chart**: Confidence level gauge
- **Horizontal Bar Chart**: Emotion breakdown
- **Progress Bars**: Individual sentiment scores
- **Color-coded Badges**: Emotion tags with intensity

### History Tracking
- Keeps track of recent analyses
- Click to reload previous results
- Shows timestamp and sentiment preview

### Beautiful UI
- Responsive design (works on mobile and desktop)
- Dark mode support
- Smooth animations and transitions
- Sticky header and footer
- Modern card-based layout with gradients

## 🛠️ Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui
- **Charts**: Recharts (Pie, Bar, RadialBar)
- **Icons**: Lucide React
- **AI**: z-ai-web-dev-sdk (LLM for sentiment analysis)

## 📁 Project Structure

```
sentiment-analyzer/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Main frontend component
│   │   ├── layout.tsx                  # Root layout
│   │   ├── globals.css                 # Global styles
│   │   └── api/
│   │       └── sentiment/
│   │           ├── analyze/route.ts    # Sentiment analysis API
│   │           └── extract/route.ts    # Text extraction API
│   ├── lib/
│   │   ├── sentiment-api.ts            # Frontend API functions
│   │   └── utils.ts                    # Utility functions
│   ├── components/ui/                  # shadcn/ui components
│   └── hooks/                          # Custom React hooks
├── public/                             # Static assets
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.ts
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ or Bun
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository:
```bash
git clone https://huggingface.co/spaces/YOUR_USERNAME/sentiment-analyzer
cd sentiment-analyzer
```

2. Install dependencies:
```bash
npm install
# or
bun install
```

3. Run the development server:
```bash
npm run dev
# or
bun run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📝 Usage

1. **Enter text** in the text area or **upload a document** (TXT, PDF, DOC, DOCX)
2. Click **"Analyze Sentiment"** button
3. View the **detailed results** including:
   - Overall sentiment (Positive/Negative/Neutral)
   - Confidence score
   - Emotion breakdown with charts
   - Key sentiment words
   - Detailed explanation

## 🔌 API Endpoints

### POST `/api/sentiment/analyze`
Analyzes the sentiment of the provided text.

**Request Body:**
```json
{
  "text": "Your text to analyze"
}
```

**Response:**
```json
{
  "success": true,
  "result": {
    "sentiment": "positive",
    "confidence": 0.85,
    "scores": {
      "positive": 0.75,
      "negative": 0.10,
      "neutral": 0.15
    },
    "emotions": {
      "joy": 0.6,
      "sadness": 0.1,
      "anger": 0.05,
      "fear": 0.05,
      "surprise": 0.3,
      "disgust": 0.02,
      "trust": 0.5,
      "anticipation": 0.4
    },
    "explanation": "The text expresses enthusiasm and satisfaction...",
    "keywords": ["excellent", "amazing", "wonderful", "great"]
  }
}
```

### POST `/api/sentiment/extract`
Extracts text from uploaded documents.

**Request:** FormData with `file` field

**Response:**
```json
{
  "success": true,
  "text": "Extracted text content..."
}
```

## 🎨 Customization

### Colors
The sentiment colors can be customized in `src/app/page.tsx`:

```typescript
const SENTIMENT_COLORS = {
  positive: "#22c55e",  // Green
  negative: "#ef4444",  // Red
  neutral: "#6b7280",   // Gray
  joy: "#fbbf24",       // Yellow
  sadness: "#3b82f6",   // Blue
  anger: "#ef4444",     // Red
  fear: "#8b5cf6",      // Purple
  surprise: "#f97316",  // Orange
  disgust: "#84cc16",   // Lime
  trust: "#06b6d4",     // Cyan
  anticipation: "#ec4899", // Pink
};
```

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React Framework
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [shadcn/ui](https://ui.shadcn.com/) - UI Components
- [Recharts](https://recharts.org/) - Charts
- [Lucide](https://lucide.dev/) - Icons
