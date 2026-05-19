import React, { useState, useRef } from "react";
import { TEXT2, TEXT3, PRIMARY, BORDER, SURFACE2, DANGER } from "../../constants";
import { submitForm, updateForm } from "../../api/surveyor.js";

const PHOTO_KEYS = [
  { label:"Panels",   key:"panels"   },
  { label:"Inverter", key:"inverter" },
  { label:"Earth",    key:"earth"    },
  { label:"Bill",     key:"bill"     },
  { label:"Aadhar",   key:"aadhar"   },
  { label:"Doc 1",    key:"doc1"     },
  { label:"Doc 2",    key:"doc2"     },
];

const IMAGE_TYPE_MAP = {
  PANELS:"panels", INVERTER:"inverter", EARTH:"earth",
  CURRENT_BILL:"bill", AADHAR:"aadhar", DOCUMENT_1:"doc1", DOCUMENT_2:"doc2",
};

// Read-only info row — long values wrap below label, short values stay inline
function InfoRow({ label, value }) {
  const isEmpty = value === null || value === undefined || value === "";
  const isLong  = !isEmpty && String(value).length > 22;
  return (
    <div style={{ padding:"8px 0", borderBottom:`1px solid ${BORDER}` }}>
      {isLong ? (
        <>
          <div style={{ fontSize:12, color:TEXT2, marginBottom:3 }}>{label}</div>
          <div style={{ fontSize:12, fontWeight:500, wordBreak:"break-word", lineHeight:1.5 }}>
            {isEmpty ? <span style={{ color:TEXT3 }}>—</span> : value}
          </div>
        </>
      ) : (
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
          <span style={{ fontSize:12, color:TEXT2, flexShrink:0 }}>{label}</span>
          <span style={{ fontSize:12, fontWeight:500, textAlign:"right" }}>
            {isEmpty ? <span style={{ color:TEXT3 }}>—</span> : value}
          </span>
        </div>
      )}
    </div>
  );
}

// Read surveyor name from JWT
function getSurveyorNameFromToken() {
  try {
    const token = localStorage.getItem("helios_token_surveyor");
    if (!token) return "";
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.name || payload.sub?.split("@")[0] || "";
  } catch { return ""; }
}

export default function SubmitForm({ job, onBack, onDone }) {
  const isEdit = job?.status === "SUBMITTED";

  const [form, setForm] = useState({
    serviceNumber:        job?.serviceNumber || "",
    surveyorName:         job?.surveyorName  || (isEdit ? "" : getSurveyorNameFromToken()),
    inverterSerialNumber: job?.inverterSerialNumber || "",
    panelNumber1: job?.panelNumbers?.[0]?.panelNumber || "",
    panelNumber2: job?.panelNumbers?.[1]?.panelNumber || "",
    panelNumber3: job?.panelNumbers?.[2]?.panelNumber || "",
    panelNumber4: job?.panelNumbers?.[3]?.panelNumber || "",
  });

  const [imageFiles, setImageFiles]       = useState({});
  const [imagePreviews, setImagePreviews] = useState(() => {
    const previews = {};
    (job?.images || []).forEach(img => {
      const key = IMAGE_TYPE_MAP[img.imageType];
      if (key) previews[key] = img.imageUrl;
    });
    return previews;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const fileRefs              = useRef({});

  const handleImagePick = (key, file) => {
    if (!file) return;
    setImageFiles(p => ({ ...p, [key]: file }));
    setImagePreviews(p => ({ ...p, [key]: URL.createObjectURL(file) }));
  };

  const handleSubmit = async () => {
    if (!form.surveyorName.trim()) {
      setError("Surveyor name is required."); return;
    }
    setLoading(true); setError("");
    try {
      if (isEdit && job?.id) {
        await updateForm(job.id, {
          inverterSerialNumber: form.inverterSerialNumber,
          panelNumber1: form.panelNumber1,
          panelNumber2: form.panelNumber2,
          panelNumber3: form.panelNumber3,
          panelNumber4: form.panelNumber4,
        }, imageFiles);
      } else {
        await submitForm(form, imageFiles);
      }
      onDone("view");
    } catch(e) {
      setError(e.message || "Submit failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const f = (k) => ({
    value: form[k] || "",
    onChange: e => setForm(p => ({ ...p, [k]: e.target.value })),
    disabled: loading,
  });

  return (
    <>
      <div className="header">
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <button className="back-btn" onClick={onBack}>←</button>
          <div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,.6)" }}>
              {job?.serviceNumber}
            </div>
            <div style={{ fontSize:15, fontWeight:700, color:"#fff" }}>
              {isEdit ? "Edit submission" : "Submit form"}
            </div>
          </div>
        </div>
      </div>

      <div className="screen">
        {error && (
          <div style={{ background:"rgba(224,85,85,.12)", border:`1px solid ${DANGER}`,
              borderRadius:8, padding:"10px 14px", marginBottom:14,
              fontSize:12, color:DANGER }}>
            {error}
          </div>
        )}

        {/* ── Read-only customer info — always show all fields ── */}
        <div className="section-title">Customer info</div>
        <div className="card" style={{ marginBottom:16 }}>
          {[
            ["Service No.", job?.serviceNumber],
            ["Customer",    job?.customerName],
            ["Address",     job?.address],
            ["Division",    job?.division],
            ["Sub-division",job?.subDivision],
            ["Section",     job?.section],
            ["Distribution",job?.distribution],
          ].map(([k, v]) => (
            <InfoRow key={k} label={k} value={v} />
          ))}
        </div>

        {/* ── Surveyor-filled fields ── */}
        <div className="section-title">Your details</div>

        <div className="field">
          <div className="label">Surveyor Name *</div>
          <input {...f("surveyorName")} placeholder="Your full name"
            readOnly={isEdit}
            style={{ opacity: isEdit ? 0.6 : 1 }}/>
        </div>

        <div className="field">
          <div className="label">Inverter Serial Number</div>
          <input {...f("inverterSerialNumber")} placeholder="INV-XXXXXXX"/>
        </div>

        <div className="section-title">Panel numbers</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
          {[1,2,3,4].map(n => (
            <div key={n}>
              <div className="label">Panel {n}</div>
              <input {...f(`panelNumber${n}`)} placeholder={`PNL-00${n}`}/>
            </div>
          ))}
        </div>

        {/* ── Photo upload ── */}
        <div className="section-title">Upload photos</div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:24 }}>
          {PHOTO_KEYS.map(({ label, key }) => (
            <div key={key}>
              <input type="file" accept="image/png,image/jpeg"
                ref={el => fileRefs.current[key] = el}
                style={{ display:"none" }}
                onChange={e => handleImagePick(key, e.target.files[0])}/>
              <div onClick={() => fileRefs.current[key]?.click()} style={{
                width:64, height:64, borderRadius:8,
                border:`1.5px ${imagePreviews[key] ? "solid" : "dashed"} ${imagePreviews[key] ? PRIMARY : BORDER}`,
                background:SURFACE2, display:"flex", flexDirection:"column",
                alignItems:"center", justifyContent:"center", gap:3,
                cursor:"pointer", overflow:"hidden",
              }}>
                {imagePreviews[key]
                  ? <img src={imagePreviews[key]} alt={label}
                      style={{ width:64, height:64, objectFit:"cover" }}/>
                  : <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke={TEXT3} strokeWidth="2">
                        <rect x="3" y="7" width="18" height="13" rx="2"/>
                        <circle cx="12" cy="14" r="3"/>
                        <path d="M8 7V5l2-2h4l2 2v2"/>
                      </svg>
                      <span style={{ fontSize:9, color:TEXT3 }}>{label}</span>
                    </>
                }
              </div>
            </div>
          ))}
        </div>

        <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading
            ? (isEdit ? "Saving…" : "Submitting…")
            : (isEdit ? "Save changes →" : "Submit →")}
        </button>
        <div style={{ height:20 }}/>
      </div>
    </>
  );
}