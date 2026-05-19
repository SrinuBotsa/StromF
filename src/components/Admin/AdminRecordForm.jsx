import React, { useState, useRef } from "react";
import { TEXT2, TEXT3, PRIMARY, BORDER, SURFACE2, TEXT, DANGER } from "../../constants";
import { createSubmission, updateSubmission } from "../../api/admin.js";

const PHOTO_KEYS = [
  { label:"Panels",   key:"panels",   type:"PANELS"      },
  { label:"Inverter", key:"inverter", type:"INVERTER"    },
  { label:"Earth",    key:"earth",    type:"EARTH"       },
  { label:"Bill",     key:"bill",     type:"CURRENT_BILL"},
  { label:"Aadhar",   key:"aadhar",   type:"AADHAR"      },
  { label:"Doc 1",    key:"doc1",     type:"DOCUMENT_1"  },
  { label:"Doc 2",    key:"doc2",     type:"DOCUMENT_2"  },
];

export default function AdminRecordForm({ sub, onBack, onSave }) {
  const isNew = !sub?.id;

  const [form, setForm] = useState({
    serviceNumber:        sub?.serviceNumber        || sub?.svc      || "",
    customerName:         sub?.customerName         || sub?.customer || "",
    phone:                sub?.phone                || "",
    address:              sub?.address              || "",
    division:             sub?.division             || "",
    subDivision:          sub?.subDivision          || "",
    section:              sub?.section              || "",
    distribution:         sub?.distribution         || "",
    surveyorName:         sub?.surveyorName         || "",
    inverterSerialNumber: sub?.inverterSerialNumber || "",
    panelNumber1:         sub?.panelNumbers?.[0]?.panelNumber || "",
    panelNumber2:         sub?.panelNumbers?.[1]?.panelNumber || "",
    panelNumber3:         sub?.panelNumbers?.[2]?.panelNumber || "",
    panelNumber4:         sub?.panelNumbers?.[3]?.panelNumber || "",
    editNote:             "",
  });

  // Pre-load existing images when editing
  const [imageFiles, setImageFiles]       = useState({});
  const [imagePreviews, setImagePreviews] = useState(() => {
    const previews = {};
    if (!isNew && sub?.images) {
      const typeToKey = {
        PANELS:"panels", INVERTER:"inverter", EARTH:"earth",
        CURRENT_BILL:"bill", AADHAR:"aadhar", DOCUMENT_1:"doc1", DOCUMENT_2:"doc2",
      };
      sub.images.forEach(img => {
        const k = typeToKey[img.imageType];
        if (k) previews[k] = img.imageUrl;
      });
    }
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

  const handleSave = async () => {
    if (!form.serviceNumber.trim()) {
      setError("Service number is required."); return;
    }
    if (!isNew && !form.editNote.trim()) {
      setError("Edit note is required when updating a record."); return;
    }
    setLoading(true); setError("");
    try {
      if (isNew) {
        await createSubmission(form, imageFiles);
      } else {
        await updateSubmission(sub.id, form, imageFiles);
      }
      onSave();
    } catch(e) {
      setError(e.message || "Save failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const f = (k) => ({
    value: form[k],
    onChange: e => setForm(p => ({ ...p, [k]: e.target.value })),
    disabled: loading,
  });

  return (
    <>
      <div className="header">
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <button className="back-btn" onClick={onBack}>←</button>
          <div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,.6)" }}>Submissions</div>
            <div style={{ fontSize:15, fontWeight:700, color:"#fff" }}>
              {isNew ? "New submission record" : form.serviceNumber}
            </div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={onBack} style={{
            background:SURFACE2, border:`1px solid ${BORDER}`, color:TEXT,
            borderRadius:6, padding:"6px 12px", fontSize:12, cursor:"pointer",
            fontFamily:"'DM Sans',sans-serif",
          }}>Cancel</button>
          <button onClick={handleSave} disabled={loading} style={{
            background:PRIMARY, border:"none", color:"#fff",
            borderRadius:6, padding:"6px 12px", fontSize:12, cursor:"pointer",
            fontFamily:"'DM Sans',sans-serif", fontWeight:600,
          }}>{loading ? "Saving…" : "Save record"}</button>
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

        {/* ── Customer information ── */}
        <div className="section-title">Customer information</div>

        <div className="field">
          <div className="label">Service Number *</div>
          <input {...f("serviceNumber")} placeholder="SVC-2024-XXXX"/>
        </div>
        <div className="field">
          <div className="label">Customer Name</div>
          <input {...f("customerName")} placeholder="Full name"/>
        </div>
        <div className="field">
          <div className="label">Phone</div>
          <input {...f("phone")} placeholder="+91…" inputMode="tel"/>
        </div>
        <div className="field">
          <div className="label">Address</div>
          <textarea {...f("address")} placeholder="Full address"
            style={{ height:72, resize:"vertical" }}/>
        </div>

        {/* ── Location classification ── */}
        <div className="section-title">Location classification</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
          {[
            ["division",     "Division"],
            ["subDivision",  "Sub-division"],
            ["section",      "Section"],
            ["distribution", "Distribution"],
          ].map(([k, l]) => (
            <div key={k}>
              <div className="label">{l}</div>
              <input {...f(k)} placeholder={l}/>
            </div>
          ))}
        </div>

        {/* ── Installation details ── */}
        <div className="section-title">Installation details</div>

        <div className="field">
          <div className="label">Surveyor Name</div>
          <input {...f("surveyorName")} placeholder="Assigned surveyor"/>
        </div>
        <div className="field">
          <div className="label">Inverter Serial Number</div>
          <input {...f("inverterSerialNumber")} placeholder="INV-XXXXXXX"/>
        </div>

        <div className="section-title">Panel numbers</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n}>
              <div className="label">Panel {n}</div>
              <input {...f(`panelNumber${n}`)} placeholder={`PNL-00${n}`}/>
            </div>
          ))}
        </div>

        {/* Edit note — only when editing an existing record */}
        {!isNew && (
          <>
            <div className="section-title">Edit note *</div>
            <div className="field">
              <textarea {...f("editNote")}
                placeholder="Describe what you changed and why…"
                style={{ height:80, resize:"vertical" }}/>
            </div>
          </>
        )}

        {/* ── Photos ── */}
        <div className="section-title">
          {isNew ? "Upload photos (optional)" : "Photos — click to replace"}
        </div>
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
                alignItems:"center", justifyContent:"center", gap:2,
                cursor:"pointer", overflow:"hidden", position:"relative",
              }}>
                {imagePreviews[key]
                  ? <>
                      <img src={imagePreviews[key]} alt={label}
                        style={{ width:64, height:64, objectFit:"cover" }}/>
                      {/* Pencil overlay to signal it's replaceable */}
                      <div style={{
                        position:"absolute", bottom:0, right:0,
                        background:"rgba(0,0,0,0.55)", borderRadius:"4px 0 0 0",
                        padding:"2px 4px", fontSize:9, color:"#fff",
                      }}>✎</div>
                    </>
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
              <div style={{ fontSize:9, color:TEXT3, textAlign:"center", marginTop:3 }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
