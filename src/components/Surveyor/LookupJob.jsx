import React, { useState } from "react";
import { TEXT2, PRIMARY, BORDER, WARN_BG, WARN_TEXT, SURFACE2, TEXT } from "../../constants";
import { lookupByServiceNumber } from "../../api/surveyor.js";

export default function LookupJob({ onFound, onBack }) {
  const [svc, setSvc]         = useState("");
  const [found, setFound]     = useState(null);    // submission object
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleLookup = async () => {
    if (!svc.trim()) return;
    setLoading(true);
    setFound(null);
    setNotFound(false);
    setError("");
    try {
      const result = await lookupByServiceNumber(svc.trim());
      setFound(result);
    } catch(e) {
      if (e.message?.includes("404") || e.message?.toLowerCase().includes("not found")) {
        setNotFound(true);
      } else {
        setError(e.message || "Lookup failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="header">
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <button className="back-btn" onClick={onBack}>←</button>
          <span style={{ fontWeight:700, fontSize:16, color:"#fff" }}>
            Lookup submission
          </span>
        </div>
      </div>

      <div className="screen">
        <div style={{ fontSize:13, color:TEXT2, marginBottom:16 }}>
          Enter the service number from the customer's bill to pull up the job details.
        </div>

        <div className="field">
          <div className="label">Service Number</div>
          <input
            value={svc}
            onChange={e => setSvc(e.target.value)}
            placeholder="SVC-2024-0421"
            onKeyDown={e => e.key === "Enter" && handleLookup()}
            disabled={loading}
          />
        </div>

        <button className="btn-primary" onClick={handleLookup} disabled={loading}>
          {loading ? "Searching…" : "Find submission →"}
        </button>

        {error && (
          <div style={{ marginTop:16, padding:12, background:"rgba(224,85,85,.12)",
              borderRadius:8, color:"#e05555", fontSize:13 }}>
            {error}
          </div>
        )}

        {notFound && (
          <div style={{ marginTop:16, padding:12, background:WARN_BG,
              borderRadius:8, color:WARN_TEXT, fontSize:13 }}>
            No job found with this service number.
          </div>
        )}

        {found && (
          <div className="card" style={{ marginTop:20, borderColor:PRIMARY }}>
            <div style={{ fontSize:12, color:PRIMARY, fontWeight:600, marginBottom:8 }}>
              ✓ Job found
            </div>
            <div style={{ fontSize:14, fontWeight:600, marginBottom:4 }}>
              {found.serviceNumber}
            </div>
            <div style={{ fontSize:13, color:TEXT2, marginBottom:2 }}>
              {found.customerName}
            </div>
            <div style={{ fontSize:12, color:TEXT2 }}>
              {found.division}{found.section ? ` · ${found.section}` : ""}
            </div>
            <span className={`badge badge-${found.status.toLowerCase()}`}
              style={{ marginTop:8, display:"inline-block" }}>
              {found.status === "PENDING" ? "Pending" : "Submitted"}
            </span>
            <button className="btn-primary" style={{ marginTop:12 }}
              onClick={() => onFound(found)}>
              Open & fill form →
            </button>
          </div>
        )}
      </div>
    </>
  );
}