# 🤖 Ollama AI Chat — ChatGPT-like Assistant

A clean, full-stack, local AI chatbot modeled after ChatGPT, powered by **FastAPI, React, PostgreSQL/SQLite, and Ollama**.

---

## 🎨 Tech Stack & Colors

* **Backend:** Python ([FastAPI](https://fastapi.tiangolo.com/)), [SQLAlchemy](https://www.sqlalchemy.org/), [Ollama](https://ollama.com/) Python Client.
* **Frontend:** [React](https://react.dev/), [Vite](https://vitejs.dev/), [Tailwind CSS](https://tailwindcss.com/) (ChatGPT layout), [Lucide Icons](https://lucide.dev/), `react-markdown` with `remark-gfm`.
* **Database:** **PostgreSQL** (with zero-config SQLite fallback for instant local operation).
* **Color Palette:**
  * **Dark:** Sleek dark backgrounds (`#0B0F19`, `#111827`, `#1F2937`)
  * **Blue:** Royal blue accents & active conversation highlights (`#2563EB`, `#3B82F6`)
  * **Green:** AI assistant badges & accent indicators (`#10B981`, `#059669`)
  * **White:** Crisp typography & high-contrast readability (`#FFFFFF`, `#F8FAFC`)

---

## ✨ Features

* **ChatGPT-Style Layout:**
  * Left sidebar with conversation history and one-click deletion.
  * **`+ New Chat`** button in the sidebar and top navbar (or press **`Ctrl + K`**).
  * Auto-expanding prompt input with Shift + Enter newline support.
  * Real-time Server-Sent Events (SSE) streaming token-by-token.
  * Markdown rendering: code blocks with copy button, bullet lists, bold text, and tables.
  * Dynamic Ollama model selector.

---

## 🚀 Running the Project

Both servers are active:
* **Frontend Web App:** [http://localhost:5173](http://localhost:5173)
* **Backend API:** [http://localhost:8000](http://localhost:8000)

To start manually in the future, double-click `start_all.bat` or run:
1. **Backend:**
   ```powershell
   cd backend
   .\venv\Scripts\activate
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
2. **Frontend:**
   ```powershell
   cd frontend
   npm run dev
   ```
