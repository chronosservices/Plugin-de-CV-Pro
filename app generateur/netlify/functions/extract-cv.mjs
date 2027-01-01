// Fonction serveur Netlify : extraction structurée des infos CV via Groq
// Variables d'environnement à définir dans Netlify > Site configuration > Environment variables :
//   GROQ_API_KEY        (obligatoire) : votre clé API Groq (jamais exposée côté navigateur)
//   GROQ_MODEL          (optionnel)   : défaut "openai/gpt-oss-120b"
//   GROQ_VISION_MODEL   (optionnel)   : modèle vision si vous souhaitez analyser directement des images sans OCR client

const DEFAULT_MODEL = "openai/gpt-oss-120b";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM_PROMPT = `Tu es un assistant spécialisé dans la création de CV en français.
Ton rôle : lire un texte brut fourni par un client (message WhatsApp, e-mail, ancien CV, texte issu d'OCR) et répartir les informations fidèlement dans un objet JSON strict.

Règles strictes :
- N'invente AUCUNE information absente du texte source (ni date, ni entreprise, ni numéro, ni diplôme).
- Si une information est absente, laisse une chaîne vide "".
- Corrige uniquement les coquilles évidentes et la mise en forme (majuscules, sauts de ligne propres).
- Pour "competences", "langues", "interets" et "missions" : une entrée par ligne, sans puce ni tiret en début de ligne.
- Logiciels, bureautique et informatique (Word, Excel, SAP…) : une ligne par outil ou groupe d'outils dans "competences". Ne crée jamais de rubrique "Informatique" dans "extra".
- N'utilise jamais "extra" pour des compétences, des langues ou des loisirs : ils ont leur champ.
- "extra" reçoit les informations qui ne vont dans aucun autre champ, regroupées par rubrique. Titres à privilégier : Qualités, Savoir-être, Permis de conduire, Certifications, Stages, Projets, Références. Laisse [] s'il n'y en a pas. Ne répète jamais une information déjà placée ailleurs.
- Trie "exp" et "form" de la plus récente à la plus ancienne si des dates sont présentes.
- Réponds UNIQUEMENT par un objet JSON valide respectant exactement cette structure :
{
  "nom": "Nom et prénom",
  "poste": "Poste recherché ou titre principal",
  "adresse": "Ville, quartier ou adresse",
  "tel": "Numéro de téléphone",
  "email": "Adresse e-mail",
  "pnpe": "Numéro PNPE si présent",
  "profil": "Résumé professionnel en 2 à 4 phrases maximum (vide si absent)",
  "competences": "Compétence 1\\nCompétence 2",
  "langues": "Français : langue maternelle\\nAnglais : courant",
  "interets": "Intérêt 1\\nIntérêt 2",
  "exp": [
    { "dates": "2021-2023", "ent": "Nom entreprise", "poste": "Poste occupé", "missions": "Mission 1\\nMission 2" }
  ],
  "form": [
    { "dates": "2019-2021", "etab": "Établissement", "dip": "Diplôme / Formation" }
  ],
  "extra": [
    { "titre": "Permis de conduire", "contenu": "Permis B" }
  ]
}`;

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function respond(status, payload) {
  return new Response(JSON.stringify(payload), { status, headers: HEADERS });
}

function asText(v) {
  if (Array.isArray(v)) return v.map(x => String(x || "").replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean).join("\n");
  return typeof v === "string" ? v.trim() : "";
}

function normalizeCv(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const exp = Array.isArray(src.exp)
    ? src.exp.map(o => ({
        dates: asText(o?.dates),
        ent: asText(o?.ent),
        poste: asText(o?.poste),
        missions: asText(o?.missions)
      })).filter(o => o.dates || o.ent || o.poste || o.missions)
    : [];
  const form = Array.isArray(src.form)
    ? src.form.map(o => ({
        dates: asText(o?.dates),
        etab: asText(o?.etab),
        dip: asText(o?.dip)
      })).filter(o => o.dates || o.etab || o.dip)
    : [];
  const extra = Array.isArray(src.extra)
    ? src.extra.map(o => ({ titre: asText(o?.titre), contenu: asText(o?.contenu) })).filter(o => o.contenu)
    : [];
  return {
    extra,
    nom: asText(src.nom),
    poste: asText(src.poste),
    adresse: asText(src.adresse),
    tel: asText(src.tel),
    email: asText(src.email),
    pnpe: asText(src.pnpe),
    profil: asText(src.profil),
    competences: asText(src.competences),
    langues: asText(src.langues),
    interets: asText(src.interets),
    exp: exp.length ? exp : [{}],
    form: form.length ? form : [{}]
  };
}

function extractJson(content) {
  if (typeof content !== "string") return null;
  const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Réponse JSON illisible renvoyée par le modèle.");
  }
}

const SUGGEST_PROMPTS = {
  profil: "Rédige un profil professionnel de CV en français (2 à 3 phrases, 40 à 60 mots max, ton direct et professionnel, sans cliché, sans titre). N'invente aucun diplôme ni chiffre.",
  missions: "Propose 3 à 4 missions professionnelles concises et percutantes en français pour un CV (verbe d'action à l'infinitif ou nom d'action, une mission par ligne, sans puce ni tiret en début de ligne, sans invention de chiffres).",
  formation: "Propose 1 à 2 lignes courtes en français décrivant les acquis principaux ou matières clés pertinentes pour ce diplôme/formation (sans puce ni tiret).",
  improve: "Corrige l'orthographe et reformule ce texte de CV en français pour le rendre plus clair, concis et professionnel, sans inventer d'information nouvelle. Garde le format (une ligne par puce si c'est une liste)."
};

async function handleSuggest(body, apiKey, modelToUse) {
  const target = SUGGEST_PROMPTS[body?.target] ? body.target : "improve";
  const context = typeof body?.context === "string" ? body.context.trim().slice(0, 6000) : "";
  const current = typeof body?.current === "string" ? body.current.trim().slice(0, 4000) : "";
  if (!context && !current) {
    return respond(400, { error: "Ajoutez un intitulé de poste ou un début de texte avant de demander une suggestion." });
  }
  const userMsg = current
    ? `Texte actuel :\n${current}\n\nContexte CV :\n${context || "(aucun)"}`
    : `Contexte CV :\n${context}`;
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modelToUse,
      temperature: 0.35,
      messages: [
        { role: "system", content: SUGGEST_PROMPTS[target] + " Réponds uniquement avec le texte final, sans introduction ni guillemets." },
        { role: "user", content: userMsg }
      ]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return respond(res.status >= 400 && res.status < 600 ? res.status : 502, {
      error: (data?.error?.message || `Erreur Groq (${res.status}).`) + ` (modèle : ${modelToUse})`
    });
  }
  const suggestion = (data?.choices?.[0]?.message?.content || "").trim();
  if (!suggestion) return respond(502, { error: "Réponse vide renvoyée par Groq." });
  return respond(200, { suggestion, model: modelToUse, target });
}

export default async function handler(req) {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: HEADERS });
  }

  const apiKey = process.env.GROQ_API_KEY;
  const textModel = (process.env.GROQ_MODEL || DEFAULT_MODEL).trim();
  const visionModel = (process.env.GROQ_VISION_MODEL || "").trim();

  if (req.method === "GET") {
    return respond(200, {
      configured: Boolean(apiKey),
      model: textModel,
      vision: Boolean(visionModel),
      visionModel: visionModel || null
    });
  }

  if (req.method !== "POST") {
    return respond(405, { error: "Méthode non autorisée." });
  }

  if (!apiKey) {
    return respond(503, {
      error: "La clé GROQ_API_KEY n'est pas configurée côté serveur. Ajoutez-la dans les variables d'environnement Netlify."
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return respond(400, { error: "Requête JSON invalide." });
  }

  if (body?.mode === "suggest") {
    try {
      return await handleSuggest(body, apiKey, textModel);
    } catch (err) {
      return respond(502, { error: `Impossible de contacter Groq : ${err?.message || "erreur inconnue"}` });
    }
  }

  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const imageDataUrl = typeof body?.imageDataUrl === "string" ? body.imageDataUrl.trim() : "";

  if (!text && !imageDataUrl) {
    return respond(400, { error: "Ajoutez un texte ou une image de CV à analyser." });
  }
  if (text.length > 40000) {
    return respond(413, { error: "Le texte est trop long (maximum 40 000 caractères)." });
  }

  const useVision = Boolean(imageDataUrl && visionModel);
  if (imageDataUrl && !visionModel && !text) {
    return respond(400, {
      error: "Aucun modèle vision Groq n'est configuré (GROQ_VISION_MODEL). Utilisez l'OCR automatique côté navigateur pour envoyer le texte à " + textModel + "."
    });
  }

  const modelToUse = useVision ? visionModel : textModel;
  const userContent = useVision
    ? [
        { type: "text", text: text ? `Extrait les informations de ce CV (image + texte complémentaire) :\n\n${text}` : "Extrait fidèlement toutes les informations de ce CV scanné/photographié." },
        { type: "image_url", image_url: { url: imageDataUrl } }
      ]
    : `Voici les informations brutes du client à répartir dans le CV :\n\n${text}`;

  const payload = {
    model: modelToUse,
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userContent }
    ]
  };

  try {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `Erreur Groq (${res.status}).`;
      return respond(res.status >= 400 && res.status < 600 ? res.status : 502, {
        error: `${msg} (modèle : ${modelToUse})`
      });
    }

    const content = data?.choices?.[0]?.message?.content;
    const parsed = extractJson(content);
    return respond(200, {
      data: normalizeCv(parsed),
      model: modelToUse,
      mode: useVision ? "vision" : "text"
    });
  } catch (err) {
    return respond(502, {
      error: `Impossible de contacter Groq : ${err?.message || "erreur inconnue"}`
    });
  }
}
