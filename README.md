# Finding the News

> **AI-Powered Real-Time News Verification & Fact-Checking Platform**

**Finding the News** is an advanced platform engineered to analyze, cross-examine, and verify online news claims against real-time multi-source evidence using artificial intelligence.

---

## 1. Project Goal & Overview

The primary objective of **Finding the News** is to combat fake news, misinformation, and viral rumors by retrieving live evidence from global web search engines, evaluating semantic intent, detecting logical contradictions, analyzing source credibility, and delivering transparent, evidence-backed truth verdicts.

### Key Highlights
- **Evidence-First AI Reasoning**: The AI engine reasoning is strictly grounded in live search evidence and extracted webpage passages (never model memory alone).
- **Multi-Modal Input Support**: Accepts raw text claims, URLs, PDF documents, DOCX files, PPTX presentations, TXT files, PNG/JPG images (with Pillow + Tesseract OCR), and Web Speech voice input.
- **Groq & Claude LLM Integration**: Powered by the official `groq` SDK (`llama-3.3-70b-versatile`) and Anthropic Claude 3.5 Sonnet (`claude-3-5-sonnet-20241022`) with structured heuristic fallback.
- **Prompt Injection Defense**: Untrusted search evidence and webpage passages are isolated inside XML boundary tags (`<untrusted_search_evidence>`) with strict prompt shields.
- **Conflict & Syndication Analysis**: Pairwise contradiction detection (`DIRECT_CONTRADICTION`, `NUMERICAL_CONFLICT`, `STATUS_CONFLICT`) and same-origin syndication deduplication.
- **Event & Timeline Intelligence**: Entity extraction (People, Orgs, Locations), discrete event status precision (`PROPOSED`, `ANNOUNCED`, `APPROVED`, `IMPLEMENTED`), and chronological timeline reconstruction.
- **Multi-User Security & Isolation**: JWT bearer authentication, PBKDF2 SHA-256 password hashing, user history isolation, and direct IDOR protection.

---

## 2. System Architecture

```text
 [ Web Browser / SPA Frontend ] (React 18 + Vite + TypeScript - Port 5173)
              │
          HTTP / REST (JWT Bearer Auth)
              │
              ▼
   [ FastAPI Backend Server ] (Python 3.12 / Port 8000)
              │
   ├── Core Config (Pydantic Settings + .env)
   ├── Routers (/api/v1/auth, /verify, /history, /events, /conflicts, /assistant)
   ├── Services
   │     ├── Multi-Provider Web Search (DuckDuckGo, Tavily, Serper, Mock)
   │     ├── SSRF-Protected Webpage Fetcher & Passage Retriever
   │     ├── File Parser & OCR Engine (Pillow + Tesseract OCR, pypdf, python-docx)
   │     ├── Groq AI Engine (llama-3.3-70b-versatile via official groq SDK)
   │     ├── Stance & Conflict Analysis Engine
   │     └── Event & Entity Timeline Engine
   └── Database (SQLAlchemy 2.0 ORM + Alembic + SQLite / PostgreSQL)
```

---

## 3. Tech Stack

### Frontend
- **Framework**: React 18 + Vite + `react-router-dom`
- **Language**: TypeScript
- **State Management**: React Context API (`AuthContext`)
- **Speech Recognition**: Web Speech API (`SpeechRecognition`)
- **Speech Synthesis**: Web SpeechSynthesis API (`window.speechSynthesis`)
- **Styling**: Tailwind CSS (Dark Cyber/AI visual theme, glassmorphism, soft glow)
- **Icons**: Lucide React
- **HTTP Client**: Native Fetch API

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **Server**: Uvicorn
- **AI Providers**: Groq SDK (`groq`), Anthropic Claude Messages API (`httpx`), Structured Heuristic Fallback
- **Database & ORM**: SQLAlchemy 2.0, Alembic, SQLite (`finding_the_news.db`) / PostgreSQL ready
- **Auth & Security**: PyJWT, Passlib (`pbkdf2_sha256`), OAuth2 Bearer, SSRF IP filtering
- **OCR Engine**: Pillow (`PIL`), Tesseract OCR (`pytesseract`)
- **Document Extractors**: `pypdf`, `python-docx`, `python-pptx`
- **Search Providers**: DuckDuckGo (`duckduckgo-search`), Tavily, Serper, Mock Fallback Provider
- **Validation**: Pydantic v2 & Pydantic Settings

---

## 4. Project Structure

```text
finding-the-news/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/         # REST API Route Handlers (auth, verify, history, assistant, etc.)
│   │   ├── core/               # Configuration & Security (config.py, security.py)
│   │   ├── db/                 # Database setup, SQLAlchemy Base & Models
│   │   ├── schemas/            # Pydantic Schemas & DTOs
│   │   ├── services/           # AI, Search, File, Conflict, Event & Repository Services
│   │   ├── utils/              # Helper utilities
│   │   └── main.py             # FastAPI App Entrypoint & Middleware
│   ├── tests/                  # Pytest Unit & Integration Test Suite (61 tests)
│   ├── requirements.txt        # Backend dependencies
│   ├── .env.example            # Environment template (NO secrets)
│   └── finding_the_news.db     # Local SQLite database (ignored by git)
├── docs/
│   └── architecture.md         # Architecture documentation
├── frontend/
│   ├── src/
│   │   ├── components/         # React UI Components (VerdictBadge, SourceGraph, EventTimeline, etc.)
│   │   ├── context/            # AuthContext Provider
│   │   ├── pages/              # SPA Views (Home, Verify, History, Login, Register, Privacy, About)
│   │   ├── services/           # Frontend API client
│   │   └── App.tsx             # Root Application Router
│   ├── package.json            # Node.js dependencies
│   └── vite.config.ts          # Vite build settings
├── Finding_The_News_Project_Overview.pdf # Executive PDF overview report
├── README.md                   # Root documentation
└── .gitignore                  # Git ignore rules
```

---

## 5. Prerequisites

Before running the application locally, ensure you have:
1. **Python**: Python 3.10+ (Python 3.12 recommended)
2. **Node.js**: Node.js 18+ and `npm`
3. **Tesseract OCR** *(Optional for image OCR)*: Install Tesseract on your OS if processing scanned images.

---

## 6. Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/finding-the-news.git
cd finding-the-news
```

### 2. Backend Setup
```bash
cd backend
python -m venv .venv

# On Windows:
.venv\Scripts\activate

# On Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
```

### 3. Environment Configuration
Copy `.env.example` to `.env` in the `backend/` directory:
```bash
cp .env.example .env
```

Edit `backend/.env`:
```env
APP_NAME="finding-the-news"
APP_VERSION="1.0.0"
API_V1_STR="/api/v1"
FRONTEND_URL="http://localhost:5173"
ENVIRONMENT="development"

# Database Configuration
DATABASE_URL="sqlite:///./finding_the_news.db"

# JWT Authentication
JWT_SECRET_KEY="generate-a-strong-secret-key-for-production"
JWT_ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# AI & Groq API Configuration
AI_PROVIDER="groq"
GROQ_API_KEY="your-groq-api-key-here"
GROQ_MODEL="llama-3.3-70b-versatile"

# Search Provider Settings
SEARCH_PROVIDER="ddg"
SEARCH_API_KEY=""
```

### 4. Frontend Setup
```bash
cd ../frontend
npm install
```

---

## 7. Running the Application

### Start Backend Server
From `backend/`:
```bash
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
* Backend REST API will be active at: `http://localhost:8000`
* Swagger Interactive API Docs available at: `http://localhost:8000/docs`

### Start Frontend Server
From `frontend/`:
```bash
npm run dev
```
* Frontend SPA will be active at: `http://localhost:5173`

---

## 8. Verdict Definitions & Methodology

The verification engine synthesizes truth scores strictly from live evidence:

- 🟢 **REAL**: Reliable search evidence directly supports the central claim with zero significant contradiction.
- 🔴 **FAKE**: Reliable search evidence directly contradicts the central claim or disproves it.
- 🟡 **MISLEADING**: The claim contains true elements but omits critical context, exaggerates details, or distorts timelines.
- ⚪ **UNVERIFIED**: Evidence is insufficient, weak, or conflicting without resolution *(0 search sources yields UNVERIFIED, never FAKE)*.

---

## 9. Key REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Server health diagnostic check |
| `POST` | `/api/v1/auth/register` | Register new user account |
| `POST` | `/api/v1/auth/login` | Authenticate user & return JWT Bearer token |
| `GET` | `/api/v1/auth/me` | Fetch authenticated user profile |
| `POST` | `/api/v1/verify` | Full real-time text claim verification pipeline |
| `POST` | `/api/v1/verify/file` | File upload (PDF/DOCX/PPTX/Image) + OCR + Verification |
| `POST` | `/api/v1/sources/extract` | Webpage content & passage extraction (SSRF shielded) |
| `POST` | `/api/v1/verify/conflicts` | Pairwise contradiction & source consensus analysis |
| `POST` | `/api/v1/verify/events` | Named entity extraction & event timeline reconstruction |
| `POST` | `/api/v1/assistant/ask` | Grounded follow-up Q&A for two-way Voice Assistant |
| `GET` | `/api/v1/history` | List authenticated user's verification history (user-isolated) |
| `GET` | `/api/v1/history/{id}` | Get specific verification record details (IDOR protected) |
| `DELETE`| `/api/v1/history/{id}` | Delete specific verification record (IDOR protected) |

---

## 10. Automated Testing

Run the complete backend test suite using `pytest`:

From `backend/`:
```bash
.venv\Scripts\pytest.exe
```

All 61 test cases cover:
- Health diagnostics
- Auth registration, login, JWT validation & password hashing
- User history isolation & IDOR protection
- Groq AI SDK initialization & fallback logic
- Search query synthesis & multi-provider fallback
- SSRF security protection (blocking localhost, internal IP ranges)
- OCR & document text parsing
- Pairwise conflict classification
- Entity extraction & event timeline reconstruction

---

## 11. Security & Privacy Guarantees

1. **Zero Secret Leakage**: No API keys or JWT secrets are exposed to the client or committed to git repository.
2. **SSRF Shielding**: Web fetchers block internal IP ranges (`127.0.0.1`, `localhost`, `0.0.0.0`, `10.x`, `172.16-31.x`, `192.168.x`, `169.254.x`).
3. **IDOR Protection**: Verification history is strictly isolated by `user_id`. Unauthorized cross-user requests return `404 Not Found`.
4. **Transient Voice Processing**: Voice dictation audio is processed in browser memory and never stored on disk.
5. **Auto-Deleted Uploads**: Uploaded files are cleaned up immediately after text extraction.

---

## 12. GitHub Repository Setup

To push this repository to GitHub:

```bash
git init
git add .
git commit -m "Initial production release - Finding the News"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/finding-the-news.git
git push -u origin main
```

*(Note: `.env` and `*.db` files are automatically excluded by `.gitignore` to guarantee secret safety).*

---

## 13. License

This project is open-source and available under the [MIT License](LICENSE).
