import React, { useState } from "react";
import { TEXT2, DANGER } from "../../constants";
import { surveyorForgotPassword } from "../../api/auth.js";

export default function ForgotPassword({ onNext, onBack }) {
  const [email, setEmail]     = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleSendOtp = async () => {
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await surveyorForgotPassword(email.trim());
      onNext(email.trim()); 
    } catch (e) {
      setError(e.message || "Failed to send OTP. Please check your email and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen" style={{
      display:"flex",
      flexDirection:"column",
      justifyContent:"center",
      minHeight:"100vh",
      paddingTop:40
    }}>
      <button className="back-btn" style={{marginBottom:20}} onClick={onBack}>
        ←
      </button>

      <div style={{textAlign:"center",marginBottom:32}}>
        <div style={{fontSize:20,fontWeight:700}}>Reset password</div>
        <div style={{fontSize:13,color:TEXT2,marginTop:4}}>
          Enter your email to receive OTP
        </div>
      </div>

      {error && (
        <div style={{
          background:"rgba(224,85,85,.12)",
          border:"1px solid " + DANGER,
          borderRadius:8,
          padding:"10px 14px",
          marginBottom:14,
          fontSize:12,
          color:DANGER
        }}>
          {error}
        </div>
      )}

      <div className="field">
        <div className="label">Email</div>
        <input
          value={email}
          onChange={e => setEmail(e.target.value)}
          type="email"
          placeholder="john@company.com"
          disabled={loading}
          onKeyDown={e => e.key === "Enter" && handleSendOtp()}
        />
      </div>

      <button className="btn-primary" onClick={handleSendOtp} disabled={loading}>
        {loading ? "Sending OTP…" : "Send OTP →"}
      </button>
    </div>
  );
}
