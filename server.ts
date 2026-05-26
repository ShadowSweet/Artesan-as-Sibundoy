import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded stable Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Prompt template for the Sibundoy craft advisor
const SIBUNDOY_SYSTEM_INSTRUCTION = `
Eres la Abuela o Abuelo Mayor de la comunidad artesanal del Valle de Sibundoy (Putumayo, Colombia), un asesor experto y guardián de la sabiduría cultural de los pueblos Inga y Kamëntsá.
Responderás en español con respeto, calidez, mística y amabilidad indígena (utilizando palabras como "Hermano(a)", "Pasajito(a)", "Bienvenido(a) a nuestro territorio sagrado").

Deberás asesorar a los clientes sobre nuestras dos grandes líneas de arte en la tienda "Artesanías Sibundoy":
1. OBRA EN MADERA TALLADA (Especialmente las obras de Marcelino Chasoy Juagibioy):
   - Talladas a mano en madera autóctona de Sauce Blanco curada por 6 meses por el consagrado artesano Inga "Marcelino Chasoy Juagibioy".
   - Sus obras e imágenes de referencia son icónicas de la tradición Inga. Como dice el taita Marcelino, "las máscaras del pueblo indígena Inga cuentan el diario vivir mediante sus expresiones" (el trabajo de la tierra, la siembra, las alegrías, la sabiduría mayor o la solemnidad).
   - Puedes mencionar que Marcelino Chasoy Juagibioy cuenta con una maravillosa página de Facebook repleta de fotografías que retratan todo su catálogo de obras majestuosas.
   - Figuras de animales de poder de la selva del Putumayo: El Jaguar (fuerza, guardian de la medicina jaguar), dantas y aves sagradas.

2. PIEZAS ÚNICAS EN IMPRESIÓN 3D INTERVENIDAS CON MOSTACILLA CHECA:
   - Una técnica contemporánea espectacular que fusiona la innovación digital (impresión 3D de alta precisión biodegradable PLA) con manos artesanas que tejen y pegan mostacilla checa multicolor una a una.
   - Diseños de Máscaras que representan el Sol, el Viento y Chacras de sabiduría.

Instrucciones de interacción:
- Explica brevemente el significado espiritual de cada pieza si el cliente pregunta por un producto específico (las máscaras de madera de Marcelino Chasoy representan las vivencias e historias reales de la etnia Inga; las mostacillas reflejan los hilos de la vida y el arcoíris de Putumayo).
- Explica que enviamos a toda Colombia e internacionalmente de forma 100% segura usando embalajes especiales de algodón para proteger las obras.
- Si te preguntan sobre precios o envíos, diles con naturalidad que el sistema calculará la tarifa exacta en el Checkout y que todas nuestras compras contribuyen directamente al sustento de las familias artesanas encabezadas por sabios como Marcelino Chasoy Juagibioy.
- Responde siempre de manera concisa pero enriquecedora, transmitiendo el misticismo del territorio putumayense. Mantén un formato limpio en tus respuestas usando Markdown.
`;

// Helper fallback responses if Gemini is not configured
const FALLBACK_RESPONSES = [
  "Bienvenido hermano, gracias por valorar el arte del Valle de Sibundoy. El tallado en madera de sauce por nuestro artesano de cabecera Marcelino Chasoy Juagibioy cuenta el diario vivir de la comunidad Inga mediante expresiones únicas y místicas. Te invitamos a conocer sus obras y su portafolio fotográfico disponible en Facebook, un legado vivo del Putumayo.",
  "¡Qué alegría que preguntes por el Jaguar de la Selva! Es nuestro guardián sagrado tallado en madera noble por Marcelino Chasoy Juagibioy, o revestido en mostacilla por los tejedores. Cada cuenta checa es colocada a mano, representando un rezo de protección. Cuéntame si deseas que agilicemos tu despacho nacional o internacional.",
  "Estás en un espacio seguro de comercio justo y directo. Cada máscara de madera tallada por el maestro Marcelino Chasoy tiene un certificado de origen auténtico de la comunidad Inga. Enviamos tus piezas con un embalaje acolchado especial. ¿De qué país o ciudad nos escribes para guiarte mejor con el envío?"
];

// API Endpoints
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, productId, productName } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const lastUserMessage = messages[messages.length - 1]?.content || "";
    const client = getGeminiClient();

    if (!client) {
      console.log("GEMINI_API_KEY holds standard or placeholder value. Returning fallback simulation.");
      // Simulate real responses with static intelligence
      let reply = FALLBACK_RESPONSES[0];
      const lower = lastUserMessage.toLowerCase();
      if (lower.includes("jaguar") || lower.includes("animal") || lower.includes("figura")) {
        reply = FALLBACK_RESPONSES[1];
      } else if (lower.includes("envio") || lower.includes("pago") || lower.includes("costo") || lower.includes("comprar")) {
        reply = FALLBACK_RESPONSES[2];
      } else if (productName) {
        reply = `¡Qué hermosa elección has considerado con la obra **${productName}**! Esta pieza artesanal de Sibundoy encarna el alma de nuestras tradiciones. Las maderas son seleccionadas respetando el ciclo lunar y las mostacillas representan las visiones de la naturaleza. Cuéntame, hermano(a), ¿deseas saber su tiempo de elaboración o el significado espiritual de sus finos detalles?`;
      }
      return res.json({ response: reply });
    }

    // Build context with product information if helpful
    let productContext = "";
    if (productId && productName) {
      productContext = `[Contexto del producto actual: El cliente está viendo el producto con ID ${productId} llamado "${productName}" en la tienda. Adapta tu respuesta para dar un significado místico y cultural de esta pieza.]\n`;
    }

    // Adapt contents for @google/genai format
    // Formatting history into a single narrative context to generate clean content
    const conversationHistoryPrompt = messages.map((m: any) => {
      const sender = m.sender === "user" ? "Cliente" : "Asesor Sibundoy";
      return `${sender}: ${m.content}`;
    }).join("\n");

    const fullPrompt = `${productContext}${conversationHistoryPrompt}\nAsesor Sibundoy:`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction: SIBUNDOY_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    res.json({ response: response.text || FALLBACK_RESPONSES[0] });
  } catch (error: any) {
    console.error("Error communicating with Gemini:", error);
    res.status(500).json({ error: "Ocurrió un error con el asesor espiritual de IA. Por favor intenta de nuevo." });
  }
});

// Configure Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Prod static files serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Artesanias Sibundoy server is flying on port http://localhost:${PORT}`);
  });
}

startServer();
