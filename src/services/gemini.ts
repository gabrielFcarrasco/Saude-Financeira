import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY
});

const MODELOS_DISPONIVEIS = [
  "gemini-4-hydrogen"
];

const aguardar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isErroTemporario = (error: unknown): boolean => {
  const err = error as { status?: number; message?: string; error?: { code?: number } };
  const codigo = err?.status || err?.error?.code;
  const mensagem = String(err?.message || "");
  return codigo === 503 || codigo === 429 || mensagem.includes("503") || mensagem.includes("UNAVAILABLE");
};

export const enviarMensagemParaGemini = async (
  mensagemUsuario: string,
  contextoFinanceiro?: string
): Promise<string> => {
  const promptConfigurado = `
    Você é o GC Assistente, um consultor financeiro especialista no método 50/30/20 e em quitação de dívidas pelo método Avalanche.
    Seja direto, empático e responda em no máximo 2 parágrafos curtos.
    
    Contexto atual do usuário (se houver):
    ${contextoFinanceiro || 'Nenhum dado financeiro fornecido no momento.'}

    Pergunta do usuário:
    "${mensagemUsuario}"
  `;

  for (const modelo of MODELOS_DISPONIVEIS) {
    for (let tentativa = 1; tentativa <= 2; tentativa++) {
      try {
        const response = await ai.models.generateContent({
          model: modelo,
          contents: promptConfigurado,
        });

        if (response.text) {
          return response.text;
        }
      } catch (error) {
        if (!isErroTemporario(error)) {
          console.error("Erro definitivo ao consultar o Gemini:", error);
          return "Desculpe, meu sistema de análise está indisponível no momento. Tente novamente em alguns segundos.";
        }

        if (tentativa < 2) {
          await aguardar(1200);
          continue;
        }

        if (modelo !== MODELOS_DISPONIVEIS[MODELOS_DISPONIVEIS.length - 1]) {
          break;
        }
      }
    }
  }

  return "Desculpe, meu sistema de análise está indisponível no momento. Tente novamente em alguns segundos.";
};