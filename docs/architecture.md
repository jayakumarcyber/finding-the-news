# Architecture Overview — Finding the News

## System Architecture

Finding the News follows a decoupled micro-architecture:

```
[ Web Browser / Client ]
         │
    HTTP / JSON (REST)
         │
         ▼
[ React + Vite + TypeScript Frontend ] (Port 5173)
         │
    Fetch API Service Client (/api/v1/*)
         │
         ▼
[ FastAPI Python Backend Server ] (Port 8000)
         │
   ├── Core Config (Pydantic Settings)
   ├── Routers (/api/v1/health)
   └── Services (Modular for future AI/Search pipelines)
```

## Modular System Extensions (Future Phases)

- **Search Pipeline:** Integrates real-time search providers.
- **Evidence Extraction:** Normalizes text content and calculates stance metrics.
- **Verdict Engine:** Synthesizes source weight, semantic stance, and conflict signals into actionable truth scores.
