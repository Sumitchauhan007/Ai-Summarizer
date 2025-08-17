"use client";
import React, { useState, useRef } from "react";
import './MeetingSummarizer.css';

export default function Page() {
  const [transcript, setTranscript] = useState("");
  const [instruction, setInstruction] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [emails, setEmails] = useState("");
  const [subject, setSubject] = useState("Meeting Summary");
  const [notice, setNotice] = useState(null);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    const text = await file.text();
    setTranscript(text);
    setFileName(file.name);
    setFileSize((file.size / 1024).toFixed(1) + " KB");
  };

  const onFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (file) await handleFile(file);
  };

  const onDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
if (file && file.type === "text/plain") {
  await handleFile(file);
}

  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const clearFile = () => {
    setTranscript("");
    setFileName("");
    setFileSize("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const generate = async () => {
    if (!transcript.trim()) {
      setNotice("Please provide a transcript.");
      return;
    }
    setNotice(null);
    setLoading(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, instruction }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to summarize");
      setSummary(data.summary || "");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setLoading(false);
    }
  };

  const sendEmail = async () => {
    const to = emails.split(/[ ,;\n]/).map(s => s.trim()).filter(Boolean);
    if (to.length === 0) {
      setNotice("Enter at least one recipient email.");
      return;
    }
    if (!summary.trim()) {
      setNotice("Generate or write a summary first.");
      return;
    }
    setNotice(null);
    setLoading(true);
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, body: summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send email");
      setNotice("✅ Email sent successfully");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ms-root">
      <div className="ms-main">
        <div className="ms-header">
          <h1>AI-Powered Meeting Notes Summarizer</h1>
          <p>
            Upload meeting transcripts, customize AI prompts, and share summaries via email
          </p>
        </div>

        {/* Step 1: Upload Transcript */}
        <div className="ms-step">
          <div className="ms-step-title">1. Upload Transcript</div>
          <div
            className={`ms-card ms-file-upload-area${isDragging ? " dragover" : ""}`}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="ms-file-upload-icon">
              <svg height="42" width="42" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
              </svg>
            </div>
            <div className="ms-file-upload-info">
              Drag and drop your transcript file here or click to browse
            </div>
            <div className="ms-file-upload-support">
              Supports .txt files up to 10MB
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              onChange={onFileSelect}
              style={{display: 'none'}}
            />
          </div>
          <div className="ms-two-cols">
            {/* File Details */}
            <div className="ms-file-details">
              <div className="ms-file-details-title">File Details</div>
              <div>
                <span style={{color:"#aaa"}}>Name:</span>
                <span style={{marginLeft:8}}>{fileName || "No file selected"}</span>
              </div>
              <div>
                <span style={{color:"#aaa"}}>Size:</span>
                <span style={{marginLeft:8}}>{fileSize || "-"}</span>
              </div>
              {fileName && (
                <button onClick={clearFile} className="ms-clear-btn">Clear File</button>
              )}
            </div>
            {/* Content Preview */}
            <div className="ms-content-preview">
              <div className="ms-content-preview-title">Content Preview</div>
              <div className="ms-content-preview-content">
                {transcript ? transcript.slice(0, 200) + "..." : "Content will appear here..."}
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Custom Instructions */}
        <div className="ms-step">
          <div className="ms-step-title">2. Customize AI Instructions</div>
          <div className="ms-card">
            <input
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="e.g., Focus on decisions and action items..."
              className="ms-input"
            />
            <button
              onClick={generate}
              disabled={loading || !transcript}
              className="ms-btn"
            >
              {loading ? "Generating..." : "Generate Summary"}
            </button>
          </div>
        </div>

        {/* Step 3: Summary & Email */}
        {summary && (
          <div className="ms-step">
            <div className="ms-step-title">3. Review & Share</div>
            <div className="ms-card" style={{marginBottom:18}}>
              <div style={{fontWeight:600, fontSize:'1.12rem', marginBottom:'1rem'}}>Generated Summary</div>
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={12}
                className="ms-textarea"
              />
            </div>
            <div className="ms-card">
              <div style={{fontWeight:600, fontSize:'1.12rem', marginBottom:'1rem'}}>Share via Email</div>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
                className="ms-input"
              />
              <textarea
                value={emails}
                onChange={(e) => setEmails(e.target.value)}
                rows={3}
                placeholder="Enter recipient emails (comma-separated)"
                className="ms-textarea"
              />
              <button
                onClick={sendEmail}
                disabled={loading}
                className="ms-btn ms-btn-success"
              >
                Send Email
              </button>
            </div>
          </div>
        )}

        {/* Notice */}
        {notice && (
          <div className={`ms-notice ${notice.includes('✅') ? "ms-notice-success" : "ms-notice-error"}`}>
            {notice}
          </div>
        )}
      </div>
    </div>
  );
}
