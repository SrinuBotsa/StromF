import React, { useState, useEffect } from "react";
import { TEXT2, TEXT3, PRIMARY, BORDER, DANGER,
         WARN_BG, WARN_TEXT, SURFACE2, TEXT } from "../../constants";
import { getSubmissionById, deleteSubmission, getAuditLog } from "../../api/admin.js";

const PHOTO_KEYS = [
  { label:"Panels",   type:"PANELS"      },
  { label:"Inverter", type:"INVERTER"    },
  { label:"Earth",    type:"EARTH"       },
  { label:"Bill",     type:"CURRENT_BILL"},
  { label:"Aadhar",   type:"AADHAR"      },
  { label:"Doc 1",    type:"DOCUMENT_1"  },
  { label:"Doc 2",    type:"DOCUMENT_2"  },
];

// Professional info row — long values (address) get stacked layout with accent
function InfoRow({ label, value, highlight }) {
  const isEmpty = value === null || value === undefined || value === "";
  const isLong  = !isEmpty && String(value).length > 24;

  if (isLong) {
    return (
      <div style={{
        padding: "10px 0 10px 10px",
        borderBottom: `1px solid ${BORDER}`,
        borderLeft: `3px solid ${PRIMARY}`,
        marginLeft: -1,
      }}>
        <div style={{ fontSize:11, color:TEXT2, textTransform:"uppercase",
            letterSpacing:"0.04em", marginBottom:5, fontWeight:600 }}>
          {label}
        </div>
        <div style={{ fontSize:13, fontWeight:500, wordBreak:"break-word", lineHeight:1.6 }}>
          {value}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display:"flex", justifyContent:"space-between", alignItems:"center",
      padding:"9px 0", borderBottom:`1px solid ${BORDER}`, gap:8,
    }}>
      <span style={{ fontSize:12, color:TEXT2, flexShrink:0 }}>{label}</span>
      <span style={{ fontSize:12, fontWeight:500, textAlign:"right",
          color: highlight ? PRIMARY : "inherit" }}>
        {isEmpty ? <span style={{ color:TEXT3, fontWeight:400 }}>—</span> : value}
      </span>
    </div>
  );
}

export default function AdminDetail({ sub, onBack, onEdit, onDelete }) {
  const [data, setData]               = useState(null);
  const [audit, setAudit]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [confirmDel, setConfirmDel]   = useState(false);
  const [deleting, setDeleting]       = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [showAudit, setShowAudit]     = useState(false);
  const [viewingImage, setViewingImage] = useState(null);

  useEffect(() => {
    if (!sub?.id) return;
    Promise.all([getSubmissionById(sub.id), getAuditLog(sub.id)])
      .then(([d, a]) => { setData(d); setAudit(a); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [sub?.id]);

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteSubmission(sub.id);
      onDelete();
    } catch(e) {
      setDeleteError(e.message || "Delete failed.");
      setDeleting(false);
    }
  };

  const d = data || sub;

  return (
    <>
      <div className="header">
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <button className="back-btn" onClick={onBack}>←</button>
          <div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,.6)" }}>Submissions</div>
            <div style={{ fontSize:15, fontWeight:700, color:"#fff" }}>
              {d?.serviceNumber || d?.svc}
            </div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <span className={`badge badge-${(d?.status||"pending").toLowerCase()}`}>
            {d?.status==="PENDING" ? "Pending" : "Submitted"}
          </span>
          <button onClick={() => onEdit(data||sub)} style={{
            background:SURFACE2, border:`1px solid ${BORDER}`, color:TEXT,
            borderRadius:6, padding:"5px 10px", fontSize:12, cursor:"pointer",
            fontFamily:"'DM Sans',sans-serif",
          }}>Edit</button>
          <button onClick={() => { setConfirmDel(true); setDeleteError(""); }} style={{
            background:DANGER, border:"none",
            color:"#fff", borderRadius:6, padding:"5px 10px", fontSize:12,
            cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:600,
          }}>Delete</button>
        </div>
      </div>

      <div className="screen">
        {loading && (
          <div style={{ color:TEXT3, fontSize:13, padding:24, textAlign:"center" }}>
            Loading…
          </div>
        )}

        {/* Delete confirmation */}
        {confirmDel && (
          <div style={{ background:WARN_BG, border:`1px solid ${WARN_TEXT}`,
              borderRadius:10, padding:14, marginBottom:16 }}>
            <div style={{ fontWeight:600, marginBottom:4, color:WARN_TEXT }}>
              Delete this submission?
            </div>
            <div style={{ fontSize:12, color:TEXT2, marginBottom:10 }}>
              This action cannot be undone.
            </div>
            {deleteError && (
              <div style={{ fontSize:12, color:DANGER, marginBottom:8 }}>{deleteError}</div>
            )}
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={handleDelete} disabled={deleting} style={{
                flex:1, background:DANGER, color:"#fff", border:"none",
                borderRadius:8, padding:10, cursor:"pointer",
                fontFamily:"'DM Sans',sans-serif", fontWeight:600,
              }}>{deleting ? "Deleting…" : "Delete"}</button>
              <button onClick={() => setConfirmDel(false)} style={{
                flex:1, background:SURFACE2, color:TEXT, border:`1px solid ${BORDER}`,
                borderRadius:8, padding:10, cursor:"pointer",
                fontFamily:"'DM Sans',sans-serif",
              }}>Cancel</button>
            </div>
          </div>
        )}

        {!loading && d && (
          <>
            {/* ── Customer details — always show all fields ── */}
            <div className="section-title">Customer details</div>
            <div className="card" style={{ marginBottom:16 }}>
              {[
                ["Name",         d.customerName],
                ["Phone",        d.phone],
                ["Address",      d.address],
                ["Division",     d.division],
                ["Sub-division", d.subDivision],
                ["Section",      d.section],
                ["Distribution", d.distribution],
              ].map(([k, v]) => <InfoRow key={k} label={k} value={v} />)}
            </div>

            {/* ── Installation details — always show all fields ── */}
            <div className="section-title">Installation details</div>
            <div className="card" style={{ marginBottom:16 }}>
              {[
                ["Surveyor",     d.surveyorName,              true],
                ["Inverter S/N", d.inverterSerialNumber,      false],
                ["Panel 1",      d.panelNumbers?.[0]?.panelNumber, false],
                ["Panel 2",      d.panelNumbers?.[1]?.panelNumber, false],
                ["Panel 3",      d.panelNumbers?.[2]?.panelNumber, false],
                ["Panel 4",      d.panelNumbers?.[3]?.panelNumber, false],
                ["Created",      d.createdAt ? new Date(d.createdAt).toLocaleDateString("en-IN") : null, false],
                ["Last updated", d.updatedAt ? new Date(d.updatedAt).toLocaleString("en-IN") : null, false],
              ].map(([k, v, hl]) => <InfoRow key={k} label={k} value={v} highlight={hl} />)}
            </div>

            {/* ── Image viewer modal ── */}
            {viewingImage && (
              <div onClick={() => setViewingImage(null)} style={{
                position:"fixed", top:0, left:0, width:"100%", height:"100%",
                background:"rgba(0,0,0,0.92)", zIndex:2000,
                display:"flex", flexDirection:"column",
                alignItems:"center", justifyContent:"center",
              }}>
                <div style={{ position:"absolute", top:16, right:16 }}>
                  <button onClick={() => setViewingImage(null)} style={{
                    background:"rgba(255,255,255,.15)", border:"none", color:"#fff",
                    borderRadius:"50%", width:36, height:36, fontSize:18,
                    cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center",
                  }}>✕</button>
                </div>
                <img src={viewingImage.url} alt={viewingImage.label}
                  style={{ maxWidth:"92%", maxHeight:"80vh", borderRadius:12, objectFit:"contain" }}
                  onClick={e => e.stopPropagation()} />
                <div style={{ color:"#ccc", marginTop:12, fontSize:13 }}>{viewingImage.label}</div>
              </div>
            )}

            <div className="section-title">Uploaded photos</div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:20 }}>
              {PHOTO_KEYS.map(({ label, type }) => {
                const img = (d.images || []).find(i => i.imageType === type);
                return (
                  <div key={type}
                    onClick={() => img && setViewingImage({ url:img.imageUrl, label })}
                    style={{
                      width:64, height:64, borderRadius:8,
                      border:`1px solid ${img ? PRIMARY : BORDER}`,
                      background:SURFACE2, display:"flex", flexDirection:"column",
                      alignItems:"center", justifyContent:"center", gap:3,
                      cursor:img ? "pointer" : "default", overflow:"hidden",
                    }}>
                    {img
                      ? <img src={img.imageUrl} alt={label}
                          style={{ width:64, height:64, objectFit:"cover" }}/>
                      : <div style={{ fontSize:12, color:TEXT3 }}>—</div>
                    }
                    <span style={{ fontSize:9, color:img ? PRIMARY : TEXT3 }}>{label}</span>
                  </div>
                );
              })}
            </div>

            {/* ── Audit log ── */}
            {audit.length > 0 && (
              <>
                <button onClick={() => setShowAudit(p=>!p)} style={{
                  background:"transparent", border:`1px solid ${BORDER}`,
                  color:TEXT2, borderRadius:8, padding:"8px 14px", fontSize:12,
                  cursor:"pointer", fontFamily:"'DM Sans',sans-serif", marginBottom:12,
                  width:"100%",
                }}>
                  {showAudit ? "Hide" : "Show"} edit history ({audit.length})
                </button>

                {showAudit && audit.map(a => (
                  <div key={a.id} className="card" style={{ marginBottom:8, padding:"10px 14px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                      <span style={{ fontSize:11, color:PRIMARY, fontWeight:600 }}>
                        {a.editedByEmail}
                      </span>
                      <span style={{ fontSize:11, color:TEXT3 }}>
                        {new Date(a.editedAt).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div style={{ fontSize:12, color:TEXT2 }}>{a.editNote}</div>
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
