import React, { useState, useEffect, useRef } from "react";
import logo from "./assets/helios-logo.png";
import AdminAccess from "./components/Admin/AdminAccess";
import { clearAuth } from "./api/client.js";

import { css, PRIMARY, PRIMARY_DARK, SURFACE, BORDER, TEXT, TEXT2, NavIcons } from "./constants";

// Auth
import SurveyorLogin from "./components/Auth/SurveyorLogin";
import OtpScreen from "./components/Auth/OtpScreen";
import ForgotPassword from "./components/Auth/ForgotPassword";
import ResetPasswordScreen from "./components/Auth/ResetPasswordScreen";
import AdminLogin from "./components/Auth/AdminLogin";

// Surveyor
import SurveyorHome from "./components/Surveyor/SurveyorHome";
import AllSubmissions from "./components/Surveyor/AllSubmissions";
import SubmissionDetail from "./components/Surveyor/SubmissionDetail";
import SubmitForm from "./components/Surveyor/SubmitForm";
import LookupJob from "./components/Surveyor/LookupJob";
import SurveyorProfile from "./components/Surveyor/SurveyorProfile";

// Admin
import AdminDashboard from "./components/Admin/AdminDashboard";
import AdminDetail from "./components/Admin/AdminDetail";
import AdminRecordForm from "./components/Admin/AdminRecordForm";
import ExportScreen from "./components/Admin/ExportScreen";
import AdminCustomers from "./components/Admin/AdminCustomers";

// ── Exit dialog ───────────────────────────────────────────────────────────────
function ExitDialog({ onConfirm, onCancel }) {
  return (
    <div style={{
      position:"fixed", inset:0, zIndex:9999,
      background:"rgba(0,0,0,0.6)",
      display:"flex", alignItems:"flex-end", justifyContent:"center",
    }}>
      <div style={{
        background:"#1a2b1a", borderRadius:"20px 20px 0 0",
        padding:"28px 24px 44px", width:"100%", maxWidth:480,
        boxShadow:"0 -8px 40px rgba(0,0,0,0.5)",
        animation:"slideUp 0.2s ease",
      }}>
        <style>{`@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}`}</style>
        <div style={{fontSize:17,fontWeight:700,color:"#fff",marginBottom:8}}>Exit application?</div>
        <div style={{fontSize:13,color:TEXT2,marginBottom:24}}>Are you sure you want to exit Helios?</div>
        <div style={{display:"flex",gap:12}}>
          <button onClick={onCancel} style={{flex:1,padding:"13px 0",borderRadius:10,border:`1px solid ${BORDER}`,background:"transparent",color:TEXT,fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>
            Stay
          </button>
          <button onClick={onConfirm} style={{flex:1,padding:"13px 0",borderRadius:10,border:"none",background:PRIMARY,color:"#fff",fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>
            Exit
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Session restore ───────────────────────────────────────────────────────────
function decodeJwt(token) {
  try { return JSON.parse(atob(token.split(".")[1])); } catch { return null; }
}
function getRestoredSession() {
  const adminToken    = localStorage.getItem("helios_token_admin");
  const surveyorToken = localStorage.getItem("helios_token_surveyor");
  if (adminToken) {
    const p = decodeJwt(adminToken);
    if (p?.exp && p.exp * 1000 > Date.now()) return { screen:"admin_dash" };
    localStorage.removeItem("helios_token_admin");
  }
  if (surveyorToken) {
    const p = decodeJwt(surveyorToken);
    if (p?.exp && p.exp * 1000 > Date.now()) return { screen:"surveyor_home" };
    localStorage.removeItem("helios_token_surveyor");
  }
  return null;
}
const _initialSession = getRestoredSession();

// Home screens = back here shows exit dialog instead of going further back
const HOME_SCREENS = new Set([
  "role_select","surveyor_home","surveyor_jobs","surveyor_profile",
  "admin_dash","admin_customers","admin_access","admin_profile",
]);

function SurveyorSignup({ onBack, onDone }) {
  const [form,setForm] = useState({name:"",email:"",phone:"",password:""});
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const handleSignup = async () => {
    if(!form.name||!form.email||!form.phone||!form.password){setError("All fields are required.");return;}
    setLoading(true);setError("");
    try{const{surveyorSignup}=await import("./api/auth.js");await surveyorSignup(form.name,form.email,form.phone,form.password);onDone();}
    catch(e){setError(e.message||"Signup failed.");}
    finally{setLoading(false);}
  };
  return (
    <div className="screen">
      <div className="header" style={{margin:"-20px -16px 24px",padding:"14px 16px"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <button className="back-btn" onClick={onBack}>←</button>
          <span style={{fontWeight:700,fontSize:16,color:"#fff"}}>Create account</span>
        </div>
      </div>
      {error&&<div style={{background:"rgba(224,85,85,.12)",border:"1px solid #e05555",borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:12,color:"#e05555"}}>{error}</div>}
      <div className="field"><div className="label">Full Name</div><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ravi Kumar" disabled={loading}/></div>
      <div className="field"><div className="label">Email Address</div><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="ravi@company.com" type="email" disabled={loading}/></div>
      <div className="field"><div className="label">Phone Number</div><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="9876543210" disabled={loading}/></div>
      <div className="field"><div className="label">Password</div><input value={form.password} onChange={e=>setForm({...form,password:e.target.value})} type="password" placeholder="Min 8 characters" disabled={loading}/></div>
      <button className="btn-primary" onClick={handleSignup} disabled={loading}>{loading?"Creating account…":"Create account →"}</button>
      <div style={{textAlign:"center",marginTop:12,fontSize:12,color:TEXT2}}>Account must be pre-approved by admin</div>
    </div>
  );
}

function LandingPage({ onEnter }) {
  return (
    <div className="screen" style={{paddingTop:40}}>
      <div style={{textAlign:"center",marginBottom:40}}>
        <img src={logo} alt="Helios Logo" style={{width:90,height:90,borderRadius:"50%",marginBottom:16}}/>
        <div style={{fontSize:24,fontWeight:700,marginBottom:8}}>Capture and manage solar installation data from the field</div>
        <div style={{fontSize:14,color:TEXT2,marginBottom:20}}>Surveyors submit installation details, photos, and documents — while admins track and manage everything in one place.</div>
        <button className="btn-primary" style={{width:240}} onClick={onEnter}>Enter Application →</button>
      </div>
      <div className="card" style={{marginBottom:30}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
          <span style={{fontSize:12,color:TEXT2}}>SVC-2024-0421</span>
          <span className="badge badge-submitted">Submitted</span>
        </div>
        <div style={{fontSize:14,fontWeight:600}}>Suresh Rao</div>
        <div style={{fontSize:12,color:TEXT2,marginTop:4}}>Central Division · SC-4</div>
      </div>
      <div style={{marginBottom:30}}>
        <div className="section-title">Features</div>
        <div style={{display:"grid",gap:10}}>
          {[
            {icon:<svg width="22" height="22" viewBox="0 0 24 24" fill={PRIMARY}><path d="M4 4h16v2H4zm0 4h16v12H4z"/></svg>,title:"Field Data Capture",desc:"Collect inverter, panel, and site details"},
            {icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={PRIMARY} strokeWidth="2"><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="14" r="3"/></svg>,title:"Photo & Document Upload",desc:"Attach images and supporting files"},
            {icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={PRIMARY} strokeWidth="2"><path d="M3 3v18h18"/><path d="M7 14l3-3 3 3 4-6"/></svg>,title:"Submission Tracking",desc:"Monitor progress in real time"},
            {icon:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={PRIMARY} strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></svg>,title:"Admin Dashboard",desc:"Filter and export installation records"},
          ].map(f=>(
            <div key={f.title} className="card" style={{display:"flex",gap:12,alignItems:"center"}}>
              {f.icon}
              <div><div style={{fontSize:13,fontWeight:600}}>{f.title}</div><div style={{fontSize:12,color:TEXT2}}>{f.desc}</div></div>
            </div>
          ))}
        </div>
      </div>
      <div style={{marginBottom:30}}>
        <div className="section-title">How it works</div>
        <div style={{display:"grid",gap:10}}>
          <div className="card" style={{fontSize:13}}>1. Fill installation form</div>
          <div className="card" style={{fontSize:13}}>2. Upload photos & details</div>
          <div className="card" style={{fontSize:13}}>3. Admin reviews & manages data</div>
        </div>
      </div>
      <div style={{textAlign:"center",marginBottom:40}}>
        <button className="btn-primary" style={{width:260}} onClick={onEnter}>Enter Application →</button>
        <div style={{marginTop:12,fontSize:12,color:TEXT2}}>Surveyor • Admin Access</div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [resetEmail,      setResetEmail]      = useState("");
  const [surveyorEmail,   setSurveyorEmail]   = useState("");
  const [pendingAdminEmail,setPendingAdminEmail]=useState("");
  const [surveyorTab,     setSurveyorTab]     = useState("home");
  const [adminTab,        setAdminTab]        = useState("dash");
  const [openCustomerImport,setOpenCustomerImport]=useState(false);
  const [selectedJob,     setSelectedJob]     = useState(null);
  const [selectedSub,     setSelectedSub]     = useState(null);
  const [previousScreen,  setPreviousScreen]  = useState(null);
  const [showExitDialog,  setShowExitDialog]  = useState(false);
  const [screen,          setScreen]          = useState(
    _initialSession ? _initialSession.screen : "role_select"
  );

  // ── Refs so popstate handler always sees current values (no stale closure) ──
  const stackRef         = useRef([]);   // our navigation history stack
  const screenRef        = useRef(screen);
  const surveyorTabRef   = useRef(surveyorTab);
  const adminTabRef      = useRef(adminTab);
  const previousRef      = useRef(previousScreen);
  const selectedJobRef   = useRef(selectedJob);
  const selectedSubRef   = useRef(selectedSub);

  // Keep refs in sync with state
  useEffect(()=>{ screenRef.current = screen; },        [screen]);
  useEffect(()=>{ surveyorTabRef.current = surveyorTab; },[surveyorTab]);
  useEffect(()=>{ adminTabRef.current = adminTab; },     [adminTab]);
  useEffect(()=>{ previousRef.current = previousScreen; },[previousScreen]);
  useEffect(()=>{ selectedJobRef.current = selectedJob; },[selectedJob]);
  useEffect(()=>{ selectedSubRef.current = selectedSub; },[selectedSub]);

  // ── Seed browser history once on mount ────────────────────────────────────
  // We keep exactly ONE real entry above the base so the first back press
  // fires popstate instead of leaving the app.
  useEffect(() => {
    window.history.replaceState({ idx: 0 }, "");
    window.history.pushState({ idx: 1 }, "");
  }, []);

  // ── Forward navigation ────────────────────────────────────────────────────
  // Snapshots ALL current state into the stack, then transitions screen.
  const go = (next) => {
    stackRef.current.push({
      screen:       screenRef.current,
      surveyorTab:  surveyorTabRef.current,
      adminTab:     adminTabRef.current,
      previousScreen: previousRef.current,
      selectedJob:  selectedJobRef.current,
      selectedSub:  selectedSubRef.current,
    });
    // Push a browser history entry — this is what Android back intercepts
    window.history.pushState({ idx: stackRef.current.length + 1 }, "");
    setScreen(next);
  };

  // ── Programmatic back (used by in-app back buttons) ───────────────────────
  // Mirrors what popstate does, but also pops the browser history entry.
  const goBack = () => {
    const prev = stackRef.current.pop();
    if (!prev) {
      setShowExitDialog(true);
      return;
    }
    window.history.back(); // keep browser stack in sync
    setScreen(prev.screen);
    setSurveyorTab(prev.surveyorTab);
    setAdminTab(prev.adminTab);
    setPreviousScreen(prev.previousScreen);
    setSelectedJob(prev.selectedJob);
    setSelectedSub(prev.selectedSub);
  };

  // ── Hardware back button (popstate) ───────────────────────────────────────
  useEffect(() => {
    const onPop = () => {
      const prev = stackRef.current.pop();

      if (!prev) {
        // Nothing in our stack → we're at a root screen → show exit dialog
        // Re-push a sentinel so the NEXT back press fires popstate again
        window.history.pushState({ idx: 1 }, "");
        setShowExitDialog(true);
        return;
      }

      // Restore previous screen + all associated state
      setScreen(prev.screen);
      setSurveyorTab(prev.surveyorTab);
      setAdminTab(prev.adminTab);
      setPreviousScreen(prev.previousScreen);
      setSelectedJob(prev.selectedJob);
      setSelectedSub(prev.selectedSub);
    };

    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []); // intentionally empty — reads everything via refs

  // ── Tab switches (lateral — reset stack) ──────────────────────────────────
  const switchSurveyorTab = (t) => {
    if (t === "home") {
      stackRef.current = [];
      window.history.replaceState({ idx: 0 }, "");
      window.history.pushState({ idx: 1 }, "");
      setSurveyorTab("home");
      setScreen("surveyor_home");
    } else {
      stackRef.current = [{
        screen: "surveyor_home",
        surveyorTab: "home",
        adminTab: adminTabRef.current,
        previousScreen: null,
        selectedJob: selectedJobRef.current,
        selectedSub: selectedSubRef.current,
      }];
      window.history.replaceState({ idx: 0 }, "");
      window.history.pushState({ idx: 1 }, "");
      window.history.pushState({ idx: 2 }, "");
      setSurveyorTab(t);
      if      (t==="jobs")    setScreen("surveyor_jobs");
      else if (t==="profile") setScreen("surveyor_profile");
    }
  };

  const switchAdminTab = (t) => {
    if (t === "dash" || t === "subs") {
      // Going to dashboard — clear stack, back from here = exit
      stackRef.current = [];
      window.history.replaceState({ idx: 0 }, "");
      window.history.pushState({ idx: 1 }, "");
      setAdminTab(t);
      setScreen("admin_dash");
    } else {
      // Going to a secondary tab — push dashboard onto stack so back returns there
      stackRef.current = [{
        screen: "admin_dash",
        surveyorTab: surveyorTabRef.current,
        adminTab: "dash",
        previousScreen: null,
        selectedJob: selectedJobRef.current,
        selectedSub: selectedSubRef.current,
      }];
      window.history.replaceState({ idx: 0 }, "");
      window.history.pushState({ idx: 1 }, ""); // base
      window.history.pushState({ idx: 2 }, ""); // one entry above so back fires popstate
      setAdminTab(t);
      if      (t==="customers") setScreen("admin_customers");
      else if (t==="profile")   setScreen("admin_profile");
      else if (t==="access")    setScreen("admin_access");
    }
  };

  // ── Sign out helper ───────────────────────────────────────────────────────
  const signOut = (role) => {
    clearAuth(role);
    stackRef.current = [];
    window.history.replaceState({ idx: 0 }, "");
    window.history.pushState({ idx: 1 }, "");
    setScreen("role_select");
    setSurveyorTab("home");
    setAdminTab("dash");
  };

  // ── Exit dialog handlers ──────────────────────────────────────────────────
  const onExitCancel = () => {
    setShowExitDialog(false);
    window.history.pushState({ idx: 1 }, ""); // re-seed sentinel
  };
  const onExitConfirm = () => {
    setShowExitDialog(false);
    try { window.close(); } catch {}
    // window.close() only works when the app was opened by script (PWA standalone).
    // If it fails silently, user stays on screen — which is fine.
  };

  // ── Admin bottom nav ──────────────────────────────────────────────────────
  const AdminNav = () => (
    <div className="nav-bar">
      <div className={`nav-item${adminTab==="dash"?" active":""}`} onClick={()=>switchAdminTab("dash")}>
        {NavIcons.home(adminTab==="dash")}<span>Dashboard</span>
      </div>
      <div className={`nav-item${adminTab==="subs"?" active":""}`} onClick={()=>switchAdminTab("subs")}>
        {NavIcons.jobs(adminTab==="subs")}<span>Submissions</span>
      </div>
      <div className={`nav-item${adminTab==="customers"?" active":""}`} onClick={()=>switchAdminTab("customers")}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={adminTab==="customers"?"#4e9d8a":"#6a7a6a"} strokeWidth="2">
          <circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0-3-3.87"/>
        </svg>
        <span>Customers</span>
      </div>
      <div className={`nav-item${adminTab==="access"?" active":""}`} onClick={()=>switchAdminTab("access")}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={adminTab==="access"?"#4e9d8a":"#6a7a6a"} strokeWidth="2">
          <rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>
        </svg>
        <span>Access</span>
      </div>
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{css}</style>
      <div className="app">

        {showExitDialog && <ExitDialog onConfirm={onExitConfirm} onCancel={onExitCancel}/>}

        {/* ── Role select ── */}
        {screen==="role_select"&&(
          <div className="screen" style={{display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",minHeight:"100vh",gap:20}}>
            <div style={{textAlign:"center",marginBottom:-5}}>
              <img src={logo} alt="Helios Logo" style={{width:150,height:150,borderRadius:"50%",marginBottom:12}}/>
            </div>
            <button className="btn-primary" style={{width:240}} onClick={()=>go("surveyor_login")}>Sign in as Surveyor</button>
            <button style={{width:240,background:SURFACE,color:TEXT,border:`1px solid ${BORDER}`,borderRadius:10,padding:14,fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}} onClick={()=>go("admin_login")}>
              Admin login
            </button>
          </div>
        )}

        {/* ── Surveyor auth ── */}
        {screen==="surveyor_login"&&<SurveyorLogin onDone={(e)=>{setSurveyorEmail(e);go("surveyor_otp");}} onRegister={()=>go("surveyor_signup")} onBack={()=>go("role_select")} onForgot={()=>go("forgot_password")}/>}
        {screen==="surveyor_otp"&&<OtpScreen email={surveyorEmail} type="surveyor" onVerified={()=>go("surveyor_home")} onBack={()=>go("surveyor_login")}/>}
        {screen==="surveyor_signup"&&<SurveyorSignup onBack={()=>go("surveyor_login")} onDone={()=>go("surveyor_login")}/>}
        {screen==="forgot_password"&&<ForgotPassword onNext={(e)=>{setResetEmail(e);go("reset_password");}} onBack={()=>go("surveyor_login")}/>}
        {screen==="reset_password"&&<ResetPasswordScreen email={resetEmail} onSubmit={()=>go("surveyor_login")} onBack={()=>go("forgot_password")}/>}

        {/* ── Surveyor screens ── */}
        {screen==="surveyor_home"&&(
          <SurveyorHome
            tab={surveyorTab} onTabChange={switchSurveyorTab}
            onNewJob={()=>{ setPreviousScreen("surveyor_home"); go("surveyor_lookup"); }}
            onViewJob={j=>{ setSelectedJob(j); setPreviousScreen("surveyor_home"); go("surveyor_detail"); }}
          />
        )}
        {screen==="surveyor_jobs"&&(
          <AllSubmissions
            tab={surveyorTab} onTabChange={switchSurveyorTab}
            onViewJob={j=>{ setSelectedJob(j); setPreviousScreen("surveyor_jobs"); go("surveyor_detail"); }}
          />
        )}
        {screen==="surveyor_profile"&&(
          <SurveyorProfile tab={surveyorTab} onTabChange={switchSurveyorTab} onSignOut={()=>signOut("ROLE_SURVEYOR")}/>
        )}
        {screen==="surveyor_lookup"&&(
          <LookupJob
            onFound={j=>{ setSelectedJob(j); go("surveyor_form"); }}
            onBack={()=>{ // use goBack so browser stack stays in sync
              const prev = stackRef.current.pop();
              if (prev) { window.history.back(); setScreen(prev.screen); setSurveyorTab(prev.surveyorTab); }
            }}
          />
        )}
        {screen==="surveyor_form"&&(
          <SubmitForm
            job={selectedJob}
            onBack={()=>{ const prev=stackRef.current.pop(); if(prev){window.history.back();setScreen(prev.screen);} }}
            onDone={(type)=>{ stackRef.current.pop(); window.history.back(); setScreen(type==="view"?"surveyor_detail":"surveyor_home"); }}
          />
        )}
        {screen==="surveyor_detail"&&(
          <SubmissionDetail
            job={selectedJob}
            onBack={()=>{ const prev=stackRef.current.pop(); if(prev){window.history.back();setScreen(prev.screen);} else setScreen(previousScreen||"surveyor_home"); }}
            onEdit={j=>{ setSelectedJob(j); go("surveyor_form"); }}
          />
        )}

        {/* ── Admin auth ── */}
        {screen==="admin_login"&&<AdminLogin onDone={(e)=>{setPendingAdminEmail(e);go("admin_otp");}} onBack={()=>go("role_select")}/>}
        {screen==="admin_otp"&&<OtpScreen email={pendingAdminEmail} type="admin" onVerified={()=>{ setAdminTab("dash"); go("admin_dash"); }} onBack={()=>go("admin_login")}/>}

        {/* ── Admin screens ── */}
        {screen==="admin_dash"&&(
          <>
            <AdminDashboard
              tab={adminTab} onTab={switchAdminTab}
              onView={s=>{ setSelectedSub(s); setPreviousScreen("admin_dash"); go("admin_detail"); }}
              onNew={()=>{ setPreviousScreen("admin_dash"); go("admin_new"); }}
              onExport={()=>go("admin_export")}
              onBulkImport={()=>{ setOpenCustomerImport(true); switchAdminTab("customers"); }}
            />
            <AdminNav/>
          </>
        )}
        {screen==="admin_customers"&&(
          <>
            <AdminCustomers
              openImport={openCustomerImport}
              onImportMounted={()=>setOpenCustomerImport(false)}
              onView={s=>{ setSelectedSub(s); setPreviousScreen("admin_customers"); go("admin_detail"); }}
              onNew={()=>{ setPreviousScreen("admin_customers"); go("admin_new"); }}
            />
            <AdminNav/>
          </>
        )}
        {screen==="admin_access"&&(<><AdminAccess/><AdminNav/></>)}
        {screen==="admin_profile"&&(
          <>
            <div className="header"><div className="header-title">Admin profile</div></div>
            <div className="screen">
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"24px 0 20px"}}>
                <div className="avatar" style={{width:64,height:64,fontSize:22,marginBottom:12,background:PRIMARY_DARK}}>A</div>
                <div style={{fontSize:18,fontWeight:700}}>Admin User</div>
                <div style={{fontSize:13,color:TEXT2,marginTop:2}}>admin@solarcurrent.com</div>
              </div>
              <button className="btn-outline" onClick={()=>signOut("ROLE_ADMIN")}>Sign out</button>
            </div>
            <AdminNav/>
          </>
        )}
        {screen==="admin_detail"&&(
          <AdminDetail
            sub={selectedSub}
            onBack={()=>{ const prev=stackRef.current.pop(); if(prev){window.history.back();setScreen(prev.screen);} else setScreen(previousScreen||"admin_dash"); }}
            onEdit={()=>go("admin_edit")}
            onDelete={()=>{ stackRef.current=[]; setScreen(previousScreen||"admin_dash"); }}
          />
        )}
        {screen==="admin_new"&&(
          <AdminRecordForm
            onBack={()=>{ const prev=stackRef.current.pop(); if(prev){window.history.back();setScreen(prev.screen);} else setScreen(previousScreen||"admin_dash"); }}
            onSave={()=>{ const prev=stackRef.current.pop(); if(prev){window.history.back();setScreen(prev.screen);} else setScreen(previousScreen||"admin_dash"); }}
          />
        )}
        {screen==="admin_edit"&&(
          <AdminRecordForm
            sub={selectedSub}
            onBack={()=>{ const prev=stackRef.current.pop(); if(prev){window.history.back();setScreen(prev.screen);} else setScreen("admin_detail"); }}
            onSave={()=>{ const prev=stackRef.current.pop(); if(prev){window.history.back();setScreen(prev.screen);} else setScreen("admin_detail"); }}
          />
        )}
        {screen==="admin_export"&&(
          <ExportScreen onBack={()=>{ const prev=stackRef.current.pop(); if(prev){window.history.back();setScreen(prev.screen);} else setScreen("admin_dash"); }}/>
        )}

      </div>
    </>
  );
}
