import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.body.className = darkMode ? "dark" : "";
  }, [darkMode]);

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === "application/pdf") {
      setFile(droppedFile);
      setError("");
    } else {
      setError("Please upload a PDF file only");
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please upload a PDF annual report");
      return;
    }

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const apiUrl = import.meta.env.VITE_API_URL;

      const res = await fetch(`${apiUrl}/extract-income-statement`, {
        method: "POST",
      body: formData,
      });

      if (!res.ok) throw new Error();
      const blob = await res.blob();
      setDownloadUrl(URL.createObjectURL(blob));
    } catch {
      setError("Extraction failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "☀ Light" : "🌙 Dark"}
      </button>

      <div className="card">
        <h1>Financial Research Portal</h1>
        <p className="subtitle">Extract income statement data from annual reports</p>

        <div
  className={`upload-box ${dragActive ? "drag-active" : ""}`}
  onDragOver={(e) => {
    e.preventDefault();
    setDragActive(true);
  }}
  onDragLeave={() => setDragActive(false)}
  onDrop={(e) => {
    e.preventDefault();
    setDragActive(false);
    setFile(e.dataTransfer.files[0]);
  }}
  onClick={() => document.getElementById("fileInput").click()}
>
  <input
    id="fileInput"
    type="file"
    accept="application/pdf"
    hidden
    onChange={(e) => setFile(e.target.files[0])}
  />

  {!file ? (
    <>
      <div className="upload-icon">📄</div>
      <div className="upload-text">
        <strong>Click to upload</strong> or drag & drop
      </div>
      <div className="upload-subtext">PDF files only</div>
    </>
  ) : (
    <div className="file-selected">✅ {file.name}</div>
  )}
</div>


        {file && <p className="file">📄 {file.name}</p>}

        <button onClick={handleSubmit} disabled={loading}>
          {loading ? <span className="spinner" /> : "Extract Income Statement"}
        </button>

        {error && <p className="error">{error}</p>}

        {downloadUrl && (
          <a className="download" href={downloadUrl} download="income_statement.csv">
            Download CSV
          </a>
        )}
      </div>
    </div>
  );
}
