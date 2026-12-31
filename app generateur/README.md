# Créateur de CV — Test 2 (Netlify + 2 modèles + Groq)

Application web prête pour Netlify permettant de :
- choisir entre **2 modèles originaux** :
  - **Modèle 1 — Bleu** (`templates/modele_1_bleu.docx`) : export **PDF + Word (.docx)**
  - **Modèle 2 — Vert olive** (`templates/modele_2_olive.pptx`) : export **PDF + PowerPoint (.pptx)**
- **importer les infos du client** (texte collé, `.txt`, `.pdf`, `.docx`, `.pptx`, **photo/scan via OCR français**) ;
- répartir automatiquement les infos via **Groq** (`openai/gpt-oss-120b` par défaut, clé strictement côté serveur) ;
- vérifier dans le formulaire et voir l'**aperçu A4 en direct** (même moteur de rendu que le PDF).

## Structure
- `index.html` — interface complète, aperçu SVG, export PDF / Word / PowerPoint, import client
- `js/mise-en-page.js` — ordre des rubriques, pages « suite », courtes rubriques
- `js/templates-b64.js` — modèles Word et PowerPoint embarqués (fonctionne aussi sans serveur)
- `templates/` — copies de vos fichiers `.docx` et `.pptx` d'origine
- `netlify/functions/extract-cv.mjs` — fonction serveur Groq (clé API invisible côté client)
- `netlify.toml` — configuration Netlify
- `Créateur de CV - bêta.html` — votre bêta d'origine conservée intacte

## Mise en page (`js/mise-en-page.js`)
- **Ordre des rubriques** : étape « Autres rubriques », boutons ↑ ↓. Chaque rubrique se déplace dans sa colonne.
- **Texte trop long** : la taille baisse d'abord (80 % au minimum), puis la fin est reportée sur une page « suite ».
- **Courtes rubriques** (6 lignes au plus) : placées en première page s'il reste de la place.
- **Import IA** : les informations hors des champs habituels arrivent dans les rubriques supplémentaires.

## Déploiement sur Netlify
1. Créez un site Netlify depuis ce dossier (ou dépôt Git).
2. Aucune commande de build nécessaire (`publish = "."`).
3. Dans **Site configuration → Environment variables**, ajoutez :
   - `GROQ_API_KEY` : votre clé API Groq
   - `GROQ_MODEL` *(optionnel)* : `openai/gpt-oss-120b` (valeur par défaut)
   - `GROQ_VISION_MODEL` *(optionnel)* : uniquement si vous souhaitez activer un modèle vision Groq au lieu de l'OCR client (les modèles Llama 4 Scout/Maverick ayant été retirés de Groq, l'application utilise par défaut **Tesseract OCR français côté navigateur** puis envoie le texte extrait à `openai/gpt-oss-120b`).

## Tester en local
- **Sans IA** : ouvrez simplement `index.html` dans votre navigateur. L'aperçu, le formulaire, l'OCR/PDF/DOCX, le PDF, le Word et le PowerPoint fonctionnent directement.
- **Avec la fonction IA Groq** : lancez `netlify dev` dans ce dossier avec un fichier `.env` contenant `GROQ_API_KEY=...`.
