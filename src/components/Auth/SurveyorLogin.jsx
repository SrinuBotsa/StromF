import React, { useState } from "react";
import { TEXT2, PRIMARY, DANGER } from "../../constants";
import { surveyorLogin } from "../../api/auth.js";

export default function SurveyorLogin({ onDone, onRegister, onBack, onForgot }) {
  const [form, setForm]       = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleLogin = async () => {
    if (!form.email || !form.password) {
      setError("Email and password are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await surveyorLogin(form.email, form.password);
      onDone(form.email); // pass email so App can give it to OTP screen
    } catch (e) {
      setError(e.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen" style={{ display:"flex", flexDirection:"column",
        justifyContent:"center", minHeight:"100vh", paddingTop:40 }}>

      <button className="back-btn" style={{ marginBottom:20 }} onClick={onBack}>←</button>

      <div style={{ textAlign:"center", marginBottom:32 }}>
        <div style={{ fontSize:20, fontWeight:700 }}>Surveyor login</div>
        <div style={{ fontSize:12, color:TEXT2, marginTop:4 }}>
          OTP will be sent to your email after verification
        </div>
      </div>

      {error && (
        <div style={{ background:"rgba(224,85,85,.12)", border:`1px solid ${DANGER}`,
            borderRadius:8, padding:"10px 14px", marginBottom:14,
            fontSize:12, color:DANGER }}>
          {error}
        </div>
      )}

      <div className="field">
        <div className="label">Email</div>
        <input
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          type="email"
          placeholder="john@company.com"
          disabled={loading}
        />
      </div>
      <div className="field">
        <div className="label">Password</div>
        <input
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          type="password"
          placeholder="••••••••"
          disabled={loading}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
        />
      </div>

      <div style={{ textAlign:"right", marginTop:-8, marginBottom:16 }}>
        <span className="link" style={{ fontSize:12 }} onClick={onForgot}>
          Forgot password?
        </span>
      </div>

      <button className="btn-primary" onClick={handleLogin} disabled={loading}>
        {loading ? "Verifying…" : "Login →"}
      </button>

      <div style={{ textAlign:"center", marginTop:16 }}>
        <span style={{ color:TEXT2, fontSize:13 }}>New here? </span>
        <span className="link" onClick={onRegister}>Register account</span>
      </div>
    </div>
  );
}