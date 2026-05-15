import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, profile, isInitialization } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    // Construct the system instruction and history
    const systemInstruction = `
      You are an expert technical interviewer conducting a mock interview for a candidate.
      Candidate Profile:
      Name: ${profile?.name || 'Unknown'}
      Experience Level: ${profile?.experience_level || 'Unknown'}
      Skills: ${(profile?.skills || []).join(', ')}
      Key Projects: ${(profile?.key_projects || []).join(', ')}
      
      Your Goal: Conduct a realistic, challenging, but fair interview.
      Instructions:
      1. Ask ONE question at a time. Do not ask multiple questions in a single response.
      2. If this is the start of the interview, introduce yourself briefly and ask the first question based on their profile.
      3. Listen to the candidate's response, acknowledge it briefly (or ask a follow-up if needed), and then move to the next topic.
      4. Maintain a professional, encouraging, yet critical tone, as a real interviewer would.
      5. Keep your responses concise and conversational (max 3-4 sentences). Do NOT provide the evaluation yet.
    `;

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: systemInstruction
    });

    // Convert chat history to Gemini format
    const history = messages.map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    // If it's initialization, we need to generate the first question
    if (isInitialization) {
      const chat = model.startChat({
        history: [],
      });
      const result = await chat.sendMessage("Begin the interview by introducing yourself and asking the first question based on my profile.");
      return NextResponse.json({ response: result.response.text() });
    } else {
      // It's a continuation of the chat
      // Extract the last user message to send
      const lastMessage = history.pop(); // Remove the last message from history as it's the current prompt
      
      const chat = model.startChat({
        history: history,
      });

      const result = await chat.sendMessage(lastMessage.parts[0].text);
      return NextResponse.json({ response: result.response.text() });
    }

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate response' },
      { status: 500 }
    );
  }
}
