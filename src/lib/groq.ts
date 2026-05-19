import { Groq } from 'groq-sdk';

let groq: Groq | null = null;

function getGroqClient(): Groq {
  if (!groq) {
    const apiKey = process.env.GROQ_API_KEY;
    
    if (!apiKey) {
      throw new Error('GROQ_API_KEY must be set');
    }
    
    groq = new Groq({ apiKey });
  }
  return groq;
}

interface CaptionResult {
  caption: string;
  hashtags: string[];
}

export async function generateCaption(videoName: string): Promise<CaptionResult> {
  const client = getGroqClient();
  
  const prompt = `Você é um especialista em marketing digital e criação de conteúdo para o Instagram. 
  
Com base no nome do vídeo: "${videoName}"

Gere:
1. Uma legenda criativa e envolvente (máximo 2200 caracteres)
2. Uma lista de hashtags relevantes (máximo 30)

Responda em formato JSON:
{
  "caption": "sua legenda aqui",
  "hashtags": ["#hashtag1", "#hashtag2", ...]
}`;

  const completion = await client.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: 'Você é um especialista em marketing digital para redes sociais.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    model: 'llama-3.1-70b-versatile',
    temperature: 0.8,
    max_tokens: 1024,
    response_format: { type: 'json_object' },
  });

  const content = completion.choices[0]?.message?.content || '';
  
  try {
    const result = JSON.parse(content);
    return {
      caption: result.caption || '',
      hashtags: result.hashtags || [],
    };
  } catch {
    return {
      caption: content,
      hashtags: [],
    };
  }
}

export async function improveCaption(
  currentCaption: string,
  feedback: string
): Promise<CaptionResult> {
  const client = getGroqClient();
  
  const prompt = `Melhore a seguinte legenda do Instagram com base no feedback: "${feedback}"
  
Legenda atual:
${currentCaption}

Gere uma versão melhorada em formato JSON:
{
  "caption": "legenda melhorada",
  "hashtags": ["#hashtag1", ...]
}`;

  const completion = await client.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: 'Você é um especialista em marketing digital para redes sociais.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    model: 'llama-3.1-70b-versatile',
    temperature: 0.8,
    max_tokens: 1024,
    response_format: { type: 'json_object' },
  });

  const content = completion.choices[0]?.message?.content || '';
  
  try {
    const result = JSON.parse(content);
    return {
      caption: result.caption || currentCaption,
      hashtags: result.hashtags || [],
    };
  } catch {
    return {
      caption: currentCaption,
      hashtags: [],
    };
  }
}