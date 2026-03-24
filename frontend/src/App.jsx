import { useState, useRef } from 'react'
import './index.css'

const CodeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
)
const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
)
const UploadCloudIcon = () => (
  <svg className="upload-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 13.93A7 7 0 0 0 9 6.34 5.5 5.5 0 0 0 3 11a5.5 5.5 0 0 0 2 10.43h13.2A4.1 4.1 0 0 0 20 17a4.1 4.1 0 0 0-2.2-3.07z"></path><polyline points="12 12 12 16 12 20"></polyline><polyline points="15 15 12 12 9 15"></polyline></svg>
)
const ShieldAlertIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
)
const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
)

function App() {
  const [tab, setTab] = useState('text');
  const [code, setCode] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const fileInputRef = useRef(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setReport(null);

    await new Promise(r => setTimeout(r, 600));

    try {
      let response;
      if (tab === 'text') {
        response = await fetch('http://localhost:8000/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, language: 'python' })
        });
      } else {
        if (!file) {
          setLoading(false);
          return;
        }
        const formData = new FormData();
        formData.append('file', file);
        response = await fetch('http://localhost:8000/api/upload', {
          method: 'POST',
          body: formData
        });
      }

      const data = await response.json();
      if (data.status === 'success') {
        setReport(data.report);
      } else {
        alert(data.message || 'Error executing analysis.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <>
      <div className="aurora-bg"></div>
      <div className="app-container">
        <div className="header">
          <h1>ACRA</h1>
          <p>Next-Generation Automated Code Risk Analyzer</p>
        </div>

        <div className="glass-panel input-section">
          <div className="tabs">
            <button 
              className={`tab-btn ${tab === 'text' ? 'active' : ''}`}
              onClick={() => { setTab('text'); setReport(null); }}
            >
              <CodeIcon />
              Paste Code
            </button>
            <button 
              className={`tab-btn ${tab === 'file' ? 'active' : ''}`}
              onClick={() => { setTab('file'); setReport(null); }}
            >
              <FileIcon />
              Upload Source
            </button>
          </div>

          {tab === 'text' ? (
            <div className="editor-container">
              <div className="editor-header">
                <div className="mac-dot red"></div>
                <div className="mac-dot yellow"></div>
                <div className="mac-dot green"></div>
              </div>
              <textarea 
                className="code-editor" 
                placeholder="# Paste your Python code here...&#10;&#10;def execute_command(user_input):&#10;    # Example of a dangerous call&#10;    eval(user_input)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck="false"
              />
            </div>
          ) : (
            <div 
              className="file-upload-zone"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloudIcon />
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }}
                accept=".py,.js,.java"
                onChange={handleFileChange}
              />
              {file ? (
                <p className="selected-file">{file.name}</p>
              ) : (
                <p>Drag and drop or click to select a file <br/> (.py, .js, .java)</p>
              )}
            </div>
          )}

          <button 
            className="btn-primary" 
            onClick={handleAnalyze}
            disabled={loading || (tab === 'text' && !code) || (tab === 'file' && !file)}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                Analyzing Logic...
              </>
            ) : (
              <>
                <ShieldAlertIcon />
                Run Security Analysis
              </>
            )}
          </button>
        </div>

        {report && (
          <div className="glass-panel report-section">
            <div className="report-header">
              <h2>Analysis Report</h2>
            </div>
            
            <div className="risk-summary">
              <div className="metric-card">
                 <div className="label">Overall Risk</div>
                 <div className={`value ${report.overall_risk.toLowerCase()}`}>
                   {report.overall_risk}
                 </div>
              </div>
              <div className="metric-card">
                 <div className="label">High Risk</div>
                 <div className="value high">{report.summary.high}</div>
              </div>
              <div className="metric-card">
                 <div className="label">Medium Risk</div>
                 <div className="value medium">{report.summary.medium}</div>
              </div>
              <div className="metric-card">
                 <div className="label">Low Risk</div>
                 <div className="value low">{report.summary.low}</div>
              </div>
            </div>

            <div className="issues-list">
              <h3>
                <ShieldAlertIcon />
                Detected Issues 
                <span className="badge">{report.summary.total}</span>
              </h3>
              
              {report.issues.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '2rem', background: 'rgba(16, 185, 129, 0.1)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                  <CheckCircleIcon />
                  <p style={{ color: '#6ee7b7', fontSize: '1.2rem', margin: 0, fontWeight: 500 }}>
                    Excellent code! No security risks or severe code smells detected.
                  </p>
                </div>
              ) : (
                report.issues.map((issue, idx) => (
                  <div key={idx} className={`issue-card ${issue.severity}`}>
                    <div className="issue-header">
                      <div className="issue-header-left">
                        <span className={`issue-severity ${issue.severity}`}>{issue.severity}</span>
                        <span className="issue-title">{issue.type}</span>
                      </div>
                      <span className="issue-line">Line {issue.line}</span>
                    </div>
                    <div className="issue-suggestion">
                      {issue.suggestion}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default App
