# Automated Code Risk Analyzer (ACRA)

## 📌 Project Overview
The **Automated Code Risk Analyzer (ACRA)** is a full-stack web application designed to automatically scan and analyze source code for potential vulnerabilities, dangerous coding patterns, and code smells. It acts as an automated security auditor, providing developers with immediate feedback on the safety of their code.

---

## 🏗 Components
The application follows a **Client-Server Architecture**, split into the following main components:

### 1. Frontend (User Interface)
- **Framework:** React + Vite
- **Styling:** Premium vanilla CSS (Glassmorphism, dark aurora theme, micro-animations).
- **Functionality:** 
  - **Text Input Tab:** A code editor view with syntax styling simulation.
  - **File Upload Tab:** A drag-and-drop zone to upload `.py`, `.js`, or `.java` files.
  - **Results Dashboard:** Displays the Analysis Report, grouping issues by severity (High, Medium, Low) and providing actionable suggestions.

### 2. Backend (REST API Server)
- **Framework:** FastAPI (Python)
- **Concurrency:** Uses `uvicorn` for high-performance async requests.
- **Endpoints:** 
  - `POST /api/analyze` - Receives raw text code and language metadata.
  - `POST /api/upload` - Receives a multipart file, decodes it, and passes it to the engine.

### 3. Analysis Engine (Core Logic)
- **`engine.py`**: The coordinator. It receives code, passes it through various rule validators, and calculates the final risk score.
- **`rules.py`**: Contains the actual scanning logic (AST and Bandit integrations).

---

## 🧠 Core Logic & Risk Detection
The risk analysis relies on a hybrid static-analysis approach:

1. **Abstract Syntax Tree (AST) Parsing:**
   - The code is parsed into a structural tree using Python's built-in `ast` module.
   - A custom `NodeVisitor` iterates through the nodes looking for "code smells" and dangerous patterns. 
   - *Example:* It flags `eval()` or `exec()` as **High Risk** because they can execute arbitrary malicious code. It flags bare `except:` clauses as **Medium/Low Risk**.

2. **Security Vulnerability Scanning (Bandit):**
   - The engine integrates with `bandit`, an industry-standard security linter.
   - The uploaded code is temporarily saved, scanned via a subprocess command (`bandit -f json`), and the results are parsed back into the application.
   - This prevents issues like hardcoded passwords, shell injections, and weak cryptography.

3. **Risk Scoring Algorithm:**
   - Issues are aggregated into an array.
   - The engine tallies the number of High, Medium, and Low severity issues.
   - **Overall Risk Formulation:**
     - If `High > 0` → Overall Risk is **High**
     - Else if `Medium > 0` → Overall Risk is **Medium**
     - Else if `Low > 0` → Overall Risk is **Low**
     - Else → **None** (Safe)

---

## 🔄 Workflow & Process
How data flows through ACRA from start to finish:

1. **Input Stage:** The user either pastes code into the browser editor or uploads a file.
2. **Transmission:** The React frontend makes an asynchronous HTTP POST request to the FastAPI backend with the payload.
3. **Parsing Phase:** The backend engine attempts to build an Abstract Syntax Tree (AST). If the code has syntax errors, it immediately returns a `High Risk - Syntax Error` response.
4. **Execution Phase (Rules + Bandit):** 
   - The AST nodes are traversed to catch structural flaws (e.g., long methods, bare exceptions).
   - Simultaneously, a Bandit subprocess is launched to locate deep security flaws.
5. **Aggregation Phase:** All findings are unified into a standard JSON format (Type, Severity, Line Number, Suggestion).
6. **Delivery & Visualization:** The JSON is returned to the React frontend, which parses the data, dynamically animates the UI, and displays the Risk Dashboard.

---

## 🚀 How to Run Locally

**1. Start the Backend:**
```powershell
cd d:\Project\TARP\backend
.\venv\Scripts\activate
uvicorn main:app --reload
```
*Backend runs on `http://localhost:8000`*

**2. Start the Frontend:**
```powershell
cd d:\Project\TARP\frontend
npm run dev
```
*Frontend runs on `http://localhost:5173`*
