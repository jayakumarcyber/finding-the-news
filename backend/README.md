# Finding the News — Backend Service

FastAPI service powering the **Finding the News** real-time verification backend.

## Structure

```text
backend/app/
├── api/
│   └── routes/       # Endpoint handlers (health.py)
├── core/             # Configuration settings (config.py)
├── models/           # Data persistence models (future phases)
├── schemas/          # Data validation schemas (health.py)
├── services/         # Business logic
├── utils/            # Shared utilities
└── main.py           # Entry point and CORS setup
```

## Running locally

```bash
python -m venv .venv
# Activate venv
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

## API Endpoints

- `GET /` — API root status.
- `GET /api/v1/health` — System health diagnostic.

## AI Engines & Groq API Integration

The system supports real-time verification and two-way voice assistant Q&A powered by Groq Llama 3 models or Anthropic Claude:

```env
# AI Provider options: 'groq', 'anthropic', 'heuristic'
AI_PROVIDER="groq"
GROQ_API_KEY="gsk_..."
GROQ_MODEL="llama-3.3-70b-versatile"
```
Get a free Groq API key at [https://console.groq.com/](https://console.groq.com/).
