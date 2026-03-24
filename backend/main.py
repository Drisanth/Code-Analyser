from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

from analyzer.engine import analyze_code

app = FastAPI(title="ACRA - Automated Code Risk Analyzer")

# Allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev purposes
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeSubmission(BaseModel):
    code: str
    language: str = "python"

@app.get("/")
def read_root():
    return {"message": "ACRA API is running."}

@app.post("/api/analyze")
def analyze_text(submission: CodeSubmission):
    # Pass to analysis engine
    report = analyze_code(submission.code, submission.language)
    return {"status": "success", "report": report}

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    content = await file.read()
    code_str = content.decode("utf-8")
    # Identify language by extension
    language = "python"
    if file.filename.endswith(".java"):
        language = "java"
    elif file.filename.endswith(".js"):
        language = "javascript"
        
    report = analyze_code(code_str, language)
    return {"status": "success", "filename": file.filename, "report": report}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
