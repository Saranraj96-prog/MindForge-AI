import os
import json
import requests
from typing import Dict, Any, Optional
from dotenv import load_dotenv

load_dotenv()

WHISPER_HALLUCINATIONS = {
    "thank you.", "thank you", "thank you!", "thank you for watching.",
    "thank you for listening.", "subtitles by", "subtitles by amara.org",
    "mbc", "bye", "you", "thanks for watching!", "thank you very much.",
    "thank you.", "thank you."
}

def is_whisper_hallucination(text: str) -> bool:
    cleaned = text.lower().strip()
    if cleaned in WHISPER_HALLUCINATIONS:
        return True
    if "subtitles by" in cleaned or "thank you for watching" in cleaned or "amara.org" in cleaned:
        return True
    return False

class AIProvider:
    """Base class for LLM API Providers."""
    def generate(self, prompt: str, system_prompt: Optional[str] = None, json_mode: bool = False) -> str:
        raise NotImplementedError

class GeminiProvider(AIProvider):
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "")
        self.model = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")

    def generate(self, prompt: str, system_prompt: Optional[str] = None, json_mode: bool = False) -> str:
        if not self.api_key:
            raise ValueError("Gemini API key missing")
        
        try:
            from google import genai
            client = genai.Client(api_key=self.api_key)
            full_prompt = f"{system_prompt}\n\n{prompt}" if system_prompt else prompt
            if json_mode:
                full_prompt += "\n\nCRITICAL: Return strictly valid JSON only. Do not include markdown code block syntax."

            response = client.models.generate_content(
                model=self.model,
                contents=full_prompt
            )
            return response.text
        except Exception as e:
            # Fallback to direct REST API if SDK call fails
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent?key={self.api_key}"
            payload = {
                "contents": [{"parts": [{"text": f"{system_prompt or ''}\n\n{prompt}"}]}]
            }
            res = requests.post(url, json=payload, timeout=20)
            if res.status_code == 200:
                data = res.json()
                return data["candidates"][0]["content"]["parts"][0]["text"]
            raise Exception(f"Gemini API Error: {e}")

class GroqProvider(AIProvider):
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY", "")
        self.model = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")

    def generate(self, prompt: str, system_prompt: Optional[str] = None, json_mode: bool = False) -> str:
        if not self.api_key:
            raise ValueError("Groq API key missing")
        
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": 0.3
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}

        res = requests.post("https://api.groq.com/openai/v1/chat/completions", json=payload, headers=headers, timeout=20)
        if res.status_code == 200:
            return res.json()["choices"][0]["message"]["content"]
        raise Exception(f"Groq API Error ({res.status_code}): {res.text}")

class OpenRouterProvider(AIProvider):
    def __init__(self):
        self.api_key = os.getenv("OPENROUTER_API_KEY", "")
        self.model = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")

    def generate(self, prompt: str, system_prompt: Optional[str] = None, json_mode: bool = False) -> str:
        if not self.api_key:
            raise ValueError("OpenRouter API key missing")

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "MindForge AI"
        }
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": 0.3
        }
        res = requests.post("https://openrouter.ai/api/v1/chat/completions", json=payload, headers=headers, timeout=25)
        if res.status_code == 200:
            return res.json()["choices"][0]["message"]["content"]
        raise Exception(f"OpenRouter API Error ({res.status_code}): {res.text}")

class OpenAIProvider(AIProvider):
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY", "")
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    def generate(self, prompt: str, system_prompt: Optional[str] = None, json_mode: bool = False) -> str:
        if not self.api_key:
            raise ValueError("OpenAI API key missing")

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": 0.3
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}

        res = requests.post("https://api.openai.com/v1/chat/completions", json=payload, headers=headers, timeout=25)
        if res.status_code == 200:
            return res.json()["choices"][0]["message"]["content"]
        raise Exception(f"OpenAI API Error ({res.status_code}): {res.text}")

class ProviderFailoverManager:
    """
    Executes primary provider Groq (sub-second) -> Gemini -> OpenRouter -> OpenAI failover chain.
    """
    def __init__(self):
        self.providers = [
            ("Groq", GroqProvider()),
            ("Gemini", GeminiProvider()),
            ("OpenRouter", OpenRouterProvider()),
            ("OpenAI", OpenAIProvider())
        ]

    def generate(self, prompt: str, system_prompt: Optional[str] = None, json_mode: bool = False) -> Dict[str, Any]:
        errors = []
        for name, provider in self.providers:
            try:
                raw_text = provider.generate(prompt, system_prompt, json_mode)
                if raw_text and len(raw_text.strip()) > 0:
                    return {
                        "text": raw_text.strip(),
                        "provider_used": name
                    }
            except Exception as e:
                errors.append(f"{name}: {str(e)}")

        raise RuntimeError(f"All AI Providers Failed. Details: {'; '.join(errors)}")

    def transcribe_audio(self, audio_bytes: bytes, filename: str = "audio.webm", content_type: str = "audio/webm") -> str:
        """
        Transcribes spoken audio file bytes using Groq Whisper -> Gemini 2.5 Flash -> OpenAI Whisper failover.
        Filters out silent audio Whisper hallucinations such as 'Thank you.'
        Accepts dynamic MIME type/content_type (audio/webm, audio/ogg, audio/mp4, etc.).
        """
        clean_mime = content_type.split(";")[0].strip() if content_type else "audio/webm"
        clean_filename = filename or f"speech.{clean_mime.split('/')[-1]}"

        # 1. Try Groq Whisper API (whisper-large-v3-turbo)
        groq_key = os.getenv("GROQ_API_KEY", "")
        if groq_key:
            try:
                headers = {"Authorization": f"Bearer {groq_key}"}
                files = {"file": (clean_filename, audio_bytes, clean_mime)}
                data = {"model": "whisper-large-v3-turbo", "response_format": "json"}
                res = requests.post("https://api.groq.com/openai/v1/audio/transcriptions", headers=headers, files=files, data=data, timeout=20)
                if res.status_code == 200:
                    text = res.json().get("text", "").strip()
                    if text and not is_whisper_hallucination(text):
                        return text
            except Exception as e:
                print("Groq Whisper error:", e)

        # 2. Try Gemini Multimodal Audio API
        gemini_key = os.getenv("GEMINI_API_KEY", "")
        if gemini_key:
            try:
                import base64
                gemini_model = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{gemini_model}:generateContent?key={gemini_key}"
                b64_audio = base64.b64encode(audio_bytes).decode("utf-8")
                payload = {
                    "contents": [{
                        "parts": [
                            {"text": "Transcribe the exact spoken words in this audio into plain text. Return ONLY the spoken words. If no speech is present, return nothing."},
                            {"inline_data": {"mime_type": clean_mime, "data": b64_audio}}
                        ]
                    }]
                }
                res = requests.post(url, json=payload, timeout=20)
                if res.status_code == 200:
                    candidates = res.json().get("candidates", [])
                    if candidates and "content" in candidates[0]:
                        parts = candidates[0]["content"].get("parts", [])
                        if parts and "text" in parts[0]:
                            text = parts[0]["text"].strip()
                            if text and not is_whisper_hallucination(text):
                                return text
            except Exception as e:
                print("Gemini Audio error:", e)

        # 3. Try OpenAI Whisper API
        openai_key = os.getenv("OPENAI_API_KEY", "")
        if openai_key:
            try:
                headers = {"Authorization": f"Bearer {openai_key}"}
                files = {"file": (clean_filename, audio_bytes, clean_mime)}
                data = {"model": "whisper-1", "response_format": "json"}
                res = requests.post("https://api.openai.com/v1/audio/transcriptions", headers=headers, files=files, data=data, timeout=20)
                if res.status_code == 200:
                    text = res.json().get("text", "").strip()
                    if text and not is_whisper_hallucination(text):
                        return text
            except Exception as e:
                print("OpenAI Whisper error:", e)

        return ""

ai_failover_manager = ProviderFailoverManager()
