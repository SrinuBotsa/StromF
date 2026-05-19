import React, { useEffect, useState } from "react";
import { TEXT2, PRIMARY, BORDER, WARN_TEXT, SUCCESS_TEXT } from "../../constants";
import { NavIcons } from "../../constants";
import { getTodaySubmissions, getMySubmissions } from "../../api/surveyor.js";

export default function SurveyorHome({ onNewJob, onViewJob, onTabChange, tab }) {
  const [todayJobs, setTodayJobs]   = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading]       = useState(true);

  const token = localStorage.getItem('helios_token_surveyor');
  let surveyorName = "Surveyor";
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      surveyorName = payload.name || payload.sub?.split('@')[0] || "Surveyor";
    } catch {}
  }

  useEffect(() => {
    Promise.all([getTodaySubmissions(), getMySubmissions({ size:1 })])
      .then(([today, all]) => {
        setTodayJobs(today.content || []);
        setTotalCount(all.totalElements || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="header">
        <div>
          <div className="header-title">H E L I O S</div>
          <div style={{ fontSize:12, color:"rgba(255,255,255,.7)", marginTop:2 }}>
            Welcome back, {surveyorName}
          </div>
        </div>
        {/* Avatar removed */}
      </div>

      <div className="screen">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr",
            gap:10, marginBottom:20 }}>
          <div className="stat-card">
            <div className="stat-num">{loading ? "…" : todayJobs.length}</div>
            <div className="stat-label">Today's submissions</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{loading ? "…" : totalCount}</div>
            <div className="stat-label">Total submitted</div>
          </div>
        </div>

        <div className="section-title">Today's submissions</div>

        {loading && (
          <div style={{ color:"#6a7a6a", fontSize:13, padding:12 }}>Loading…</div>
        )}

        {!loading && todayJobs.length === 0 && (
          <div style={{ color:"#6a7a6a", fontSize:13, padding:12 }}>
            No submissions today yet.
          </div>
        )}

        {todayJobs.map(j => (
          <div key={j.id} className="card"
            style={{ marginBottom:10, cursor:"pointer" }}
            onClick={() => onViewJob(j)}>
            <div style={{ display:"flex", alignItems:"flex-start",
                justifyContent:"space-between" }}>
              <div>
                <div style={{ fontWeight:600, fontSize:14 }}>{j.customerName}</div>
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:12,
                    color:PRIMARY, marginTop:2 }}>{j.serviceNumber}</div>
                <div style={{ fontSize:12, color:TEXT2, marginTop:4 }}>
                  {j.division}{j.section ? ` · ${j.section}` : ""}
                </div>
              </div>
              <span className={`badge badge-${j.status.toLowerCase()}`}>
                {j.status === "PENDING" ? "Pending" : "Submitted"}
              </span>
            </div>
          </div>
        ))}

        <button className="btn-primary" onClick={onNewJob}
          style={{ marginTop:16, borderRadius:"50%", width:48,
              height:48, fontSize:24, padding:0 }}>
          +
        </button>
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