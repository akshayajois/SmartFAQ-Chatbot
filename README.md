# SmartFAQ – AI-Powered FAQ Chatbot

A full-stack educational FAQ chatbot built for the **CodeAlpha Artificial Intelligence Internship — Task 2: Chatbot for FAQs**.

SmartFAQ answers student and parent questions for **Greenfield Institute of Technology & Sciences** using deterministic Natural Language Processing—**no generative LLM is used**. Every response comes strictly from a verified 40-item FAQ dataset matched via text preprocessing, TF-IDF vectorization, and cosine similarity.

## Deployment Architecture

| Layer | Platform | Purpose |
| ----- | -------- | ------- |
| **Source Code** | GitHub | Version control and automatic deploy triggers |
| **Frontend** | Vercel | Static React + Vite site (`dist/`) |
| **Backend** | Render | Express REST API + Natural NLP engine (`dist-server/server.js`) |

## Key Features

- **Genuine NLP Matching (`natural`)**: Lowercasing, punctuation cleaning, tokenization (`WordTokenizer`), English + conversational stop-word removal, domain synonym normalization, and Porter stemming (`PorterStemmer`).
- **TF-IDF & Cosine Similarity**: Corpus IDF weights computed via `natural.TfIdf`, paired with normalized TF-IDF vectors and cosine similarity ranking across all 40 FAQs.
- **Configurable Threshold & Fallback**: Set `SIMILARITY_THRESHOLD` in the environment (default `0.22`) or adjust it live in the chatbot sidebar. Queries below threshold return a friendly fallback message with close suggestions.
- **Inspectable NLP Pipeline**: Expand **"View NLP match"** beneath any bot reply to inspect filtered tokens, Porter stems, cosine similarity scores, and the top 3 matching candidates.
- **Complete Educational Dataset**: 40 realistic FAQs across 10 categories—Admissions, Courses, Fees, Scholarships, Examinations, Faculty, Placements, College Timings, Online Classes, and Contact Information.
- **Secure Cross-Origin API**: Strict Express CORS allowlist configured via `CORS_ORIGIN` (no wildcard `*`) plus `VITE_API_BASE_URL` support on the frontend.

## Project Structure

```text
├── server/
│   ├── faqs.ts              # 40-item FAQ dataset across 10 campus categories
│   └── nlp.ts               # Natural NLP preprocessing, TF-IDF & cosine similarity engine
├── server.ts                # Express REST API server + CORS + Vite/static handling
├── src/
│   ├── api/
│   │   └── smartFaqApi.ts   # Typed API client supporting VITE_API_BASE_URL
│   ├── components/
│   │   ├── ChatbotPage.tsx  # Conversational interface, history, threshold slider, NLP inspector
│   │   ├── Footer.tsx       # Institutional footer and attribution
│   │   ├── HomePage.tsx     # Hero, features, how it works, searchable FAQ library
│   │   ├── Logo.tsx         # SmartFAQ wordmark and SVG mark
│   │   └── Navbar.tsx       # Responsive top navigation bar
│   ├── types/
│   │   └── faq.ts           # Shared TypeScript interfaces
│   ├── App.tsx              # View routing and FAQ data loading
│   ├── index.css            # Tailwind v4 theme tokens and subtle animations
│   ├── main.tsx             # React entry point
│   └── vite-env.d.ts        # Vite env variable type declarations
├── .env.example             # Environment variable template
├── render.yaml              # Render blueprint for backend deployment
├── vercel.json              # Vercel config for static Vite frontend deployment
├── package.json             # Dependencies and build/start scripts
└── README.md                # Local setup and step-by-step deployment guide
```

## REST API Endpoints

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/health` | Returns API health, loaded FAQ count, category count, and active similarity threshold. |
| `GET` | `/api/faqs` | Returns FAQs with optional `?category=` and `?search=` query filters and input validation. |
| `POST` | `/api/chat` | Accepts `{ "question": "...", "threshold": 0.22 }` (threshold optional) and returns the best matched FAQ answer, cosine similarity score, suggestions, and NLP debug tokens. |

## Environment Variables

| Variable | Where Used | Default | Example |
| -------- | ---------- | ------- | ------- |
| `PORT` | Backend (Render / local) | `3000` | Injected automatically by Render |
| `NODE_ENV` | Backend (Render) | `development` | `production` |
| `SIMILARITY_THRESHOLD` | Backend (Render / local) | `0.22` | `0.22` (valid range: `0.05`–`0.95`) |
| `CORS_ORIGIN` | Backend (Render) | Local dev origins in dev only | `https://your-smartfaq.vercel.app` *(comma-separate multiple origins)* |
| `VITE_API_BASE_URL` | Frontend (Vercel) | Empty (uses local relative `/api/*`) | `https://smartfaq-backend.onrender.com` *(no trailing slash needed)* |

## Running Locally

1. **Install dependencies** (Node.js 20+ recommended):
   ```bash
   npm install
   ```

2. **Optional environment file**:
   Copy `.env.example` to `.env`. Leave `VITE_API_BASE_URL=""` for local development so the frontend calls the local Express server directly.

3. **Start development server** (frontend + backend together on port `3000`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. **Type-check and build both frontend and backend**:
   ```bash
   npm run lint
   npm run build
   NODE_ENV=production npm start
   ```

---

## Step-by-Step Deployment Guide (GitHub + Render + Vercel)

### Step 1: Upload the Project to GitHub

1. Create a new empty repository on [GitHub](https://github.com/new) (for example, `smartfaq-chatbot`). Do **not** initialize it with a README if you already have this project locally.
2. In your project folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SmartFAQ deployment-ready"
   git branch -M main
   git remote add origin https://github.com/<your-username>/smartfaq-chatbot.git
   git push -u origin main
   ```
3. Confirm that `.env`, `node_modules/`, `dist/`, and `dist-server/` are **not** visible in GitHub (`.gitignore` excludes them automatically).

---

### Step 2: Deploy the Backend on Render

1. Sign in to [Render](https://render.com) and click **New → Web Service**.
2. Connect your GitHub account and select your `smartfaq-chatbot` repository.
3. Configure the service settings:
   - **Name:** `smartfaq-backend`
   - **Runtime:** `Node`
   - **Branch:** `main`
   - **Root Directory:** *(leave blank)*
   - **Build Command:** `npm install --include=dev && npm run build:server`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Open **Environment Variables** and add:
   - `NODE_ENV` = `production`
   - `SIMILARITY_THRESHOLD` = `0.22`
   - `CORS_ORIGIN` = `http://localhost:5173` *(temporary placeholder — you will update this to your real Vercel URL in Step 4)*
5. Click **Create Web Service** and wait for the build to finish.
6. Copy your live Render backend URL (for example: `https://smartfaq-backend.onrender.com`).

*(Note: A `render.yaml` Blueprint is also included if you prefer deploying via Render Blueprints.)*

> **Important:** The backend compiles TypeScript to plain JavaScript (`dist-server/server.js`) using `esbuild`, so it runs smoothly on Render without needing experimental Node.js TypeScript flags.

---

### Step 3: Deploy the Frontend on Vercel

1. Sign in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import your `smartfaq-chatbot` GitHub repository.
3. Verify the build settings (pre-filled by `vercel.json`):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build:client`
   - **Output Directory:** `dist`
4. Expand **Environment Variables** and add:
   - **Name:** `VITE_API_BASE_URL`
   - **Value:** Your Render backend URL (for example, `https://smartfaq-backend.onrender.com` — **do not** include `/api` at the end)
5. Click **Deploy**.
6. Once complete, copy your live Vercel frontend URL (for example: `https://smartfaq-chatbot.vercel.app`).

---

### Step 4: Connect Frontend and Backend (CORS Setup)

1. Go back to your **Render** dashboard → open `smartfaq-backend` → **Environment**.
2. Update `CORS_ORIGIN` to match your exact Vercel URL:
   ```text
   https://smartfaq-chatbot.vercel.app
   ```
   - Do **not** include a trailing slash (`/`).
   - If you also want to test a custom domain or Vercel preview URL, separate them with commas:
     ```text
     https://smartfaq-chatbot.vercel.app,https://www.yourdomain.com
     ```
3. Click **Save Changes** — Render will automatically redeploy the backend with the updated CORS allowlist.

---

### Step 5: Test the Deployed Chatbot

1. **Test the Render backend directly:**
   Open `https://<your-render-url>/api/health` in your browser. You should see JSON with `"status": "ok"`, `"faqCount": 40`, and `"categoryCount": 10`.
2. **Test the Vercel frontend:**
   Open your Vercel URL (`https://<your-vercel-url>`).
   - Scroll to **Explore the FAQ dataset** and verify all 40 FAQs load from Render (no error banner).
   - Refresh the page (`F5`) on both Home and Chatbot views (`#chat`) to verify routing works cleanly.
3. **Test NLP matching in the Chatbot:**
   - Click **Start Chatting** and ask: `Can I pay my college fees in installments?` → Should return the installment fee FAQ answer with a high cosine similarity score.
   - Click **View NLP match** beneath the reply to inspect tokens, stems, and top 3 candidate scores.
   - Test an off-topic question like `How do I bake a chocolate cake?` → Should return the friendly fallback message with starter suggestions.
   - Adjust the **Similarity Threshold** slider up to `0.60` and test a short query like `college location` → Should trigger the fallback response.
   - Open browser DevTools (`Network` tab) and confirm requests go to `https://<your-render-url>/api/...` with `200 OK` and no CORS errors.
   - *(Note: On Render's free tier, the backend may sleep after inactivity; the first request after sleep can take ~30–50 seconds to wake up.)*
