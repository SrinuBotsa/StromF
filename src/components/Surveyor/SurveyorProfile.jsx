import React, { useEffect, useState } from "react";
import { TEXT2, TEXT3, PRIMARY, PRIMARY_DARK } from "../../constants";
import { NavIcons } from "../../constants";
import { clearAuth } from "../../api/client.js";
import { getMySubmissions } from "../../api/surveyor.js";

export default function SurveyorProfile({ tab, onTabChange, onSignOut }) {
  const [totalCount, setTotalCount] = useState(null);

  // Decode name and email from JWT
  const token = localStorage.getItem('helios_token_surveyor');
  let name  = "Surveyor";
  let email = "";
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      email = payload.sub  || "";
      name  = payload.name || email.split('@')[0] || "Surveyor";
    } catch {}
  }

  useEffect(() => {
    getMySubmissions({ size:1 })
      .then(res => setTotalCount(res.totalElements || 0))
      .catch(console.error);
  }, []);

  const handleSignOut = () => {
    clearAuth('ROLE_SURVEYOR');
    onSignOut();
  };

  return (
    <>
      <div className="header">
        <div className="header-title">Profile</div>
      </div>

      <div className="screen">
        <div style={{ display:"flex", flexDirection:"column",
            alignItems:"center", padding:"24px 0 20px" }}>
          <div className="avatar" style={{ width:64, height:64,
              fontSize:22, marginBottom:12, background:PRIMARY_DARK }}>
            {name[0]?.toUpperCase() || "S"}
          </div>
          <div style={{ fontSize:18, fontWeight:700 }}>{name}</div>
          <div style={{ fontSize:13, color:TEXT2, marginTop:2 }}>{email}</div>
          {totalCount !== null && (
            <div style={{ fontSize:12, color:TEXT3, marginTop:6 }}>
              {totalCount} total submission{totalCount !== 1 ? "s" : ""}
            </div>
          )}
        </div>

        <button className="btn-outline" onClick={handleSignOut}>
          Sign out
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