import { NextRequest, NextResponse } from 'next/server';
import { generateCaption, improveCaption } from '@/lib/groq';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { videoName, currentCaption, feedback } = body;

    if (!videoName) {
      return NextResponse.json(
        { error: 'Video name is required' },
        { status: 400 }
      );
    }

    let result;
    
    if (currentCaption && feedback) {
      result = await improveCaption(currentCaption, feedback);
    } else {
      result = await generateCaption(videoName);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Caption generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate caption' },
      { status: 500 }
    );
  }
}