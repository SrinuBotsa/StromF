import React, { useRef, useState, useEffect } from "react";
import {
  TEXT2, TEXT3, PRIMARY, PRIMARY_DARK, BORDER,
  WARN_TEXT, SURFACE2, TEXT,
} from "../../constants";
import { NavIcons } from "../../constants";
import { getStats, getWeeklyStats, getSubmissions } from "../../api/admin.js";

function SubmissionRow({ s, onView }) {
  const isPending = s.status === "PENDING";
  return (
    <div style={{
      display:"grid", gridTemplateColumns:"2fr 2fr 1fr auto",
      gap:4, alignItems:"center", padding:"10px 4px",
      borderBottom:`1px solid ${BORDER}`,
    }}>
      <div>
        <div style={{ fontSize:12, fontFamily:"'DM Mono',monospace", color:PRIMARY }}>
          {s.serviceNumber}
        </div>
        <div style={{ fontSize:13, fontWeight:500 }}>{s.customerName}</div>
      </div>
      <div style={{ fontSize:12, color:TEXT2 }}>
        {s.surveyorName || "—"}
        <br/>
        <span style={{ fontSize:11, color:TEXT3 }}>{s.division}</span>
      </div>
      <span className={`badge badge-${s.status.toLowerCase()}`} style={{ fontSize:10 }}>
        {isPending ? "Pending" : "Submitted"}
      </span>
      <button onClick={() => onView(s)} style={{
        background:SURFACE2, border:`1px solid ${BORDER}`, color:TEXT,
        borderRadius:6, padding:"5px 10px", fontSize:12, cursor:"pointer",
        fontFamily:"'DM Sans',sans-serif",
      }}>View</button>
    </div>
  );
}

function WeekChart({ days }) {
  const [active, setActive] = useState(null);
  const max = Math.max(...days.map(d => d.count), 1);

  return (
    <div className="card" style={{ marginBottom:16, padding:16 }}>
      <div style={{ display:"flex", justifyContent:"space-between" }}>
        <div style={{ fontSize:18, fontWeight:700 }}>This week</div>
        <div style={{ fontSize:12, color:"#aaa" }}>submissions / day</div>
      </div>
      <div style={{ marginTop:20, height:220, display:"flex",
          alignItems:"flex-end", gap:10, position:"relative" }}>
        {days.map((item, index) => (
          <div key={item.dayLabel} onClick={() => setActive(index)}
            style={{ flex:1, display:"flex", flexDirection:"column",
                alignItems:"center", cursor:"pointer", position:"relative" }}>
            {active === index && (
              <div style={{
                position:"absolute", bottom:`${(item.count / max) * 180 + 20}px`,
                background:"#111", color:"#fff", padding:"10px 14px",
                borderRadius:10, fontSize:12, textAlign:"center",
                boxShadow:"0 4px 12px rgba(0,0,0,0.4)", zIndex:10,
              }}>
                <div style={{ marginTop:4 }}>
                  <span style={{ color:"#aaa" }}>count: </span>
                  <span style={{ color:"#f5a623" }}>{item.count}</span>
                </div>
              </div>
            )}
            <div style={{
              width:"100%", maxWidth:40,
              height:`${(item.count / max) * 180}px`,
              minHeight: item.count > 0 ? 8 : 2,
              background:"#E0A243", borderRadius:10, transition:"0.2s",
            }}/>
            <div style={{ marginTop:8, fontSize:12, color:"#aaa" }}>
              {item.dayLabel}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard({ onView, onNew, onExport, onBulkImport, onTab, tab }) {
  const [filter, setFilter]         = useState("All status");
  const [search, setSearch]         = useState("");
  const [showActions, setShowActions] = useState(false);
  const [stats, setStats]           = useState({ total:0, pending:0, submitted:0, surveyorCount:0 });
  const [weekDays, setWeekDays]     = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading]       = useState(true);
  const importInputRef              = useRef(null);

  useEffect(() => {
    Promise.all([getStats(), getWeeklyStats(), getSubmissions({ size:50 })])
      .then(([s, w, subs]) => {
        setStats(s);
        setWeekDays(w.days || []);
        setSubmissions(subs.content || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = submissions.filter(s => {
    if (filter === "Pending"   && s.status !== "PENDING")   return false;
    if (filter === "Submitted" && s.status !== "SUBMITTED") return false;
    if (search &&
      !s.customerName?.toLowerCase().includes(search.toLowerCase()) &&
      !s.serviceNumber?.includes(search)) return false;
    return true;
  });

  const recent = submissions.slice(0, 3);

  return (
    <>
      <div className="header">
        <div><div className="header-title">H E L I O S</div></div>
        {tab === "dash" && (
          <div className="avatar" style={{ background:PRIMARY_DARK, cursor:"pointer" }}
            onClick={() => onTab("profile")}>A</div>
        )}
      </div>

      <div className="screen">
        {tab === "dash" && (
          <>
            {/* Stat cards */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr",
                gap:10, marginBottom:16 }}>
              <div className="stat-card">
                <div className="stat-num">{loading ? "…" : stats.total}</div>
                <div className="stat-label">Total</div>
              </div>
              <div className="stat-card">
                <div className="stat-num" style={{ color:WARN_TEXT }}>
                  {loading ? "…" : stats.pending}
                </div>
                <div className="stat-label">Pending</div>
              </div>
              <div className="stat-card">
                <div className="stat-num" style={{ color:PRIMARY }}>
                  {loading ? "…" : stats.submitted}
                </div>
                <div className="stat-label">Submitted</div>
              </div>
              <div className="stat-card">
                <div className="stat-num">{loading ? "…" : stats.surveyorCount}</div>
                <div className="stat-label">Surveyors</div>
              </div>
            </div>

            {/* Add / Import + Export */}
            <div style={{ display:"flex", gap:8, marginBottom:12, position:"relative" }}>
              <div style={{ flex:1, position:"relative" }}>
                <button onClick={() => setShowActions(p => !p)} style={{
                  width:"100%", background:PRIMARY, color:"#fff", border:"none",
                  borderRadius:8, padding:"10px", fontSize:13, fontWeight:600,
                  cursor:"pointer", fontFamily:"'DM Sans',sans-serif",
                }}>Add / Import</button>

                {showActions && (
                  <div style={{
                    position:"absolute", top:"calc(100% + 8px)", left:0, right:0,
                    background:SURFACE2, border:`1px solid ${BORDER}`, borderRadius:10,
                    overflow:"hidden", zIndex:20, boxShadow:"0 8px 24px rgba(0,0,0,.24)",
                  }}>
                    <button onClick={() => { setShowActions(false); onNew(); }} style={{
                      width:"100%", background:"transparent", color:TEXT, border:"none",
                      padding:"12px 14px", textAlign:"left", fontSize:13, cursor:"pointer",
                      fontFamily:"'DM Sans',sans-serif", borderBottom:`1px solid ${BORDER}`,
                    }}>Add record</button>
                    <button onClick={() => { setShowActions(false); onBulkImport(); }} style={{
                      width:"100%", background:"transparent", color:TEXT, border:"none",
                      padding:"12px 14px", textAlign:"left", fontSize:13, cursor:"pointer",
                      fontFamily:"'DM Sans',sans-serif",
                    }}>Bulk import</button>
                  </div>
                )}
              </div>

              <button onClick={onExport} style={{
                flex:1, background:SURFACE2, color:TEXT, border:`1px solid ${BORDER}`,
                borderRadius:8, padding:"10px", fontSize:13, cursor:"pointer",
                fontFamily:"'DM Sans',sans-serif",
              }}>↓ Export</button>
            </div>

            {/* Weekly chart */}
            {weekDays.length > 0 && <WeekChart days={weekDays} />}

            {/* Recent submissions */}
            <div className="card" style={{ marginBottom:16, padding:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ fontSize:18, fontWeight:700 }}>Recent submissions</div>
                <button onClick={() => onTab("subs")} style={{
                  background:"transparent", border:"none", color:WARN_TEXT,
                  fontSize:14, cursor:"pointer", padding:0,
                  fontFamily:"'DM Sans',sans-serif",
                }}>All →</button>
              </div>
              <div style={{ fontSize:11, color:TEXT3, display:"grid",
                  gridTemplateColumns:"2fr 2fr 1fr 1fr", gap:4,
                  marginTop:18, marginBottom:8, padding:"0 4px" }}>
                <span>Customer</span><span>Surveyor</span>
                <span>Status</span><span/>
              </div>
              {loading
                ? <div style={{ color:TEXT3, fontSize:13, padding:12 }}>Loading…</div>
                : recent.map(s => <SubmissionRow key={s.id} s={s} onView={onView}/>)
              }
            </div>
          </>
        )}

        {tab === "subs" && (
          <>
            <div style={{ position:"relative", marginBottom:10 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                style={{ position:"absolute", left:12, top:"40%",
                    transform:"translateY(-50%)", width:16, height:16,
                    opacity:.6, pointerEvents:"none" }}>
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search name, service no., surveyor"
                style={{ marginBottom:10, paddingLeft:38, width:"100%" }}/>
            </div>

            <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:14 }}>
              {["All status","Pending","Submitted"].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  padding:"5px 12px", borderRadius:20,
                  border:`1px solid ${filter===f ? PRIMARY : BORDER}`,
                  background: filter===f ? PRIMARY : "transparent",
                  color: filter===f ? "#fff" : TEXT2,
                  fontSize:11, cursor:"pointer",
                  fontFamily:"'DM Sans',sans-serif",
                }}>{f}</button>
              ))}
            </div>

            <div style={{ fontSize:11, color:TEXT3, display:"grid",
                gridTemplateColumns:"2fr 2fr 1fr 1fr", gap:4,
                marginBottom:8, padding:"0 4px" }}>
              <span>Customer</span><span>Surveyor</span>
              <span>Status</span><span/>
            </div>

            {loading
              ? <div style={{ color:TEXT3, fontSize:13, padding:12 }}>Loading…</div>
              : filtered.map(s => <SubmissionRow key={s.id} s={s} onView={onView}/>)
            }
          </>
        )}
      </div>

      {tab !== "profile" && (
        <div className="nav-bar">
          <div className={`nav-item${tab==="dash"?" active":""}`}
            onClick={() => onTab("dash")}>
            {NavIcons.home(tab==="dash")}<span>Dashboard</span>
          </div>
          <div className={`nav-item${tab==="subs"?" active":""}`}
            onClick={() => onTab("subs")}>
            {NavIcons.jobs(tab==="subs")}<span>Submissions</span>
          </div>
        </div>
      )}
    </>
  );
}