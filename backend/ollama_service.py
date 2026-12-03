import os
import json
import httpx
from typing import AsyncGenerator, List, Dict, Any
from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "llama3.2:1b")

async def get_available_models() -> List[str]:
    """Fetch list of models currently pulled in Ollama."""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            if resp.status_code == 200:
                data = resp.json()
                models = [m["name"] for m in data.get("models", [])]
                return models
    except Exception as e:
        print(f"[Ollama] Error fetching models: {e}")
    return []

async def stream_pull_model(model_name: str) -> AsyncGenerator[str, None]:
    """Stream model pull progress from Ollama as Server-Sent Events."""
    url = f"{OLLAMA_BASE_URL}/api/pull"
    payload = {"name": model_name, "stream": True}
    
    try:
        async with httpx.AsyncClient(timeout=900.0) as client:
            async with client.stream("POST", url, json=payload) as response:
                if response.status_code != 200:
                    err_text = await response.aread()
                    yield f"data: {json.dumps({'status': 'error', 'error': err_text.decode('utf-8')})}\n\n"
                    return

                async for line in response.aiter_lines():
                    if line:
                        yield f"data: {line}\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'status': 'error', 'error': str(e)})}\n\n"

async def stream_chat_response(
    messages: List[Dict[str, str]],
    model_name: str = None
) -> AsyncGenerator[str, None]:
    """
    Stream tokens from Ollama /api/chat as Server-Sent Events (SSE) format.
    Yields data in format: data: {"token": "...", "done": false}\n\n
    """
    chosen_model = model_name or DEFAULT_MODEL
    url = f"{OLLAMA_BASE_URL}/api/chat"
    payload = {
        "model": chosen_model,
        "messages": messages,
        "stream": True,
        "options": {
            "temperature": 0.7
        }
    }

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            async with client.stream("POST", url, json=payload) as response:
                if response.status_code != 200:
                    err_text = await response.aread()
                    error_msg = f"Ollama error {response.status_code}: {err_text.decode('utf-8')}"
                    yield f"data: {json.dumps({'token': error_msg, 'done': True, 'error': True})}\n\n"
                    return

                async for line in response.aiter_lines():
                    if line:
                        try:
                            chunk = json.loads(line)
                            content = chunk.get("message", {}).get("content", "")
                            done = chunk.get("done", False)
                            
                            data = {
                                "token": content,
                                "done": done
                            }
                            yield f"data: {json.dumps(data)}\n\n"
                        except json.JSONDecodeError:
                            continue
    except httpx.ConnectError:
        error_msg = (
            "⚠️ Unable to connect to Ollama. "
            "Please ensure Ollama is running (`ollama serve`) on http://localhost:11434 and that you have pulled a model "
            f"(e.g., `ollama pull {chosen_model}`)."
        )
        yield f"data: {json.dumps({'token': error_msg, 'done': True, 'error': True})}\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'token': f'Error streaming response: {str(e)}', 'done': True, 'error': True})}\n\n"
