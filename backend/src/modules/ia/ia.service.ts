import OpenAI from 'openai';

const getClient = () => new OpenAI({
  apiKey:  process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.deepseek.com',
});
const MODEL = process.env.OPENAI_MODEL || 'deepseek-chat';

// ─── Sugerencias para el formulario de solicitud del cliente ──────────────────

export const sugerirDescripcion = async (texto: string): Promise<string[]> => {
  if (!texto || texto.trim().length < 5) return [];

  const completion = await getClient().chat.completions.create({
    model: MODEL,
    temperature: 0.4,
    max_tokens: 300,
    messages: [
      {
        role: 'system',
        content: `Eres un asistente especializado en servicios de laboratorio ambiental peruano (ROCAP S.A.C.).
Cuando el usuario escribe una descripción parcial de lo que necesita analizar, 
sugiere 3 descripciones completas y profesionales para una solicitud de cotización.
Cada sugerencia debe incluir: tipo de análisis, número de puntos/muestras, parámetros principales y una ubicación genérica.
Responde SOLO con un JSON array de 3 strings. Sin explicaciones. Sin markdown.
Ejemplo: ["Análisis fisicoquímico de agua superficial en 3 puntos...", "...", "..."]`,
      },
      {
        role: 'user',
        content: `El cliente está escribiendo: "${texto.trim()}"
Sugiere 3 descripciones completas para su solicitud.`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content?.trim() ?? '[]';
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch {
    return [];
  }
};

// ─── Mejorar descripción existente ───────────────────────────────────────────

export const mejorarDescripcion = async (texto: string): Promise<string> => {
  if (!texto || texto.trim().length < 10) return texto;

  const completion = await getClient().chat.completions.create({
    model: MODEL,
    temperature: 0.3,
    max_tokens: 200,
    messages: [
      {
        role: 'system',
        content: `Eres un asistente de laboratorio ambiental peruano. 
Reescribe la descripción del cliente de forma más técnica y completa para una solicitud de cotización.
Mantén la información original pero agrega: parámetros técnicos específicos, 
normas de referencia si aplica, y estructura clara.
Responde SOLO con el texto mejorado, sin explicaciones ni markdown.`,
      },
      {
        role: 'user',
        content: texto.trim(),
      },
    ],
  });

  return completion.choices[0]?.message?.content?.trim() ?? texto;
};

// ─── Respuesta de chat del asistente ─────────────────────────────────────────

export const chatAsistente = async (
  mensaje: string,
  historial: { role: 'user' | 'assistant'; content: string }[] = []
): Promise<string> => {
  const completion = await getClient().chat.completions.create({
    model: MODEL,
    temperature: 0.5,
    max_tokens: 500,
    messages: [
      {
        role: 'system',
        content: `Eres el asistente virtual de ROCAP S.A.C., laboratorio de análisis ambiental peruano.
Ayudas a los clientes a:
- Entender qué análisis necesitan según su proyecto
- Saber qué parámetros pedir (agua, suelo, aire, sedimentos)
- Conocer los plazos y procesos del laboratorio
- Redactar mejor sus solicitudes de cotización

Responde en español, de forma concisa y profesional. 
Si no sabes algo específico de ROCAP, di que el laboratorio se pondrá en contacto.
No inventes precios ni plazos exactos.`,
      },
      ...historial,
      { role: 'user', content: mensaje },
    ],
  });

  return completion.choices[0]?.message?.content?.trim() ?? 'No pude procesar tu consulta. Intenta de nuevo.';
};
