import React, { useState, useRef } from "react";
import { TEXT2, PRIMARY, DANGER } from "../../constants";
import { adminVerify2fa, surveyorVerifyOtp } from "../../api/auth.js";

export default function OtpScreen({ email, type = "surveyor", onVerified, onBack }) {
  const [otp, setOtp]         = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const inputs                = useRef([]);

  const handleChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length < 6) {
      setError("Please enter the full 6-digit OTP.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      if (type === "admin") {
        await adminVerify2fa(email, code);
      } else {
        await surveyorVerifyOtp(email, code);
      }
      onVerified();
    } catch (e) {
      setError(e.message || "Invalid or expired OTP. Please try again.");
      setOtp(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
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
            Verify OTP
          </span>
        </div>
      </div>

      <div className="screen">
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ fontSize:14, color:TEXT2 }}>
            Enter the 6-digit code sent to
          </div>
          <div style={{ fontSize:14, fontWeight:600, marginTop:4 }}>{email}</div>
        </div>

        {error && (
          <div style={{ background:"rgba(224,85,85,.12)", border:`1px solid ${DANGER}`,
              borderRadius:8, padding:"10px 14px", marginBottom:16,
              fontSize:12, color:DANGER, textAlign:"center" }}>
            {error}
          </div>
        )}

        {/* 6-digit boxes */}
        <div style={{ display:"flex", gap:10, justifyContent:"center", marginBottom:28 }}>
          {otp.map((digit, idx) => (
            <input
              key={idx}
              ref={el => inputs.current[idx] = el}
              value={digit}
              onChange={e => handleChange(e.target.value, idx)}
              onKeyDown={e => handleKeyDown(e, idx)}
              maxLength={1}
              inputMode="numeric"
              style={{
                width:44, height:52, textAlign:"center", fontSize:20, fontWeight:700,
                borderRadius:10,
                border: `1.5px solid ${digit ? PRIMARY : "var(--b)"}`,
              }}
              disabled={loading}
            />
          ))}
        </div>

        <button className="btn-primary" onClick={handleVerify} disabled={loading}>
          {loading ? "Verifying…" : "Verify →"}
        </button>

        <div style={{ textAlign:"center", marginTop:16, fontSize:12, color:TEXT2 }}>
          Code expires in 5 minutes
        </div>
      </div>
    </>
  );
}