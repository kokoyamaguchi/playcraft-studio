import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(request: NextRequest) {
  try {
    // Check if API key is set
    if (!process.env.OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY is not set');
      return NextResponse.json(
        { error: 'OpenAI API key is not configured', details: 'Please set OPENAI_API_KEY in .env.local' },
        { status: 500 }
      );
    }

    // Initialize OpenAI client only when the route is called (not at build time)
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const body = await request.json();
    const { boardGame = 'Machi Koro', expansionMode = 'Add Content', goals = '', cardCount = 'Auto', playerCount = 'Auto' } = body;

    // Build dynamic prompt sections
    const expansionModeDescription = {
      'Add Content': 'add new content and components to the game',
      'Modify Rules': 'modify or change existing rules and mechanics',
      'Add Variants': 'add new game variants or alternative ways to play'
    }[expansionMode] || 'expand the game';

    const goalsText = goals ? `\nExpansion Goals: ${goals}` : '';
    
    const cardCountText = cardCount === 'Auto' || cardCount === 'auto' 
      ? 'an appropriate number of cards (determine the best count based on the expansion mode and goals)' 
      : `exactly ${cardCount} cards`;
    
    const playerCountText = playerCount === 'Auto' || playerCount === 'auto'
      ? 'appropriate for the base game\'s player count'
      : `for ${playerCount} players`;

    const requirements = [
      `Align with the expansion mode: ${expansionMode}`,
      ...(goals ? [`Address the following goals: ${goals}`] : []),
      `Maintain the game's core mechanics and feel`,
      `Are creative and thematic`,
      `Enhance gameplay in meaningful ways`
    ];

    const prompt = `Create a board game expansion pack for ${boardGame}.

Expansion Mode: ${expansionMode} - This expansion should ${expansionModeDescription}.${goalsText}
Player Count: ${playerCountText}

Generate ${cardCountText} that:
${requirements.map((req, i) => `${i + 1}. ${req}`).join('\n')}

Return a JSON object with this exact structure:
{
  "title": "A creative title for this expansion pack",
  "description": "A brief description of what this expansion does and how it relates to the expansion mode and goals",
  "game": "${boardGame}",
  "cards": [
    {
      "name": "Card name",
      "description": "What this card does and how it supports the expansion mode and goals"
    }
  ],
  "changes": [
    "How the game changes with this expansion",
    "Another way the game changes"
  ],
  "tags": ["tag1", "tag2", "tag3"]
}`;

    console.log('Calling OpenAI API with model: gpt-4o-mini');
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", // Using gpt-4o-mini for cost efficiency, can change to "gpt-4" if needed
      messages: [
        {
          role: "system",
          content: "You are an expert board game designer specializing in creating balanced expansion packs. Always return valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
    });

    console.log('OpenAI API response received');

    const result = JSON.parse(completion.choices[0].message.content || '{}');
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('OpenAI API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate expansion pack', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
