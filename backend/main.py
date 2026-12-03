import json
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from database import engine, Base, get_db, ACTIVE_DB_TYPE
from models import Conversation, Message
import schemas
from ollama_service import get_available_models, stream_chat_response, stream_pull_model, DEFAULT_MODEL

# Initialize database schema
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Adept AI Backend",
    description="ChatGPT-like AI Chatbot powered by FastAPI, PostgreSQL, and Ollama",
    version="1.0.0"
)

# CORS Middleware (allowing React frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SYSTEM_PROMPT = """You are Adept AI, the employee assistant for a steel detailing company.
- Provide clear, accurate, and insightful answers.
- Format responses nicely using Markdown (bullet points, code blocks with language tags, bold text, and numbered lists where appropriate).
- Be concise when asked for brief answers, and provide thorough explanations when requested.
"""

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "database": ACTIVE_DB_TYPE,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@app.get("/api/models")
async def list_models():
    models = await get_available_models()
    return {
        "models": models,
        "default": DEFAULT_MODEL,
        "count": len(models)
    }

@app.post("/api/models/pull")
async def pull_model_endpoint(payload: dict):
    model_name = payload.get("name", "").strip()
    if not model_name:
        raise HTTPException(status_code=400, detail="Model name is required")
    return StreamingResponse(stream_pull_model(model_name), media_type="text/event-stream")

# ==========================================
# CONVERSATION ROUTES
# ==========================================

@app.get("/api/conversations")
def list_conversations(db: Session = Depends(get_db)):
    convs = db.query(Conversation).order_by(Conversation.updated_at.desc()).all()
    results = []
    for c in convs:
        results.append({
            "id": c.id,
            "title": c.title,
            "created_at": c.created_at,
            "updated_at": c.updated_at,
            "message_count": len(c.messages)
        })
    return results

@app.post("/api/conversations")
def create_conversation(payload: schemas.ConversationCreate, db: Session = Depends(get_db)):
    conv = Conversation(title=payload.title or "New Chat")
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return conv

@app.get("/api/conversations/{conversation_id}")
def get_conversation(conversation_id: str, db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {
        "id": conv.id,
        "title": conv.title,
        "created_at": conv.created_at,
        "updated_at": conv.updated_at,
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "created_at": m.created_at
            }
            for m in conv.messages
        ]
    }

@app.delete("/api/conversations/{conversation_id}")
def delete_conversation(conversation_id: str, db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conv)
    db.commit()
    return {"message": "Conversation deleted successfully"}

# ==========================================
# CHAT STREAMING ROUTE
# ==========================================

@app.post("/api/chat")
async def chat_stream(request: schemas.ChatRequest, db: Session = Depends(get_db)):
    # 1. Retrieve or create conversation
    conv_id = request.conversation_id
    conv = db.get(Conversation, conv_id) if conv_id else None
    if conv is None:
        title_snippet = (request.message[:40] + "...") if len(request.message) > 40 else request.message
        conv = Conversation(id=conv_id, title=title_snippet)
        db.add(conv)
        db.commit()
        db.refresh(conv)
        conv_id = conv.id

    # 2. Save user message to DB
    user_msg = Message(conversation_id=conv_id, role="user", content=request.message)
    db.add(user_msg)
    conv.updated_at = datetime.now(timezone.utc)
    db.commit()

    # 3. Assemble message history for Ollama
    history = db.query(Message).filter(Message.conversation_id == conv_id).order_by(Message.created_at).all()
    
    ollama_messages = [
        {"role": "system", "content": SYSTEM_PROMPT}
    ]
    
    # Add recent history (up to last 20 messages for context)
    for m in history[-20:]:
        ollama_messages.append({"role": m.role, "content": m.content})

    # 4. Stream response and save assistant message in DB when done
    async def event_generator():
        full_assistant_reply = []
        # First send conversation_id so frontend knows it
        init_data = {"conversation_id": conv_id, "token": "", "done": False}
        yield f"data: {json.dumps(init_data)}\n\n"

        async for chunk in stream_chat_response(ollama_messages, request.model):
            payload = json.loads(chunk[6:])
            if payload.get("error"):
                yield chunk
                return
            full_assistant_reply.append(payload["token"])
            if payload["done"]:
                break
            yield chunk
        else:
            yield 'data: {"error":true,"done":true,"token":"Ollama stream ended early."}\n\n'
            return

        # Save assistant message into DB
        complete_text = "".join(full_assistant_reply)
        try:
            with Session(engine) as save_session:
                save_session.add(Message(conversation_id=conv_id, role="assistant", content=complete_text))
                save_session.commit()
        except Exception as ex:
            print(f"[DB] Error saving assistant response: {ex}")
            yield 'data: {"error":true,"done":true,"token":"Could not save the reply."}\n\n'
            return
        yield chunk  # A successful terminal event means the reply is in history.

    return StreamingResponse(event_generator(), media_type="text/event-stream")
