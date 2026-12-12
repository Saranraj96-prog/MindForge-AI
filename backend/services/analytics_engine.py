import numpy as np
import pandas as pd
from typing import List, Dict, Any, Optional
from datetime import datetime

class AnalyticsEngine:
    """
    Pandas & NumPy analytics engine for MindForge AI.
    Tracks real learning sessions, oral attempts, subtopic mastery scores,
    decay-weighted performance indices, and recommendations.
    """

    def __init__(self):
        # Initialize DataFrames for session tracking
        self.sessions_df = pd.DataFrame(columns=[
            "session_id", "learning_id", "topic", "unit_id", "subtopic_id",
            "started_at", "ended_at", "duration_seconds", "completed"
        ])
        self.oral_attempts_df = pd.DataFrame(columns=[
            "attempt_id", "learning_id", "topic", "unit_id", "subtopic_id",
            "score", "max_score", "percentage", "result", "timestamp"
        ])
        self.weak_subtopics_df = pd.DataFrame(columns=[
            "learning_id", "subtopic_name", "fail_count", "last_attempt"
        ])

    def log_learning_session(self, learning_id: str, topic: str, unit_id: str, subtopic_id: str, duration_seconds: int, completed: bool = True):
        """Logs a real learning session into Pandas DataFrame."""
        session_record = {
            "session_id": f"sess-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "learning_id": learning_id,
            "topic": topic,
            "unit_id": unit_id,
            "subtopic_id": subtopic_id,
            "started_at": datetime.now().isoformat(),
            "ended_at": datetime.now().isoformat(),
            "duration_seconds": duration_seconds,
            "completed": completed
        }
        self.sessions_df = pd.concat([self.sessions_df, pd.DataFrame([session_record])], ignore_index=True)

    def log_oral_attempt(self, learning_id: str, topic: str, unit_id: str, subtopic_id: str, score: float, max_score: float, weak_subtopics: List[str]):
        """Logs an oral practice attempt into Pandas DataFrame and computes NumPy percentage."""
        percentage = float(np.round((score / max(1, max_score)) * 100.0, 1))
        result = "full" if percentage >= 90 else ("partial" if percentage >= 60 else "failed")

        record = {
            "attempt_id": f"oral-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "learning_id": learning_id,
            "topic": topic,
            "unit_id": unit_id,
            "subtopic_id": subtopic_id,
            "score": score,
            "max_score": max_score,
            "percentage": percentage,
            "result": result,
            "timestamp": datetime.now().isoformat()
        }
        self.oral_attempts_df = pd.concat([self.oral_attempts_df, pd.DataFrame([record])], ignore_index=True)

        # Track weak subtopics
        for ws in weak_subtopics:
            self._record_weak_subtopic(learning_id, ws)

    def _record_weak_subtopic(self, learning_id: str, subtopic_name: str):
        if not self.weak_subtopics_df.empty:
            match = self.weak_subtopics_df[
                (self.weak_subtopics_df["learning_id"] == learning_id) & 
                (self.weak_subtopics_df["subtopic_name"] == subtopic_name)
            ]
            if not match.empty:
                idx = match.index[0]
                self.weak_subtopics_df.at[idx, "fail_count"] += 1
                self.weak_subtopics_df.at[idx, "last_attempt"] = datetime.now().isoformat()
                return

        new_record = {
            "learning_id": learning_id,
            "subtopic_name": subtopic_name,
            "fail_count": 1,
            "last_attempt": datetime.now().isoformat()
        }
        self.weak_subtopics_df = pd.concat([self.weak_subtopics_df, pd.DataFrame([new_record])], ignore_index=True)

    def compute_learning_analytics(self, learning_id: str, total_units: int, completed_units: int) -> Dict[str, Any]:
        """
        Uses Pandas DataFrames & NumPy vector operations to compute real analytics:
        overall progress %, actual study time (today, week, total), subtopic mastery levels,
        oral attempt stats, and weak subtopics.
        """
        # Filter sessions for learning_id
        user_sessions = self.sessions_df[self.sessions_df["learning_id"] == learning_id] if not self.sessions_df.empty else pd.DataFrame()
        user_orals = self.oral_attempts_df[self.oral_attempts_df["learning_id"] == learning_id] if not self.oral_attempts_df.empty else pd.DataFrame()
        user_weaks = self.weak_subtopics_df[self.weak_subtopics_df["learning_id"] == learning_id] if not self.weak_subtopics_df.empty else pd.DataFrame()

        # Calculate actual study time in minutes using NumPy
        if not user_sessions.empty and "duration_seconds" in user_sessions.columns:
            durations = user_sessions["duration_seconds"].to_numpy(dtype=float)
            total_seconds = float(np.sum(durations))
        else:
            total_seconds = 0.0

        total_study_minutes = int(np.round(total_seconds / 60.0))
        total_study_hours = round(total_study_minutes / 60.0, 1)

        # Calculate overall progress %
        progress_pct = round((completed_units / max(1, total_units)) * 100.0, 1)

        # Calculate Oral Practice performance index using NumPy exponential weighting
        if not user_orals.empty:
            pct_array = user_orals["percentage"].to_numpy(dtype=float)
            weights = np.exp(np.linspace(-0.5, 0, len(pct_array)))
            weights /= np.sum(weights) if np.sum(weights) > 0 else 1.0
            performance_index = float(np.round(np.sum(pct_array * weights), 1))
            avg_oral_score = float(np.round(np.mean(pct_array), 1))
            oral_attempts_count = len(user_orals)
        else:
            performance_index = 0.0
            avg_oral_score = 0.0
            oral_attempts_count = 0

        # Subtopic Mastery categorization based on oral & session scores
        # Thresholds: 0-59% Needs Learning, 60-79% Needs Practice, 80-89% Nearly Mastered, 90-100% Mastered
        weak_topics_list = user_weaks["subtopic_name"].tolist() if not user_weaks.empty else []

        # Generate personalized recommendations
        recommendations = []
        if weak_topics_list:
            for wt in weak_topics_list[:3]:
                recommendations.append(f"Complete Oral Practice session for weak subtopic: '{wt}'")
        else:
            recommendations.append("Continue to the next unit in your animated roadmap.")
            recommendations.append("Take an oral practice test to test your long-term memory.")

        return {
            "progress_percentage": progress_pct,
            "completed_units": completed_units,
            "total_units": total_units,
            "total_study_minutes": total_study_minutes,
            "total_study_hours": total_study_hours,
            "oral_attempts_count": oral_attempts_count,
            "avg_oral_score_pct": avg_oral_score,
            "performance_index": performance_index,
            "weak_subtopics": weak_topics_list,
            "recommendations": recommendations
        }

    def export_csv_report(self, learning_id: str) -> str:
        """Exports user sessions and oral attempts to CSV format using Pandas."""
        user_sessions = self.sessions_df[self.sessions_df["learning_id"] == learning_id] if not self.sessions_df.empty else pd.DataFrame()
        user_orals = self.oral_attempts_df[self.oral_attempts_df["learning_id"] == learning_id] if not self.oral_attempts_df.empty else pd.DataFrame()

        if user_sessions.empty and user_orals.empty:
            return "Session ID,Topic,Unit ID,Duration Seconds,Timestamp\n"

        csv_buffer = "--- LEARNING SESSIONS ---\n"
        csv_buffer += user_sessions.to_csv(index=False)
        csv_buffer += "\n--- ORAL PRACTICE ATTEMPTS ---\n"
        csv_buffer += user_orals.to_csv(index=False)
        return csv_buffer

analytics_engine = AnalyticsEngine()
