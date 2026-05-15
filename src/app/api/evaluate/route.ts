import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, profile } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Format transcript for evaluation
    const transcript = messages.map((msg: any) => `${msg.role === 'model' ? 'Interviewer' : 'Candidate'}: ${msg.content}`).join('\n\n');

    const prompt = `
      You are an expert technical recruiter and interviewer.
      You have just concluded an interview with a candidate.
      
      Candidate Profile:
      Name: ${profile?.name || 'Unknown'}
      Skills: ${(profile?.skills || []).join(', ')}
      
      Interview Transcript:
      """
      ${transcript}
      """
      
      Please evaluate the candidate's performance based on the transcript.
      Format the output strictly as a JSON object with the following keys:
      - "overall_score": (number) Score out of 100.
      - "strengths": (array of strings) 2-4 strong points observed in the interview.
      - "areas_for_improvement": (array of strings) 2-4 weaknesses or areas to improve.
      - "detailed_feedback": (string) A comprehensive paragraph summarizing the performance.
      - "hire_recommendation": (string) "Strong Hire", "Hire", "Lean Hire", or "No Hire".

      Respond ONLY with the JSON object, without any markdown formatting like \`\`\`json.
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    const cleanedJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let parsedData;
    try {
      parsedData = JSON.parse(cleanedJson);
    } catch (e) {
      console.error('Failed to parse Gemini JSON output:', responseText);
      return NextResponse.json(
        { error: 'Failed to structure the evaluation data.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, evaluation: parsedData });

  } catch (error: any) {
    console.error('Evaluate API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate evaluation' },
      { status: 500 }
    );
  }
}
