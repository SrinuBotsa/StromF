import React, { useState, useEffect } from "react";
import { PRIMARY, BORDER, TEXT, TEXT2, TEXT3, SURFACE2, DANGER } from "../../constants";
import { getSurveyors, getAllowedEmails, addAllowedEmail, removeAllowedEmail } from "../../api/admin.js";

export default function AdminAccess() {
  const [surveyors, setSurveyors]       = useState([]);
  const [emails, setEmails]             = useState([]);
  const [newEmail, setNewEmail]         = useState("");
  const [loading, setLoading]           = useState(true);
  const [adding, setAdding]             = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [error, setError]               = useState("");

  useEffect(() => {
    Promise.all([getSurveyors(), getAllowedEmails()])
      .then(([s, e]) => { setSurveyors(s); setEmails(e); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async () => {
    if (!newEmail.trim()) return;
    setAdding(true); setError("");
    try {
      const added = await addAllowedEmail(newEmail.trim());
      setEmails(p => [...p, added]);
      setNewEmail("");
    } catch(e) {
      setError(e.message || "Failed to add email.");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = (email) => {
    setSelectedEmail(email);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      await removeAllowedEmail(selectedEmail.id);
      setEmails(p => p.filter(e => e.id !== selectedEmail.id));
    } catch(e) {
      setError(e.message || "Failed to remove email.");
    } finally {
      setShowConfirm(false);
      setSelectedEmail(null);
    }
  };

  return (
    <>
      <div className="header">
        <div className="header-title">Surveyors & access</div>
      </div>

      <div className="screen access-screen">

        {error && (
          <div style={{ background:"rgba(224,85,85,.12)", border:`1px solid ${DANGER}`,
              borderRadius:8, padding:"10px 14px", marginBottom:14,
              fontSize:12, color:DANGER }}>
            {error}
          </div>
        )}

        <div className="section-title">Registered surveyors</div>
        <div style={{ maxHeight:300, overflowY:"auto", marginBottom:16 }}>
          {loading
            ? <div style={{ color:TEXT3, fontSize:13, padding:12 }}>Loading…</div>
            : surveyors.length === 0
              ? <div style={{ color:TEXT3, fontSize:13, padding:12 }}>No surveyors yet.</div>
              : surveyors.map(s => {
                  // Cross-reference with the whitelist — this is the real access status
                  const hasAccess = emails.some(e => e.email === s.email);
                  return (
                    <div key={s.id} className="card" style={{ marginBottom:10 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontWeight:600 }}>{s.name}</div>
                          <div style={{ fontSize:12, color:TEXT2 }}>{s.email}</div>
                          <div style={{ fontSize:11, color:TEXT3 }}>{s.phone}</div>
                        </div>
                        <div style={{ textAlign:"right", flexShrink:0, marginLeft:10 }}>
                          <div style={{ fontSize:12, marginBottom:4 }}>
                            {s.submissionCount} submission{s.submissionCount !== 1 ? "s" : ""}
                          </div>
                          <div style={{
                            display:"inline-flex", alignItems:"center", gap:4,
                            fontSize:10, fontWeight:600, padding:"3px 8px",
                            borderRadius:20,
                            background: hasAccess ? "rgba(76,175,80,.15)" : "rgba(229,57,53,.12)",
                            color: hasAccess ? "#4caf50" : "#e57373",
                            border: hasAccess ? "1px solid rgba(76,175,80,.3)" : "1px solid rgba(229,57,53,.3)",
                          }}>
                            <div style={{
                              width:5, height:5, borderRadius:"50%",
                              background: hasAccess ? "#4caf50" : "#e57373",
                            }}/>
                            {hasAccess ? "Access granted" : "Access revoked"}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
          }
        </div>

        <div className="section-title" style={{ marginTop:20 }}>
          Allowed emails (whitelist)
        </div>

        <div style={{ display:"flex", gap:10, marginBottom:12 }}>
          <input value={newEmail}
            onChange={e => setNewEmail(e.target.value)}
            placeholder="Enter surveyor email"
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            style={{ flex:2, padding:"12px", borderRadius:10 }}
            disabled={adding}/>
          <button className="btn-primary" onClick={handleAdd}
            disabled={adding} style={{ flex:1, fontWeight:600 }}>
            {adding ? "…" : "Add"}
          </button>
        </div>

        {loading
          ? <div style={{ color:TEXT3, fontSize:13 }}>Loading…</div>
          : emails.map(e => (
              <div key={e.id} className="card"
                style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <div>
                  <div style={{ fontSize:13 }}>{e.email}</div>
                  <div style={{ fontSize:11, color:TEXT3 }}>
                    Added {new Date(e.createdAt).toLocaleDateString("en-IN")}
                  </div>
                </div>
                <button onClick={() => handleDelete(e)} style={{
                  background:"none", border:"none", cursor:"pointer", padding:4,
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                    stroke="#aaa" strokeWidth="2">
                    <path d="M3 6h18"/><path d="M8 6V4h8v2"/>
                    <rect x="6" y="6" width="12" height="14" rx="2"/>
                    <path d="M10 11v6M14 11v6"/>
                  </svg>
                </button>
              </div>
            ))
        }
      </div>

      {showConfirm && (
        <div style={{
          position:"fixed", top:0, left:0, width:"100%", height:"100%",
          background:"rgba(0,0,0,0.6)", display:"flex", alignItems:"center",
          justifyContent:"center", zIndex:1000,
        }}>
          <div style={{
            background:"#1f2a23", padding:20, borderRadius:16,
            width:"85%", maxWidth:320, textAlign:"center",
          }}>
            <div style={{ fontSize:16, fontWeight:600, marginBottom:10 }}>Remove Email</div>
            <div style={{ fontSize:13, color:TEXT2, marginBottom:20 }}>
              Remove <strong>{selectedEmail?.email}</strong> from whitelist?
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={() => setShowConfirm(false)} style={{
                flex:1, padding:10, borderRadius:10,
                border:"1px solid #555", background:"transparent", color:"#ccc",
              }}>Cancel</button>
              <button onClick={confirmDelete} style={{
                flex:1, padding:10, borderRadius:10,
                background:"#e53935", color:"#fff", border:"none", fontWeight:600,
              }}>Remove</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}