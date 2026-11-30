import { neon } from '@neondatabase/serverless';

export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  return neon(connectionString);
}

export interface Generation {
  id: string;
  user_id: string;
  title: string;
  description: string;
  game: string;
  cards: Card[];
  changes: string[];
  tags: string[];
  input_data: GenerationInputData;
  images_blob_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Card {
  name: string;
  description: string;
}

export interface GenerationInputData {
  boardGame: string;
  expansionMode: string;
  goals: string;
  cardCount: string;
  playerCount: string;
}

export interface CardImage {
  cardIndex: number;
  blobUrl: string;
}

// Initialize the database schema
export async function initializeSchema() {
  const sql = getDb();
  
  await sql`
    CREATE TABLE IF NOT EXISTS generations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL DEFAULT 'test-user',
      title TEXT NOT NULL,
      description TEXT,
      game TEXT NOT NULL,
      cards JSONB NOT NULL DEFAULT '[]'::jsonb,
      changes JSONB NOT NULL DEFAULT '[]'::jsonb,
      tags JSONB NOT NULL DEFAULT '[]'::jsonb,
      input_data JSONB NOT NULL DEFAULT '{}'::jsonb,
      images_blob_url TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_generations_user_id ON generations(user_id)
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_generations_created_at ON generations(created_at DESC)
  `;
}

// Create a new generation
export async function createGeneration(data: {
  userId?: string;
  title: string;
  description: string;
  game: string;
  cards: Card[];
  changes: string[];
  tags: string[];
  inputData: GenerationInputData;
}): Promise<string> {
  const sql = getDb();
  const userId = data.userId || 'test-user';
  
  const result = await sql`
    INSERT INTO generations (user_id, title, description, game, cards, changes, tags, input_data)
    VALUES (
      ${userId},
      ${data.title},
      ${data.description},
      ${data.game},
      ${JSON.stringify(data.cards)}::jsonb,
      ${JSON.stringify(data.changes)}::jsonb,
      ${JSON.stringify(data.tags)}::jsonb,
      ${JSON.stringify(data.inputData)}::jsonb
    )
    RETURNING id
  `;
  
  return result[0].id;
}

// Update generation with images blob URL
export async function updateGenerationImages(generationId: string, imagesBlobUrl: string): Promise<void> {
  const sql = getDb();
  
  await sql`
    UPDATE generations
    SET images_blob_url = ${imagesBlobUrl}, updated_at = NOW()
    WHERE id = ${generationId}
  `;
}

// Get generation by ID
export async function getGenerationById(id: string): Promise<Generation | null> {
  const sql = getDb();
  
  const result = await sql`
    SELECT * FROM generations WHERE id = ${id}
  `;
  
  if (result.length === 0) {
    return null;
  }
  
  const row = result[0];
  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    description: row.description,
    game: row.game,
    cards: row.cards as Card[],
    changes: row.changes as string[],
    tags: row.tags as string[],
    input_data: row.input_data as GenerationInputData,
    images_blob_url: row.images_blob_url,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// Get all generations for a user
export async function getGenerationsByUser(userId: string = 'test-user'): Promise<Generation[]> {
  const sql = getDb();
  
  const result = await sql`
    SELECT * FROM generations 
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `;
  
  return result.map(row => ({
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    description: row.description,
    game: row.game,
    cards: row.cards as Card[],
    changes: row.changes as string[],
    tags: row.tags as string[],
    input_data: row.input_data as GenerationInputData,
    images_blob_url: row.images_blob_url,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}
