import { NextRequest, NextResponse } from "next/server";

// Supported file types
const SUPPORTED_TYPES = {
  "text/plain": [".txt"],
  "application/pdf": [".pdf"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: "File size must be less than 5MB" },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    const fileType = file.type;

    // Check if file type is supported
    let isSupported = false;
    for (const [mimeType, extensions] of Object.entries(SUPPORTED_TYPES)) {
      if (fileType === mimeType || extensions.some((ext) => fileName.endsWith(ext))) {
        isSupported = true;
        break;
      }
    }

    if (!isSupported) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported file type. Supported formats: TXT, PDF, DOC, DOCX`,
        },
        { status: 400 }
      );
    }

    let extractedText = "";

    // Handle text files directly
    if (fileType === "text/plain" || fileName.endsWith(".txt")) {
      extractedText = await file.text();
    }
    // Handle PDF files
    else if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
      extractedText = await extractTextFromPDF(file);
    }
    // Handle DOCX files
    else if (
      fileType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.endsWith(".docx")
    ) {
      extractedText = await extractTextFromDOCX(file);
    }
    // Handle DOC files (limited support)
    else if (fileType === "application/msword" || fileName.endsWith(".doc")) {
      extractedText = await extractTextFromDOC(file);
    }

    // Clean up the extracted text
    extractedText = extractedText
      .replace(/\s+/g, " ") // Normalize whitespace
      .trim();

    if (!extractedText || extractedText.length < 10) {
      return NextResponse.json(
        {
          success: false,
          error: "Could not extract sufficient text from the file",
        },
        { status: 400 }
      );
    }

    // Limit text length
    if (extractedText.length > 10000) {
      extractedText = extractedText.substring(0, 10000) + "...";
    }

    return NextResponse.json({
      success: true,
      text: extractedText,
    });
  } catch (error) {
    console.error("Text extraction error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to extract text from file",
      },
      { status: 500 }
    );
  }
}

/**
 * Extract text from PDF file using pdf-parse-like approach
 * For server-side, we'll use a simple text extraction
 */
async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Simple PDF text extraction
    // Look for text streams in the PDF
    let text = "";
    const content = buffer.toString("binary");

    // Extract text between BT and ET markers (Begin Text / End Text)
    const textMatches = content.match(/BT[\s\S]*?ET/g);
    if (textMatches) {
      for (const match of textMatches) {
        // Extract text from Tj and TJ operators
        const tjMatches = match.match(/\(([^)]+)\)\s*Tj/g);
        if (tjMatches) {
          for (const tj of tjMatches) {
            const textMatch = tj.match(/\(([^)]+)\)/);
            if (textMatch) {
              text += textMatch[1] + " ";
            }
          }
        }

        // Extract text from array TJ operators
        const arrayMatches = match.match(/\[([^\]]+)\]\s*TJ/g);
        if (arrayMatches) {
          for (const arr of arrayMatches) {
            const strings = arr.match(/\(([^)]+)\)/g);
            if (strings) {
              for (const str of strings) {
                const cleaned = str.replace(/[()]/g, "");
                text += cleaned;
              }
              text += " ";
            }
          }
        }
      }
    }

    // If no text found, try a more basic approach
    if (!text.trim()) {
      // Look for any readable text content
      const readableText = content
        .replace(/[^\x20-\x7E\n\r]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      if (readableText.length > 50) {
        text = readableText;
      }
    }

    if (!text.trim()) {
      throw new Error("Could not extract text from PDF. The PDF might be image-based or encrypted.");
    }

    return text;
  } catch (error) {
    console.error("PDF extraction error:", error);
    throw new Error(
      "Failed to extract text from PDF. Please ensure it's a text-based PDF."
    );
  }
}

/**
 * Extract text from DOCX file
 * DOCX files are ZIP archives containing XML files
 */
async function extractTextFromDOCX(file: File): Promise<string> {
  try {
    // For DOCX, we need to decompress and parse XML
    // Using a simple approach without external libraries
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // DOCX is a ZIP file - we'll look for word/document.xml
    // Simple extraction of text content from XML
    const content = buffer.toString("binary");

    // Look for text content between <w:t> tags (Word text elements)
    const textMatches = content.match(/<w:t[^>]*>([^<]*)<\/w:t>/g);
    let text = "";

    if (textMatches) {
      for (const match of textMatches) {
        const textContent = match.replace(/<[^>]*>/g, "");
        text += textContent;
      }
    }

    if (!text.trim()) {
      throw new Error("Could not extract text from DOCX file");
    }

    return text;
  } catch (error) {
    console.error("DOCX extraction error:", error);
    throw new Error("Failed to extract text from DOCX file");
  }
}

/**
 * Extract text from legacy DOC file
 * Limited support - DOC format is complex
 */
async function extractTextFromDOC(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const content = buffer.toString("binary");

    // Very basic text extraction for DOC files
    // Look for readable ASCII text
    const readableText = content
      .replace(/[^\x20-\x7E\n\r\t]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!readableText || readableText.length < 20) {
      throw new Error(
        "Could not extract text from DOC file. Please convert to DOCX or TXT format."
      );
    }

    return readableText;
  } catch (error) {
    console.error("DOC extraction error:", error);
    throw new Error(
      "Failed to extract text from DOC file. Please convert to DOCX or TXT format."
    );
  }
}
