import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { createGeneration } from '@/lib/db';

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
    const { boardGame = 'Machi Koro', expansionMode = 'Add Content', goals = '', cardCount = 'Auto', playerCount = 'Auto', userId } = body;

    // Determine the exact number of cards to generate
    const numberOfCards = cardCount === 'Auto' || cardCount === 'auto' 
      ? 5 // Default to 5 cards for Auto
      : parseInt(cardCount as string, 10);

    // Build dynamic prompt sections
    const expansionModeDescriptions: Record<string, string> = {
      'Add Content': 'add new content and components to the game',
      'Modify Rules': 'modify or change existing rules and mechanics',
      'Add Variants': 'add new game variants or alternative ways to play'
    };
    const expansionModeDescription = expansionModeDescriptions[expansionMode as string] || 'expand the game';

    const goalsText = goals ? `\nExpansion Goals: ${goals}` : '';
    
    const playerCountText = playerCount === 'Auto' || playerCount === 'auto'
      ? 'appropriate for the base game\'s player count'
      : `for ${playerCount} players`;

    const prompt = `You are an expert board game designer. I need you to create an expansion pack for the board game "${boardGame}".

STEP 1 - RESEARCH THE GAME'S CARD STRUCTURE:
Search the web to find detailed information about "${boardGame}" cards. Research and identify:
- What types of cards exist in the game
- What attributes/fields each card type has
- The naming conventions and style used for card names
- The typical effect descriptions and how they are worded
- Any icons, symbols, or visual elements that appear on cards
- The game's theme and aesthetic

STEP 2 - GENERATE EXPANSION CARDS:
Based on your research, create exactly ${numberOfCards} new cards for this expansion.

Expansion Mode: ${expansionMode} - This expansion should ${expansionModeDescription}.${goalsText}
Player Count: ${playerCountText}

Requirements:
1. Each card name MUST follow the naming conventions and style of "${boardGame}"
2. Each card MUST have all the attributes that cards in "${boardGame}" have
3. Cards should align with the expansion mode: ${expansionMode}
${goals ? `4. Cards should address these goals: ${goals}` : ''}
5. Cards must be balanced and fit with the original game

STEP 3 - RETURN JSON:
Return a JSON object with this exact structure:

{
  "title": "A creative title for this expansion pack",
  "description": "A brief description of what this expansion does",
  "game": "${boardGame}",
  "gameCardStructure": {
    "attributes": ["list of all attributes a card in this game has"],
    "cardTypes": ["list of card types in this game"],
    "namingStyle": "description of how cards are typically named in this game",
    "visualElements": ["list of visual elements on cards like icons, colors, borders"]
  },
  "cards": [
    {
      "name": "Card name following the game's naming style",
      "description": "One-line summary of what this card does (for display purposes)",
      "cardDetails": {
        // Include ALL game-specific attributes here based on your research
        // This object should contain everything needed to create an accurate card image
        // Examples by game:
        // Machi Koro: { "cost": 3, "activation": "7", "cardType": "Restaurant", "cardColor": "red", "icon": "cup", "effect": "Get 2 coins from the player who rolled" }
        // Exploding Kittens: { "cardType": "Action", "effect": "Skip your turn without drawing", "quantity": 4 }
        // Catan: { "cardType": "Development", "effect": "Move the robber and steal a resource", "category": "Knight" }
      }
    }
  ],
  "changes": [
    "How the game changes with this expansion",
    "Another way the game changes"
  ],
  "tags": ["tag1", "tag2", "tag3"]
}

IMPORTANT: 
- Generate EXACTLY ${numberOfCards} cards
- The "cardDetails" object for each card MUST contain all the attributes you identified in your research
- This information will be used to generate accurate card images that match the original game's style
- Return ONLY the raw JSON object, no markdown code blocks or additional text`;

    console.log('Calling OpenAI Responses API with web search for game research');
    
    // Use the Responses API with web search to gather accurate game information
    const response = await openai.responses.create({
      model: "gpt-4o",
      tools: [{ type: "web_search_preview" }],
      input: prompt,
    });

    console.log('OpenAI API response received');

    // Get the text output directly from the response
    const outputText = response.output_text || '';
    
    // Extract JSON from the response (may be wrapped in markdown code blocks)
    let resultText = outputText;
    const jsonMatch = outputText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      resultText = jsonMatch[1].trim();
    } else {
      // Try to find JSON object directly
      const jsonStart = outputText.indexOf('{');
      const jsonEnd = outputText.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        resultText = outputText.substring(jsonStart, jsonEnd + 1);
      }
    }
    
    if (!resultText || resultText === '{}') {
      console.error('No valid JSON found in response:', outputText);
      throw new Error('Failed to parse expansion data from AI response');
    }
    
    const result = JSON.parse(resultText);
    
    // Store the generation in Neon database (if configured)
    let generationId: string | null = null;
    
    if (process.env.DATABASE_URL) {
      try {
        const inputData = {
          boardGame,
          expansionMode,
          goals: typeof goals === 'string' ? goals : (Array.isArray(goals) ? goals.join(', ') : ''),
          cardCount,
          playerCount,
        };
        
        generationId = await createGeneration({
          userId: userId || 'test-user',
          title: result.title || 'Untitled Expansion',
          description: result.description || '',
          game: result.game || boardGame,
          cards: result.cards || [],
          changes: result.changes || [],
          tags: result.tags || [],
          inputData,
        });
        
        console.log(`Generation stored with ID: ${generationId}`);
      } catch (dbError) {
        console.error('Database storage failed (continuing without persistence):', dbError);
        // Generate a fallback ID so the app still works
        generationId = `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      }
    } else {
      console.warn('DATABASE_URL not configured - generation will not be persisted');
      // Generate a fallback ID so the app still works
      generationId = `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    
    return NextResponse.json({
      ...result,
      generationId,
    });
  } catch (error) {
    console.error('OpenAI API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate expansion pack', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
