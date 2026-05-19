import React, { useState, useEffect } from "react";
import { TEXT2, TEXT3, PRIMARY, BORDER, SURFACE2, TEXT } from "../../constants";
import { NavIcons } from "../../constants";
import { getMySubmissions } from "../../api/surveyor.js";

export default function AllSubmissions({ tab, onTabChange, onViewJob }) {
  const [submissions, setSubmissions] = useState([]);
  const [filter, setFilter]           = useState("All");
  const [search, setSearch]           = useState("");
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    getMySubmissions({ size:100 })
      .then(res => setSubmissions(res.content || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = submissions.filter(s => {
    if (filter === "Pending"   && s.status !== "PENDING")   return false;
    if (filter === "Submitted" && s.status !== "SUBMITTED") return false;
    if (search &&
      !s.customerName?.toLowerCase().includes(search.toLowerCase()) &&
      !s.serviceNumber?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <div className="header">
        <div className="header-title">All Submissions</div>
      </div>

      <div className="screen">
        {/* Search */}
        <div style={{ position:"relative", marginBottom:10 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            style={{ position:"absolute", left:12, top:"50%",
                transform:"translateY(-50%)", width:15, height:15,
                opacity:.5, pointerEvents:"none" }}>
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or service number…"
            style={{ paddingLeft:36 }}/>
        </div>

        {/* Filter pills */}
        <div style={{ display:"flex", gap:6, marginBottom:14 }}>
          {["All","Pending","Submitted"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding:"5px 14px", borderRadius:20, fontSize:11,
              border:`1px solid ${filter===f ? PRIMARY : BORDER}`,
              background: filter===f ? PRIMARY : "transparent",
              color: filter===f ? "#fff" : TEXT2,
              cursor:"pointer", fontFamily:"'DM Sans',sans-serif",
            }}>{f}</button>
          ))}
        </div>

        {loading && (
          <div style={{ color:TEXT3, fontSize:13, padding:12 }}>Loading…</div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ color:TEXT3, fontSize:13, padding:12 }}>
            No submissions found.
          </div>
        )}

        {filtered.map(s => (
          <div key={s.id} className="card"
            style={{ marginBottom:10, cursor:"pointer" }}
            onClick={() => onViewJob(s)}>
            <div style={{ display:"flex", alignItems:"flex-start",
                justifyContent:"space-between" }}>
              <div>
                <div style={{ fontWeight:600, fontSize:14 }}>{s.customerName}</div>
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:12,
                    color:PRIMARY, marginTop:2 }}>{s.serviceNumber}</div>
                <div style={{ fontSize:12, color:TEXT2, marginTop:4 }}>
                  {s.division}{s.section ? ` · ${s.section}` : ""}
                  <span style={{ marginLeft:8, color:TEXT3 }}>
                    {s.createdAt ? new Date(s.createdAt).toLocaleDateString("en-IN") : ""}
                  </span>
                </div>
              </div>
              <span className={`badge badge-${s.status.toLowerCase()}`}>
                {s.status === "PENDING" ? "Pending" : "Submitted"}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="nav-bar">
        <div className={`nav-item${tab==="home"?" active":""}`}
          onClick={() => onTabChange("home")}>
          {NavIcons.home(tab==="home")}<span>Home</span>
        </div>
        <div className={`nav-item${tab==="jobs"?" active":""}`}
          onClick={() => onTabChange("jobs")}>
          {NavIcons.jobs(tab==="jobs")}<span>All Submissions</span>
        </div>
        <div className={`nav-item${tab==="profile"?" active":""}`}
          onClick={() => onTabChange("profile")}>
          {NavIcons.profile(tab==="profile")}<span>Profile</span>
        </div>
      </div>
    </>
  );
}