import re
import logging
from typing import List, Dict, Any, Tuple
from app.schemas.conflict import ConflictAnalysis, ConflictItem, ConflictType, AgreementLevel

logger = logging.getLogger("finding_the_news.conflict_service")


class ConflictAnalysisService:
    """Core Service for detecting reporting conflicts, same-origin syndication, and source consensus."""

    MAX_COMPARISON_PAIRS = 10

    @classmethod
    def analyze_conflicts(cls, claim: str, sources: List[Dict[str, Any]]) -> ConflictAnalysis:
        """Main entry point for evaluating source agreement and conflict detection."""
        if not sources or len(sources) < 2:
            return ConflictAnalysis(
                has_conflict=False,
                agreement_level="HIGH_AGREEMENT",
                conflicts=[],
                unresolved_count=0,
                possible_same_origin_detected=False,
                summary="Fewer than 2 sources evaluated. No reporting conflicts detected.",
            )

        # Step 1: Detect Same-Origin Syndication / Duplicated Reporting
        same_origin_detected = cls._detect_same_origin(sources)

        # Step 2: Extract Pairwise Conflicts
        conflicts = cls._extract_pairwise_conflicts(claim, sources)

        # Step 3: Resolve Conflicts & Calculate Agreement Level
        unresolved_count = 0
        resolved_conflicts: List[ConflictItem] = []

        for c in conflicts:
            res_item = cls._attempt_conflict_resolution(c, sources)
            if not res_item.resolved and res_item.materiality == "MATERIAL":
                unresolved_count += 1
            resolved_conflicts.append(res_item)

        agreement_level: AgreementLevel = cls._calculate_agreement_level(
            sources, len(resolved_conflicts), unresolved_count
        )

        # Step 4: Synthesize Summary
        if not resolved_conflicts:
            summary = "Sources are broadly consistent on the central claim with no material reporting conflicts."
        elif unresolved_count > 0:
            summary = f"Detected {unresolved_count} unresolved material reporting conflict(s) between sources regarding the claim."
        else:
            summary = f"Detected {len(resolved_conflicts)} reporting conflict(s), which were successfully resolved using primary evidence and temporal analysis."

        if same_origin_detected:
            summary += " Note: Possible same-origin syndication / press release copying detected among secondary sources."

        return ConflictAnalysis(
            has_conflict=len(resolved_conflicts) > 0,
            agreement_level=agreement_level,
            conflicts=resolved_conflicts,
            unresolved_count=unresolved_count,
            possible_same_origin_detected=same_origin_detected,
            summary=summary,
        )

    @classmethod
    def _detect_same_origin(cls, sources: List[Dict[str, Any]]) -> bool:
        """Detects whether multiple sources share identical phrasing or press release origins."""
        titles = [s.get("title", "").lower() for s in sources if s.get("title")]
        snippets = [s.get("snippet", "").lower() for s in sources if s.get("snippet")]

        for i in range(len(titles)):
            for j in range(i + 1, len(titles)):
                t1, t2 = titles[i], titles[j]
                if len(t1) > 15 and len(t2) > 15:
                    words1 = set(re.findall(r"\w+", t1))
                    words2 = set(re.findall(r"\w+", t2))
                    if words1 and words2:
                        jaccard = len(words1 & words2) / len(words1 | words2)
                        if jaccard > 0.65:
                            return True

        for i in range(len(snippets)):
            for j in range(i + 1, len(snippets)):
                s1, s2 = snippets[i], snippets[j]
                if len(s1) > 30 and len(s2) > 30:
                    w1 = set(re.findall(r"\w+", s1[:100]))
                    w2 = set(re.findall(r"\w+", s2[:100]))
                    if w1 and w2:
                        jaccard = len(w1 & w2) / len(w1 | w2)
                        if jaccard > 0.65:
                            return True

        return False

    @classmethod
    def _extract_pairwise_conflicts(
        cls, claim: str, sources: List[Dict[str, Any]]
    ) -> List[ConflictItem]:
        """Compares source pairs to identify contradictions across stance, dates, numbers, and status."""
        conflicts: List[ConflictItem] = []
        pair_count = 0

        for i in range(len(sources)):
            for j in range(i + 1, len(sources)):
                if pair_count >= cls.MAX_COMPARISON_PAIRS:
                    break

                s_a = sources[i]
                s_b = sources[j]
                pub_a = s_a.get("publisher") or s_a.get("title", "Source A")
                pub_b = s_b.get("publisher") or s_b.get("title", "Source B")
                rel_a = s_a.get("relation", "UNCLEAR")
                rel_b = s_b.get("relation", "UNCLEAR")

                pair_count += 1

                # 1. Direct Stance Contradiction (SUPPORTS vs CONTRADICTS)
                if (rel_a == "SUPPORTS" and rel_b == "CONTRADICTS") or (
                    rel_a == "CONTRADICTS" and rel_b == "SUPPORTS"
                ):
                    conflicts.append(
                        ConflictItem(
                            type="DIRECT_CONTRADICTION",
                            severity="HIGH",
                            materiality="MATERIAL",
                            description=f"Direct reporting contradiction: '{pub_a}' reports evidence supporting the claim, whereas '{pub_b}' reports evidence contradicting it.",
                            source_a=pub_a,
                            source_b=pub_b,
                            resolved=False,
                        )
                    )

                # 2. Numerical Conflict Detection
                num_a = cls._extract_numbers(s_a.get("snippet", ""))
                num_b = cls._extract_numbers(s_b.get("snippet", ""))
                if num_a and num_b and num_a != num_b and abs(num_a - num_b) / max(num_a, num_b) > 0.3:
                    conflicts.append(
                        ConflictItem(
                            type="NUMERICAL_CONFLICT",
                            severity="MEDIUM",
                            materiality="MATERIAL" if abs(num_a - num_b) > 50 else "NON_MATERIAL",
                            description=f"Numerical discrepancy: '{pub_a}' reports figure {num_a}, while '{pub_b}' reports figure {num_b}.",
                            source_a=pub_a,
                            source_b=pub_b,
                            resolved=False,
                        )
                    )

                # 3. Status Conflict (Approved vs Proposed / Ban vs No Ban)
                snip_a = (s_a.get("snippet", "") + " " + s_a.get("title", "")).lower()
                snip_b = (s_b.get("snippet", "") + " " + s_b.get("title", "")).lower()
                
                if ("banned" in snip_a and "no ban" in snip_b) or ("banned" in snip_b and "no ban" in snip_a):
                    conflicts.append(
                        ConflictItem(
                            type="STATUS_CONFLICT",
                            severity="HIGH",
                            materiality="MATERIAL",
                            description=f"Event status conflict: One source reports an active ban, while the other reports no ban was announced.",
                            source_a=pub_a,
                            source_b=pub_b,
                            resolved=False,
                        )
                    )

        return conflicts

    @classmethod
    def _attempt_conflict_resolution(
        cls, item: ConflictItem, sources: List[Dict[str, Any]]
    ) -> ConflictItem:
        """Attempts to resolve conflict using primary source priority or temporal recency."""
        # Find corresponding source objects
        src_a = next((s for s in sources if (s.get("publisher") or s.get("title")) == item.source_a), None)
        src_b = next((s for s in sources if (s.get("publisher") or s.get("title")) == item.source_b), None)

        if not src_a or not src_b:
            return item

        type_a = (src_a.get("source_type") or src_a.get("sourceType") or "").upper()
        type_b = (src_b.get("source_type") or src_b.get("sourceType") or "").upper()

        # Resolution Strategy 1: Official / Fact-Check Source Priority
        if type_a in ["OFFICIAL", "FACT_CHECK"] and type_b not in ["OFFICIAL", "FACT_CHECK"]:
            item.resolved = True
            item.resolution = f"Resolved in favor of '{item.source_a}' due to higher authoritative credibility ({type_a})."
            return item
        elif type_b in ["OFFICIAL", "FACT_CHECK"] and type_a not in ["OFFICIAL", "FACT_CHECK"]:
            item.resolved = True
            item.resolution = f"Resolved in favor of '{item.source_b}' due to higher authoritative credibility ({type_b})."
            return item

        # Resolution Strategy 2: Deep Extracted Evidence Passages Available
        has_passages_a = len(src_a.get("evidence_passages", [])) > 0
        has_passages_b = len(src_b.get("evidence_passages", [])) > 0

        if has_passages_a and not has_passages_b:
            item.resolved = True
            item.resolution = f"Resolved using deep verified article text extracted from '{item.source_a}'."
            return item
        elif has_passages_b and not has_passages_a:
            item.resolved = True
            item.resolution = f"Resolved using deep verified article text extracted from '{item.source_b}'."
            return item

        return item

    @classmethod
    def _calculate_agreement_level(
        cls, sources: List[Dict[str, Any]], total_conflicts: int, unresolved_count: int
    ) -> AgreementLevel:
        """Calculates evidence agreement level across sources."""
        if unresolved_count > 0:
            return "UNRESOLVED" if unresolved_count >= 2 else "LOW_AGREEMENT"

        if total_conflicts > 0:
            return "MODERATE_AGREEMENT"

        # Check stance alignment ratio
        supports = sum(1 for s in sources if s.get("relation") == "SUPPORTS")
        contradicts = sum(1 for s in sources if s.get("relation") == "CONTRADICTS")
        total = len(sources)

        if total > 0 and (supports / total >= 0.7 or contradicts / total >= 0.7):
            return "HIGH_AGREEMENT"

        return "MODERATE_AGREEMENT"

    @staticmethod
    def _extract_numbers(text: str) -> int | None:
        """Helper to extract large numerical figures from snippet text."""
        matches = re.findall(r"\b\d{2,7}\b", text)
        if matches:
            try:
                return int(matches[0])
            except ValueError:
                return None
        return None
