import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "demo-key"
});

export interface ProductData {
  issuer?: string;
  underlying?: string;
  duration?: string;
  rate?: string;
  barrier?: string;
  paymentMode?: string;
  description?: string;
}

export interface GeneratedReport {
  rapport: string;
  points_a_verifier: string[];
}

export async function generateReport(productData: ProductData): Promise<GeneratedReport> {
  const prompt = `Tu es un expert en rédaction de rapports réglementaires sur les produits structurés pour un cabinet de gestion de patrimoine français.

Voici les informations saisies par l'utilisateur :
- Émetteur : ${productData.issuer || 'Non spécifié'}
- Sous-jacent : ${productData.underlying || 'Non spécifié'}
- Durée : ${productData.duration || 'Non spécifiée'}
- Barrière : ${productData.barrier || 'Non spécifiée'}
- Taux / coupon : ${productData.rate || 'Non spécifié'}
- Mode de paiement : ${productData.paymentMode || 'Non spécifié'}
- Description libre : ${productData.description || 'Non spécifiée'}

Ta mission :
1. Génère un rapport structuré avec ces sections :
   - Introduction
   - Caractéristiques techniques
   - Scénarios de marché (optimiste, neutre, pessimiste)
   - Risques et avertissements
   - Disclaimer AMF type

2. Mets en évidence dans ton texte (par des crochets []) les éléments critiques que l'utilisateur doit vérifier.

3. Sois fidèle au style professionnel des rapports d'adéquation financiers.

4. Donne un JSON résumé des points clés à vérifier.

Réponds uniquement en JSON avec ce format exact :
{
  "rapport": "...",
  "points_a_verifier": [
    "Point 1",
    "Point 2"
  ]
}`;

  try {
    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Tu es un expert en produits structurés et génération de rapports d'adéquation. Réponds uniquement en JSON valide."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      rapport: result.rapport || "Erreur lors de la génération du rapport.",
      points_a_verifier: result.points_a_verifier || []
    };
  } catch (error) {
    console.error("Error generating report:", error);
    throw new Error("Failed to generate report: " + (error as Error).message);
  }
}

export async function parseProductDescription(description: string): Promise<Partial<ProductData>> {
  const prompt = `Analyse cette description de produit structuré et extrait les informations suivantes :

Description : "${description}"

Extrait et structure les informations suivantes si elles sont présentes :
- issuer (émetteur)
- underlying (sous-jacent)
- duration (durée)
- rate (taux/coupon)
- barrier (barrière)
- paymentMode (mode de paiement)

Réponds en JSON avec uniquement les champs trouvés :
{
  "issuer": "...",
  "underlying": "...",
  "duration": "...",
  "rate": "...",
  "barrier": "...",
  "paymentMode": "..."
}`;

  try {
    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  } catch (error) {
    console.error("Error parsing product description:", error);
    return {};
  }
}
