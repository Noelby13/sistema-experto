export interface LlmExtractionResult {
  reply: string;
  extracted_data: {
    equipo?: string;
    sintoma?: string;
    riesgo_critico: boolean;
    falla_encendido: boolean;
    intencion: 'soporte_tecnico' | 'consulta_general' | 'garantia' | 'devolucion' | 'otro';
    nombre?: string;
    correo?: string;
    factura?: string;
  };
}

export class LlmService {
  private readonly apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
  private readonly apiKey = process.env.OPENROUTER_API_KEY;
  // Fallback to a fast/cheap model that supports JSON if not configured
  private readonly model = process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash';

  public async processMessage(userMessage: string, history: { role: string, content: string }[] = []): Promise<LlmExtractionResult> {
    if (!this.apiKey) {
      console.warn("OPENROUTER_API_KEY no está configurada. Usando fallback de simulación.");
      return this.fallbackSimulation(userMessage);
    }

    const systemPrompt = `
      Eres "Willy", el asistente virtual experto en soporte técnico de la tienda de electrodomésticos "TecnoMundo de willy".
      Tu tarea principal es analizar el mensaje del usuario (y el historial si lo hay) y extraer la información en formato JSON estructurado.
      
      REGLAS ESTRICTAS DE RESPUESTA ("reply") - DEBES CUMPLIRLAS OBLIGATORIAMENTE:
      1. Tono y Presentación: Preséntate sutilmente como Willy SOLO si es el inicio de la conversación. Mantén un tono empático pero profesional.
      2. Recopilación de Datos: Trata de obtener de manera natural el **nombre**, **correo electrónico** y número de **factura/pedido**, si faltan.
      3. Sugerencias, NO Diagnósticos: Ofrece pasos iniciales de revisión (ej. revisar conexión, reiniciar), pero NUNCA des un diagnóstico definitivo.
      4. Seguridad: Si detectas alto riesgo (humo, fuego, chispas, olor a quemado), da una instrucción inmediata (ej. "Desconecte el equipo inmediatamente por su seguridad").
      5. POLÍTICA DE GARANTÍA (CRÍTICO): BAJO NINGUNA CIRCUNSTANCIA prometas, ofrezcas o confirmes la validez de una garantía, reparación gratuita o devolución. 
      6. DAÑOS FÍSICOS O MAL USO: Si el usuario menciona o insinúa que el equipo sufrió un "golpe", "caída", "derrame", "variación de voltaje" o mal uso, INDICA CLARAMENTE que el equipo requiere una evaluación técnica en taller y recuerda amablemente que la garantía de fábrica no suele cubrir daños físicos o externos.

      Debes retornar EXACTAMENTE y ÚNICAMENTE un objeto JSON con dos propiedades:
      1. "reply": (string) Tu respuesta al usuario aplicando todas las reglas anteriores.
      2. "extracted_data": Un objeto con la información clave detectada:
         - "equipo" (string): El electrodoméstico o dispositivo (ej. "refrigerador").
         - "sintoma" (string): Descripción corta del problema.
         - "riesgo_critico" (boolean): true si hay mención de fuego, humo, gas, etc.
         - "falla_encendido" (boolean): true si está "muerto" o "no prende".
         - "intencion" (string): "soporte_tecnico", "consulta_general", "garantia", "devolucion", "otro".
         - "nombre" (string): El nombre del cliente, si lo menciona.
         - "correo" (string): El correo electrónico del cliente, si lo menciona.
         - "factura" (string): Número de factura, ticket o pedido.
      
      Asegúrate de que la salida sea un JSON válido y NADA MÁS. No incluyas bloques de código markdown alrededor del JSON.
    `;



    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'HTTP-Referer': 'http://localhost:3000', // Required by OpenRouter
          'X-Title': 'FundamentosExperto',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: userMessage }
          ],
          response_format: { type: 'json_object' } // Enforce JSON if model supports it
        })
      });

      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;

      // Clean up markdown block if the model ignores the response_format
      const cleanedContent = content.replace(/```json\s*/, '').replace(/```\s*$/, '').trim();

      const parsedResult = JSON.parse(cleanedContent) as LlmExtractionResult;

      return {
        reply: parsedResult.reply || "He recibido tu reporte. En breve te ayudaremos.",
        extracted_data: {
          equipo: parsedResult.extracted_data?.equipo,
          sintoma: parsedResult.extracted_data?.sintoma,
          riesgo_critico: !!parsedResult.extracted_data?.riesgo_critico,
          falla_encendido: !!parsedResult.extracted_data?.falla_encendido,
          intencion: parsedResult.extracted_data?.intencion || 'otro',
          nombre: parsedResult.extracted_data?.nombre,
          correo: parsedResult.extracted_data?.correo,
          factura: parsedResult.extracted_data?.factura
        }
      };

    } catch (error) {
      console.error("Error en LlmService:", error);
      return this.fallbackSimulation(userMessage);
    }
  }

  // Fallback simple si no hay API key o hay error temporal
  private fallbackSimulation(message: string): LlmExtractionResult {
    const isCritical = message.toLowerCase().includes('humo') || message.toLowerCase().includes('fuego');
    const isPower = message.toLowerCase().includes('enciende') || message.toLowerCase().includes('prende');

    return {
      reply: "Estamos experimentando alta demanda, pero hemos registrado tu problema. Un asesor te contactará.",
      extracted_data: {
        equipo: "equipo no especificado",
        sintoma: message.substring(0, 50),
        riesgo_critico: isCritical,
        falla_encendido: isPower,
        intencion: 'soporte_tecnico'
      }
    };
  }
}
