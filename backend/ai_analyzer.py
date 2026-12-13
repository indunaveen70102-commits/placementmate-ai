"""
Rule-based AI Skill Gap Analyzer for PlacementMate AI.

No external or paid AI API is required. Structured behind an analyzer
interface so an external LLM provider can be plugged in later if desired.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any, Dict, List


class BaseSkillAnalyzer(ABC):
    """Abstract interface allowing future integration of external AI APIs."""

    @abstractmethod
    def analyze(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze student performance metrics and return gaps and recommendations."""


def _classify_score(score: float) -> Dict[str, str]:
    if score >= 80:
        return {"status": "Strong", "tone": "emerald"}
    if score >= 65:
        return {"status": "Good", "tone": "blue"}
    if score >= 50:
        return {"status": "Needs Improvement", "tone": "amber"}
    return {"status": "Weak", "tone": "rose"}


class RuleBasedSkillAnalyzer(BaseSkillAnalyzer):
    """Deterministic, transparent rule-based skill gap and recommendation engine."""

    def analyze(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        coding_score = float(payload.get("coding_score", 0))
        aptitude_score = float(payload.get("aptitude_score", 0))
        communication_score = float(payload.get("communication_score", 0))
        technical_score = float(payload.get("technical_score", 0))
        mock_interview_score = float(payload.get("mock_interview_score", 0))
        active_days_last_7 = int(payload.get("active_days_last_7", 0))
        weak_dsa_topics: List[str] = payload.get("weak_dsa_topics", [])
        weak_aptitude_areas: List[str] = payload.get("weak_aptitude_areas", [])
        target_role: str = payload.get("target_role", "Software Engineer")
        target_company: str = payload.get("target_company", "Target Tech Companies")

        pillars = [
            {"key": "coding", "label": "Coding & DSA", "score": round(coding_score, 1)},
            {"key": "aptitude", "label": "Aptitude", "score": round(aptitude_score, 1)},
            {"key": "communication", "label": "Communication", "score": round(communication_score, 1)},
            {"key": "technical", "label": "Technical Knowledge", "score": round(technical_score, 1)},
            {"key": "mock_interview", "label": "Mock Interviews", "score": round(mock_interview_score, 1)},
        ]

        classified = []
        strong_skills = []
        good_skills = []
        needs_improvement = []
        weak_skills = []

        for item in pillars:
            meta = _classify_score(item["score"])
            enriched = {**item, **meta}
            classified.append(enriched)
            if meta["status"] == "Strong":
                strong_skills.append(enriched["label"])
            elif meta["status"] == "Good":
                good_skills.append(enriched["label"])
            elif meta["status"] == "Needs Improvement":
                needs_improvement.append(enriched["label"])
            else:
                weak_skills.append(enriched["label"])

        overall_readiness = round(sum(p["score"] for p in pillars) / len(pillars), 1)
        consistency_pct = round(min(100.0, (active_days_last_7 / 7.0) * 100.0), 1)
        if active_days_last_7 >= 5:
            consistency_label = "Consistent"
        elif active_days_last_7 >= 3:
            consistency_label = "Moderate"
        else:
            consistency_label = "Irregular"

        recommendations: List[Dict[str, Any]] = []
        suggested_tasks: List[Dict[str, Any]] = []

        if coding_score < 65:
            focus_topics = ", ".join(weak_dsa_topics[:3]) if weak_dsa_topics else "Arrays, Strings, and Dynamic Programming"
            recommendations.append({
                "priority": "High" if coding_score < 50 else "Medium",
                "area": "Coding & DSA",
                "diagnosis": f"Coding score is {round(coding_score)}% ({_classify_score(coding_score)['status']}).",
                "action": f"Solve 2 structured DSA problems daily focusing on {focus_topics}, and review time/space complexity after each submission.",
            })
            suggested_tasks.append({
                "title": f"Solve 2 Medium DSA problems ({focus_topics.split(',')[0].strip()})",
                "category": "Coding",
                "priority": "High",
                "goal_type": "daily",
            })

        if aptitude_score < 65:
            focus_apt = ", ".join(weak_aptitude_areas[:2]) if weak_aptitude_areas else "Quantitative Aptitude and Logical Reasoning"
            recommendations.append({
                "priority": "High" if aptitude_score < 50 else "Medium",
                "area": "Aptitude",
                "diagnosis": f"Aptitude score is {round(aptitude_score)}% ({_classify_score(aptitude_score)['status']}).",
                "action": f"Take a 20-minute timed mini-quiz in {focus_apt} and log mistake patterns for every wrong answer.",
            })
            suggested_tasks.append({
                "title": f"Complete timed 15-question {focus_apt.split(',')[0].strip()} drill",
                "category": "Aptitude",
                "priority": "High",
                "goal_type": "daily",
            })

        if communication_score < 65:
            recommendations.append({
                "priority": "High" if communication_score < 50 else "Medium",
                "area": "Communication",
                "diagnosis": f"Communication score is {round(communication_score)}% ({_classify_score(communication_score)['status']}).",
                "action": "Practice 15 minutes of structured speaking (STAR method answers and project walkthroughs) and record key improvement points.",
            })
            suggested_tasks.append({
                "title": "15-min STAR method speaking & project explanation drill",
                "category": "Communication",
                "priority": "High" if communication_score < 50 else "Medium",
                "goal_type": "daily",
            })

        if technical_score < 70:
            recommendations.append({
                "priority": "Medium",
                "area": "Technical Knowledge",
                "diagnosis": f"Technical Knowledge is {round(technical_score)}% ({_classify_score(technical_score)['status']}).",
                "action": f"Revise core CS subjects (OS, DBMS, CN, OOP) aligned with {target_role} expectations at {target_company}.",
            })
            suggested_tasks.append({
                "title": f"Revise DBMS normalization & OS scheduling notes for {target_role}",
                "category": "Technical",
                "priority": "Medium",
                "goal_type": "weekly",
            })

        if mock_interview_score < 70:
            recommendations.append({
                "priority": "Medium",
                "area": "Mock Interviews",
                "diagnosis": f"Mock Interview performance is {round(mock_interview_score)}% ({_classify_score(mock_interview_score)['status']}).",
                "action": "Schedule at least 1 technical and 1 HR mock interview this week using the question bank and review confidence feedback.",
            })
            suggested_tasks.append({
                "title": "Complete 1 simulated Technical + HR Mock Interview session",
                "category": "Mock Interview",
                "priority": "Medium",
                "goal_type": "weekly",
            })

        if active_days_last_7 < 4:
            recommendations.append({
                "priority": "High",
                "area": "Preparation Consistency",
                "diagnosis": f"Active on {active_days_last_7} of the last 7 days ({consistency_label}).",
                "action": "Build a sustainable 45-minute daily habit across at least 5 days per week instead of cramming.",
            })
            suggested_tasks.append({
                "title": "Maintain 5-day study streak (45 mins/day minimum)",
                "category": "Consistency",
                "priority": "High",
                "goal_type": "weekly",
            })

        if not recommendations:
            recommendations.append({
                "priority": "Low",
                "area": "Maintenance & Stretch Goals",
                "diagnosis": "All five preparation pillars are scoring 70% or higher.",
                "action": f"Focus on timed Hard DSA problems and company-specific system/project deep dives for {target_company}.",
            })
            suggested_tasks.append({
                "title": f"Attempt 1 Hard coding problem + {target_company} mock round",
                "category": "Coding",
                "priority": "Medium",
                "goal_type": "weekly",
            })

        return {
            "engine": "rule-based",
            "external_ai_used": False,
            "engine_note": (
                "Generated locally by PlacementMate's deterministic rule-based analyzer using your "
                "recorded scores (no paid external AI API required; modularly structured for future API integration)."
            ),
            "overall_readiness": overall_readiness,
            "consistency": {
                "active_days_last_7": active_days_last_7,
                "consistency_percent": consistency_pct,
                "label": consistency_label,
            },
            "pillars": classified,
            "summary": {
                "strong": strong_skills,
                "good": good_skills,
                "needs_improvement": needs_improvement,
                "weak": weak_skills,
            },
            "recommendations": recommendations,
            "suggested_tasks": suggested_tasks,
        }


analyzer_instance = RuleBasedSkillAnalyzer()
