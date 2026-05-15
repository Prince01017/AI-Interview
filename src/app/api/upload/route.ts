import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import mammoth from 'mammoth';

// Polyfill DOMMatrix for Node.js environment to fix pdf-parse
// if (typeof global.DOMMatrix === 'undefined') {
//   global.DOMMatrix = class DOMMatrix {} as any;
// }
// const pdfParseModule = require('pdf-parse');
// const pdfParse = pdfParseModule.default || pdfParseModule;
// @ts-expect-error - No type definitions available for this internal file path
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

// Access the API key from environment variables
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key is not configured.' },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('resume') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No resume file uploaded' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    let extractedText = '';

    // Parse the file based on its type
    if (file.type === 'application/pdf') {
      const pdfData = await pdfParse(buffer);
      extractedText = pdfData.text;
    } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const docxData = await mammoth.extractRawText({ buffer });
      extractedText = docxData.value;
    } else {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload PDF or DOCX.' },
        { status: 400 }
      );
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        { error: 'Could not extract text from the file.' },
        { status: 400 }
      );
    }

    // Call Gemini to extract profile information
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `
      You are an expert technical recruiter and resume analyzer.
      Please extract the following information from the resume text provided below.
      Format the output strictly as a JSON object with the following keys:
      - "name": (string) Candidate's full name, if available.
      - "skills": (array of strings) Key technical and soft skills.
      - "experience_level": (string) "Junior", "Mid", "Senior", or "Entry-level" based on years of experience.
      - "key_projects": (array of strings) Brief summaries of 1-3 major projects or roles.
      - "suggested_interview_topics": (array of strings) 3-5 topics to focus the interview on.

      Resume Text:
      """
      ${extractedText.substring(0, 15000)} // Limit text length to avoid token limits if necessary
      """
      
      Respond ONLY with the JSON object, without any markdown formatting like \`\`\`json.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Clean up potential markdown formatting from Gemini
    const cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

    let parsedData;
    try {
      parsedData = JSON.parse(cleanedJson);
    } catch (e) {
      console.error('Failed to parse Gemini JSON output:', responseText);
      return NextResponse.json(
        { error: 'Failed to structure the extracted data.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: parsedData,
      rawText: extractedText.substring(0, 5000) // Send a chunk for initial context in chat
    });

  } catch (error: any) {
    console.error('Upload Error:', error);
    return NextResponse.json(
      { error: error.message || 'An unexpected error occurred during processing.' },
      { status: 500 }
    );
  }
}
