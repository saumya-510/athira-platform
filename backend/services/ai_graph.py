import google.generativeai as genai
import json
import os
from dotenv import load_dotenv  

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found in .env file")

genai.configure(api_key=api_key)

# Find available models
def get_available_models():
    models = []
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            models.append(m.name)
    return models

# Try models one by one until one works
def get_model():
    preferred = [
        "gemini-2.0-flash-lite",
        "gemini-1.5-flash",
        "gemini-1.5-pro",
        "gemini-pro",
        "gemini-2.0-flash",
    ]
    available = get_available_models()
    print("Available models:", available)
    for name in preferred:
        full_name = f"models/{name}"
        if full_name in available:
            print(f"Using model: {name}")
            return genai.GenerativeModel(name)
    # fallback to first available
    if available:
        name = available[0].replace("models/", "")
        print(f"Fallback model: {name}")
        return genai.GenerativeModel(name)
    raise Exception("No models available")

model = get_model()

def extract_concepts(transcript: str) -> dict:
    prompt = f"""
You are analyzing a tutoring session transcript. Extract key concepts and their relationships.

Transcript:
{transcript}

Return ONLY valid JSON in this exact format:
{{
  "nodes": [
    {{"id": "1", "label": "concept name", "description": "brief description"}}
  ],
  "edges": [
    {{"from": "1", "to": "2", "label": "relationship"}}
  ]
}}

Extract 5-10 key concepts maximum. Keep labels short (2-4 words).
"""
    response = model.generate_content(prompt)
    try:
        text = response.text
        start = text.find('{')
        end = text.rfind('}') + 1
        return json.loads(text[start:end])
    except Exception as e:
        return {"nodes": [], "edges": [], "error": str(e)}
    