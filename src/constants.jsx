import React from "react";

export const PRIMARY = "#4e9d8a";
export const PRIMARY_DARK = "#3d8070";
export const PRIMARY_LIGHT = "#e8f5f2";
export const BG = "#1a1f1a";
export const SURFACE = "#232923";
export const SURFACE2 = "#2a312a";
export const BORDER = "#3a433a";
export const TEXT = "#e8ede8";
export const TEXT2 = "#9aaa9a";
export const TEXT3 = "#6a7a6a";
export const DANGER = "#e05555";
export const WARN_BG = "#3a2e1a";
export const WARN_TEXT = "#f0a030";
export const SUCCESS_BG = "#1a3025";
export const SUCCESS_TEXT = "#4e9d8a";

export const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');

*{box-sizing:border-box;margin:0;padding:0}

body{
  background:${BG};
  color:${TEXT};
  font-family:'DM Sans',sans-serif;
  min-height:100vh
}

.app{
  max-width:420px;
  margin:0 auto;
  min-height:100vh;
  display:flex;
  flex-direction:column;
  position:relative;
  overflow:hidden
}

input,select,textarea{
  background:${SURFACE2};
  border:1px solid ${BORDER};
  color:${TEXT};
  border-radius:8px;
  padding:12px 14px;
  width:100%;
  font-family:'DM Sans',sans-serif;
  font-size:14px;
  outline:none;
  transition:border .2s
}

input:focus,select:focus{border-color:${PRIMARY}}
input::placeholder{color:${TEXT3}}

.btn-primary{
  background:${PRIMARY};
  color:#fff;
  border:none;
  border-radius:10px;
  padding:14px;
  font-size:15px;
  font-weight:600;
  cursor:pointer;
  width:100%;
  font-family:'DM Sans',sans-serif;
  transition:background .2s
}

.btn-primary:hover{background:${PRIMARY_DARK}}

.btn-outline{
  background:transparent;
  color:${DANGER};
  border:1px solid ${DANGER};
  border-radius:10px;
  padding:12px;
  font-size:14px;
  font-weight:500;
  cursor:pointer;
  width:100%;
  font-family:'DM Sans',sans-serif
}

// .header{
//   background:${PRIMARY};
//   padding:14px 16px;
//   display:flex;
//   align-items:center;
//   justify-content:space-between;
//   flex-shrink:0
// }

.header{
  background:${PRIMARY};
  height:64px;              /* 🔥 FIXED HEIGHT */
  padding:0 16px;           /* remove vertical padding */
  display:flex;
  align-items:center;
  justify-content:space-between;
  flex-shrink:0
}

.header-title{
  font-size:17px;
  font-weight:700;
  color:#fff;
  display:flex;
  align-items:center;
  gap:8px
}

.logo-star{width:22px;height:22px;color:#fff}

/* ✅ FIXED HERE */
.screen{
  flex:1;
  overflow-y:auto;
  padding:12px 16px 80px;  /* 🔥 FIX APPLIED */
}
  .access-screen{
  padding-top:10px;
}

/* optional fine-tune */
.header + .screen{
  padding-top:12px;
}

.screen::-webkit-scrollbar{width:4px}
.screen::-webkit-scrollbar-track{background:transparent}
.screen::-webkit-scrollbar-thumb{background:${BORDER};border-radius:4px}

.label{
  font-size:11px;
  font-weight:600;
  color:${TEXT2};
  letter-spacing:.08em;
  text-transform:uppercase;
  margin-bottom:6px
}

.field{margin-bottom:16px}

.nav-bar{
  position:fixed;
  bottom:0;
  left:50%;
  transform:translateX(-50%);
  width:100%;
  max-width:420px;
  background:${SURFACE};
  border-top:1px solid ${BORDER};
  display:flex;
  z-index:100
}

.nav-item{
  flex:1;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:10px 4px 14px;
  cursor:pointer;
  color:${TEXT3};
  font-size:11px;
  gap:4px;
  transition:color .15s
}

.nav-item.active{color:${PRIMARY}}

.card{
  background:${SURFACE};
  border:1px solid ${BORDER};
  border-radius:12px;
  padding:14px
}

.badge{
  display:inline-block;
  font-size:11px;
  font-weight:600;
  border-radius:6px;
  padding:3px 8px
}

.badge-pending{background:${WARN_BG};color:${WARN_TEXT}}
.badge-submitted{background:${SUCCESS_BG};color:${SUCCESS_TEXT}}
.badge-done{background:${SUCCESS_BG};color:${SUCCESS_TEXT}}

.link{color:${PRIMARY};cursor:pointer;font-size:13px}

.divider{height:1px;background:${BORDER};margin:16px 0}

.stat-card{
  background:${SURFACE2};
  border-radius:10px;
  padding:12px 14px;
  text-align:center
}

.stat-num{font-size:26px;font-weight:700;color:${TEXT}}
.stat-label{font-size:11px;color:${TEXT2};margin-top:2px}

.avatar{
  width:40px;
  height:40px;
  border-radius:50%;
  background:${PRIMARY};
  color:#fff;
  display:flex;
  align-items:center;
  justify-content:center;
  font-weight:700;
  font-size:15px;
  flex-shrink:0
}

.progress-bar{
  height:3px;
  background:${BORDER};
  border-radius:3px;
  margin:16px 0
}

.progress-fill{
  height:100%;
  border-radius:3px;
  background:${PRIMARY};
  transition:width .3s
}

.otp-boxes{display:flex;gap:8px}

.otp-box{
  width:44px;
  height:52px;
  border:1px solid ${BORDER};
  border-radius:8px;
  background:${SURFACE2};
  color:${TEXT};
  font-size:20px;
  font-weight:700;
  text-align:center;
  font-family:'DM Mono',monospace;
  transition:border .2s
}

.otp-box:focus{border-color:${PRIMARY};outline:none}

.photo-grid{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:8px
}

.photo-cell{
  aspect-ratio:1;
  border:1.5px dashed ${BORDER};
  border-radius:10px;
  background:${SURFACE2};
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  cursor:pointer;
  gap:4px;
  transition:border .2s
}

.photo-cell:hover{border-color:${PRIMARY}}
.photo-cell.filled{border-style:solid;border-color:${PRIMARY}}

.photo-cell-label{
  font-size:10px;
  color:${TEXT2};
  font-weight:500
}

.step-dot{width:8px;height:8px;border-radius:50%;background:${BORDER}}
.step-dot.active{background:${PRIMARY}}
.step-dot.done{background:${PRIMARY_DARK}}

.back-btn{
  background:none;
  border:none;
  color:${TEXT};
  cursor:pointer;
  font-size:22px;
  padding:0;
  line-height:1;
  display:flex;
  align-items:center
}

.submission-row{
  display:flex;
  align-items:center;
  gap:12px;
  padding:12px 0;
  border-bottom:1px solid ${BORDER};
  cursor:pointer
}

.submission-row:last-child{border-bottom:none}

.svc-code{
  font-size:11px;
  font-family:'DM Mono',monospace;
  color:${TEXT2}
}

.section-title{
  font-size:13px;
  font-weight:600;
  color:${TEXT2};
  text-transform:uppercase;
  letter-spacing:.07em;
  margin:10px 0 10px
}
`;

export const StarLogo = () => (
  <svg viewBox="0 0 24 24" className="logo-star" fill="currentColor">
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
  </svg>
);

export const NavIcons = {
  home: (active) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? PRIMARY : TEXT3}>
      <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
    </svg>
  ),
  jobs: (active) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? PRIMARY : TEXT3} strokeWidth="2">
      <rect x="3" y="4" width="18" height="16" rx="2"/>
      <line x1="3" y1="9" x2="21" y2="9"/>
      <line x1="9" y1="4" x2="9" y2="9"/>
    </svg>
  ),
  profile: (active) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? PRIMARY : TEXT3} strokeWidth="2">
      <circle cx="12" cy="8" r="4"/>
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
    </svg>
  ),
};

export const MOCK_JOBS = [
  {id:1,customer:"Customer A",svc:"SVC-2024-0421",division:"Central",section:"SC-4",status:"PENDING",address:"123 Example Street"},
  {id:2,customer:"Customer B",svc:"SVC-2024-0418",division:"West",section:"WS-2",status:"SUBMITTED",address:"456 Sample Avenue"},
  {id:3,customer:"Customer C",svc:"SVC-2024-0412",division:"East",section:"ES-1",status:"SUBMITTED",address:"789 Demo Lane"},
  {id:4,customer:"Customer D",svc:"SVC-2024-0407",division:"North",section:"NS-3",status:"PENDING",address:"101 Placeholder Road"},
];

export const ADMIN_SUBMISSIONS = [
  {id:1,svc:"SVC-0421",customer:"Customer A",surveyor:"Surveyor X",division:"Central",status:"PENDING",date:"14 Apr"},
  {id:2,svc:"SVC-0418",customer:"Customer B",surveyor:"Surveyor X",division:"West",status:"SUBMITTED",date:"13 Apr"},
  {id:3,svc:"SVC-0412",customer:"Customer C",surveyor:"Surveyor Y",division:"East",status:"SUBMITTED",date:"12 Apr"},
  {id:4,svc:"SVC-0407",customer:"Customer D",surveyor:"Surveyor Z",division:"North",status:"PENDING",date:"11 Apr"},
];