import re
import logging
from typing import List, Dict, Any, Optional, Tuple
from app.schemas.event_intelligence import (
    EventIntelligenceResult,
    Entity,
    TimelineEvent,
    EventRelationship,
    EntityType,
    EventType,
    EventStatus,
)

logger = logging.getLogger("finding_the_news.event_service")


class EventIntelligenceService:
    """Core Service for entity extraction, temporal normalization, and timeline reconstruction."""

    KNOWN_ORGANIZATIONS = {
        "nasa": ("NASA", "ORGANIZATION"),
        "who": ("World Health Organization", "GOVERNMENT_BODY"),
        "isro": ("ISRO", "GOVERNMENT_BODY"),
        "bbc": ("BBC News", "ORGANIZATION"),
        "reuters": ("Reuters", "ORGANIZATION"),
        "alt news": ("Alt News", "ORGANIZATION"),
        "government of india": ("Government of India", "GOVERNMENT_BODY"),
        "ministry of information": ("Ministry of Information and Broadcasting", "GOVERNMENT_BODY"),
    }

    KNOWN_PLATFORMS = ["instagram", "twitter", "facebook", "tiktok", "youtube", "whatsapp"]

    @classmethod
    def analyze_event_intelligence(
        cls, claim: str, sources: List[Dict[str, Any]]
    ) -> EventIntelligenceResult:
        """Main entry point for extracting entities, events, and building timeline."""
        
        # Collect full text corpus from claim + snippets + extracted passages
        corpus = claim + " "
        evidence_ref_map: Dict[str, str] = {}

        for idx, src in enumerate(sources, 1):
            pub = src.get("publisher") or f"Source-{idx}"
            ref_id = f"{pub}"
            snippet = src.get("snippet", "")
            title = src.get("title", "")
            corpus += f" {title} {snippet}"
            evidence_ref_map[ref_id] = src.get("url", "")

            passages = src.get("evidence_passages", [])
            for p in passages:
                p_text = p.get("passage", "") if isinstance(p, dict) else getattr(p, "passage", "")
                corpus += f" {p_text}"

        # Step 1: Extract & Normalize Entities
        entities = cls._extract_entities(claim, corpus, sources)

        # Step 2: Extract Discrete Timeline Events & Temporal Dates
        events = cls._extract_timeline_events(claim, sources)

        # Step 3: Reconstruct Chronological Timeline
        timeline = cls._reconstruct_timeline(events)

        # Step 4: Extract Relationships
        relationships = cls._extract_relationships(events)

        summary = f"Extracted {len(entities)} entity(ies) and reconstructed {len(timeline)} timeline event(s) grounded in source evidence."

        return EventIntelligenceResult(
            entities=entities,
            events=events,
            timeline=timeline,
            relationships=relationships,
            summary=summary,
        )

    @classmethod
    def _extract_entities(
        cls, claim: str, corpus: str, sources: List[Dict[str, Any]]
    ) -> List[Entity]:
        """Extracts and normalizes entities grounded in evidence."""
        entities: List[Entity] = []
        seen_names = set()

        # 1. Platform Entities
        corpus_lower = corpus.lower()
        for p in cls.KNOWN_PLATFORMS:
            if p in corpus_lower and p not in seen_names:
                seen_names.add(p)
                entities.append(
                    Entity(
                        id=f"ent-plat-{len(entities)+1}",
                        name=p.capitalize(),
                        type="PLATFORM",
                        normalized_name=p.capitalize(),
                        confidence=0.95,
                        evidence_refs=[s.get("url", "") for s in sources[:2] if s.get("url")],
                    )
                )

        # 2. Known Organization Entities
        for key, (norm_name, ent_type) in cls.KNOWN_ORGANIZATIONS.items():
            if key in corpus_lower and norm_name.lower() not in seen_names:
                seen_names.add(norm_name.lower())
                entities.append(
                    Entity(
                        id=f"ent-org-{len(entities)+1}",
                        name=norm_name,
                        type=ent_type,  # type: ignore
                        normalized_name=norm_name,
                        confidence=0.9,
                        evidence_refs=[s.get("url", "") for s in sources[:2] if s.get("url")],
                    )
                )

        # 3. Location Entities
        locations = ["India", "United States", "US", "New Delhi", "Washington", "London", "China"]
        for loc in locations:
            if loc.lower() in corpus_lower and loc.lower() not in seen_names:
                seen_names.add(loc.lower())
                norm_loc = "United States" if loc in ["US", "United States"] else loc
                entities.append(
                    Entity(
                        id=f"ent-loc-{len(entities)+1}",
                        name=loc,
                        type="COUNTRY" if loc in ["India", "United States", "US", "China"] else "LOCATION",
                        normalized_name=norm_loc,
                        confidence=0.85,
                        evidence_refs=[s.get("url", "") for s in sources[:2] if s.get("url")],
                    )
                )

        # 4. Capitalized Person Name Heuristics (e.g. Narendra Modi, Joe Biden)
        person_matches = re.findall(r"\b(?:PM|President|Minister|Dr\.)?\s*([A-Z][a-z]+\s+[A-Z][a-z]+)\b", corpus)
        for pm in person_matches:
            pm_clean = pm.strip()
            if pm_clean.lower() not in seen_names and pm_clean not in ["Breaking News", "Fact Check", "Alt News", "BBC News", "United States"]:
                seen_names.add(pm_clean.lower())
                entities.append(
                    Entity(
                        id=f"ent-person-{len(entities)+1}",
                        name=pm_clean,
                        type="PERSON",
                        normalized_name=pm_clean,
                        confidence=0.8,
                        evidence_refs=[s.get("url", "") for s in sources[:2] if s.get("url")],
                    )
                )

        return entities

    @classmethod
    def _extract_timeline_events(
        cls, claim: str, sources: List[Dict[str, Any]]
    ) -> List[TimelineEvent]:
        """Extracts discrete events and statuses grounded in evidence."""
        events: List[TimelineEvent] = []

        for idx, src in enumerate(sources, 1):
            title = src.get("title", "")
            snippet = src.get("snippet", "")
            url = src.get("url", "")
            pub = src.get("publisher", f"Source #{idx}")
            text = f"{title} {snippet}".lower()

            if not title:
                continue

            # Determine Event Action Type & Precise Status
            event_type: EventType = "STATEMENT"
            status: EventStatus = "UNKNOWN"

            if "propos" in text or "draft" in text or "suggest" in text:
                event_type = "PROPOSAL"
                status = "PROPOSED"
            elif "approv" in text or "pass" in text or "clear" in text:
                event_type = "APPROVAL"
                status = "APPROVED"
            elif "implement" in text or "enforc" in text or "start" in text:
                event_type = "POLICY"
                status = "IMPLEMENTED"
            elif "announc" in text or "releas" in text or "statement" in text:
                event_type = "ANNOUNCEMENT"
                status = "ANNOUNCED"
            elif "deni" in text or "fake" in text or "debunk" in text or "false" in text:
                event_type = "REPORT"
                status = "DENIED"
            elif "launch" in text or "mission" in text:
                event_type = "LAUNCH"
                status = "COMPLETED"

            # Extract Explicit Event Date (YYYY-MM-DD or Month Day Year)
            event_date, orig_date_expr = cls._extract_event_date(text, src.get("publishedDate") or src.get("published_at"))

            # Extract Location
            location = "India" if "india" in text or "delhi" in text else None

            events.append(
                TimelineEvent(
                    id=f"evt-{idx}",
                    type=event_type,
                    title=title[:80],
                    description=snippet[:180] if snippet else title,
                    status=status,
                    date=event_date,
                    time=None,
                    original_date_expression=orig_date_expr,
                    location=location,
                    people=[],
                    organizations=[pub] if pub else [],
                    evidence_refs=[url] if url else [],
                    confidence=0.85,
                )
            )

        return events

    @classmethod
    def _extract_event_date(
        cls, text: str, published_at: Optional[str]
    ) -> Tuple[Optional[str], Optional[str]]:
        """
        Extracts explicit event date from text while keeping event_date
        strictly separate from published_at.
        """
        # Look for explicit YYYY-MM-DD
        iso_match = re.search(r"\b(202[0-9]-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01]))\b", text)
        if iso_match:
            return iso_match.group(1), None

        # Look for explicit "Month DD, YYYY" (e.g. August 15, 2026)
        month_match = re.search(
            r"\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+([0-3]?[0-9]),?\s+(202[0-9])\b",
            text,
        )
        if month_match:
            m_str, d_str, y_str = month_match.groups()
            months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]
            m_num = months.index(m_str) + 1
            return f"{y_str}-{m_num:02d}-{int(d_str):02d}", month_match.group(0)

        # Look for relative date phrases (yesterday, last week)
        relative_phrases = ["yesterday", "last week", "earlier today", "this morning", "on monday", "on tuesday", "on wednesday", "on thursday", "on friday", "on saturday", "on sunday"]
        for rel in relative_phrases:
            if rel in text:
                return None, rel

        # Do NOT default to published_at! Preserve null if event date is unknown.
        return None, None

    @classmethod
    def _reconstruct_timeline(cls, events: List[TimelineEvent]) -> List[TimelineEvent]:
        """Orders events chronologically by date; undated events remain intact."""
        dated_events = [e for e in events if e.date is not None]
        undated_events = [e for e in events if e.date is None]

        dated_events.sort(key=lambda x: x.date or "")
        return dated_events + undated_events

    @classmethod
    def _extract_relationships(cls, events: List[TimelineEvent]) -> List[EventRelationship]:
        """Extracts temporal/causal relationships between consecutive timeline events."""
        relationships: List[EventRelationship] = []

        if len(events) >= 2:
            for i in range(len(events) - 1):
                e1 = events[i]
                e2 = events[i + 1]

                if e1.status == "PROPOSED" and e2.status in ["APPROVED", "IMPLEMENTED"]:
                    relationships.append(
                        EventRelationship(
                            source_event_id=e1.id,
                            target_event_id=e2.id,
                            relation="FOLLOWS",
                            description=f"Event '{e2.title[:30]}' follows proposal '{e1.title[:30]}'",
                        )
                    )
                elif e1.status == "ANNOUNCED" and e2.status == "DENIED":
                    relationships.append(
                        EventRelationship(
                            source_event_id=e1.id,
                            target_event_id=e2.id,
                            relation="CONTRADICTS",
                            description=f"Fact check report contradicts announcement '{e1.title[:30]}'",
                        )
                    )

        return relationships
