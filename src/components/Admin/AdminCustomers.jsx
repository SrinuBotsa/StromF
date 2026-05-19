import React, { useState, useRef, useEffect } from "react";
import {
  PRIMARY, BORDER, TEXT, TEXT2, TEXT3,
  SURFACE2, SUCCESS_TEXT,
} from "../../constants";
import { getSubmissions } from "../../api/admin.js";

/* ── Load SheetJS from CDN (no npm install needed) ──────────────────────── */
function loadXLSX() {
  return new Promise((resolve, reject) => {
    if (window.XLSX) return resolve(window.XLSX);
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    script.onload = () => resolve(window.XLSX);
    script.onerror = () => reject(new Error("Failed to load SheetJS"));
    document.head.appendChild(script);
  });
}

/* ── Parse Excel workbook → normalised customer rows ────────────────────── */
function normaliseRows(jsonRows) {
  return jsonRows.map((row, i) => {
    // Accept any reasonable column name casing
    const get = (...keys) => {
      for (const k of keys) {
        const found = Object.keys(row).find(
          (rk) => rk.trim().toLowerCase() === k.toLowerCase()
        );
        if (found && row[found] !== undefined && row[found] !== "") {
          return String(row[found]).trim();
        }
      }
      return "";
    };

    const rawStatus = get("Status").toUpperCase();
    return {
      id: Date.now() + i,
      customer: get("Customer Name", "Name", "Customer"),
      svc:      get("SVC Number", "SVC", "Service Number"),
      division: get("Division"),
      status:   rawStatus === "SUBMITTED" ? "SUBMITTED" : "PENDING",
      surveyor: get("Surveyor") || "—",
      date:     get("Date") || "",
    };
  }).filter((r) => r.customer || r.svc);
}

/* ── Import Panel ───────────────────────────────────────────────────────── */
function ImportPanel({ onConfirm, onCancel }) {
  const fileRef = useRef(null);
  const [rows, setRows]         = useState([]);
  const [fileName, setFileName] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setError(""); setRows([]); setLoading(true);
    setFileName(file.name);

    const ext = file.name.split(".").pop().toLowerCase();
    if (!["xlsx", "xls"].includes(ext)) {
      setError("Please upload an Excel file (.xlsx or .xls).");
      setLoading(false);
      return;
    }

    try {
      const XLSX = await loadXLSX();
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

      if (!json.length) {
        setError("The Excel sheet appears empty. Check that row 1 contains column headers.");
        setLoading(false);
        return;
      }

      const parsed = normaliseRows(json);
      if (!parsed.length) {
        setError(
          "No valid rows found. Make sure your Excel has at least these columns: " +
          "Customer Name, SVC Number, Division, Status."
        );
      } else {
        setRows(parsed);
      }
    } catch (err) {
      setError("Could not read the file. " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="card" style={{ marginBottom: 20, padding: 16 }}>
      {/* title row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Bulk Import</div>
          <div style={{ fontSize: 11, color: TEXT3, marginTop: 2 }}>
            Accepts Excel files (.xlsx / .xls)
          </div>
        </div>
        <button
          onClick={onCancel}
          style={{ background: "transparent", border: "none", color: TEXT3, fontSize: 18, cursor: "pointer", lineHeight: 1, padding: 2 }}
        >
          ✕
        </button>
      </div>
    
      {/* drop zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        style={{
          border: `2px dashed ${rows.length ? PRIMARY : BORDER}`,
          borderRadius: 10, padding: "22px 16px", textAlign: "center",
          cursor: "pointer", transition: "border-color .2s",
          background: rows.length ? "rgba(78,157,138,.06)" : "transparent",
          marginBottom: 12,
        }}
      >
                <div style={{ marginBottom: 6 }}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="34"
            height="34"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
            style={{ opacity: 0.7 }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
            />
          </svg>
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, color: TEXT2 }}>
          {fileName || "Tap to choose Excel file or drag & drop"}
        </div>
        {loading && (
          <div style={{ fontSize: 11, color: TEXT3, marginTop: 6 }}>Reading…</div>
        )}
        {!loading && fileName && !error && rows.length > 0 && (
          <div style={{ fontSize: 11, color: SUCCESS_TEXT, marginTop: 6, fontWeight: 600 }}>
            ✓ {rows.length} row{rows.length !== 1 ? "s" : ""} ready to import
          </div>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />

      {/* error */}
      {error && (
        <div
          style={{
            background: "rgba(224,85,85,.12)", border: "1px solid #e05555",
            borderRadius: 8, padding: "10px 12px", fontSize: 12,
            color: "#e05555", marginBottom: 12,
          }}
        >
          {error}
        </div>
      )}

      {/* preview table */}
      {rows.length > 0 && (
        <div style={{ marginBottom: 14, overflowX: "auto" }}>
          <div style={{ fontSize: 11, color: TEXT3, marginBottom: 6 }}>Preview (first 5 rows)</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
            <thead>
              <tr>
                {["Customer", "SVC", "Division", "Status"].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: "left", padding: "4px 6px",
                      color: TEXT3, fontWeight: 600,
                      borderBottom: `1px solid ${BORDER}`,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 5).map((r) => (
                <tr key={r.id}>
                  <td style={{ padding: "5px 6px", color: TEXT }}>{r.customer}</td>
                  <td style={{ padding: "5px 6px", color: PRIMARY, fontFamily: "'DM Mono',monospace" }}>{r.svc}</td>
                  <td style={{ padding: "5px 6px", color: TEXT2 }}>{r.division}</td>
                  <td style={{ padding: "5px 6px" }}>
                    <span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > 5 && (
            <div style={{ fontSize: 11, color: TEXT3, marginTop: 5, textAlign: "center" }}>
              + {rows.length - 5} more row{rows.length - 5 !== 1 ? "s" : ""}
            </div>
          )}
        </div>
      )}

      {/* confirm */}
      {rows.length > 0 && (
        <button
          onClick={() => onConfirm(fileRef.current?.files[0])}
          style={{
            width: "100%", background: PRIMARY, color: "#fff",
            border: "none", borderRadius: 10, padding: "12px",
            fontSize: 14, fontWeight: 700, cursor: "pointer",
            fontFamily: "'DM Sans',sans-serif",
          }}
        >
          Import {rows.length} Customer{rows.length !== 1 ? "s" : ""}
        </button>
      )}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */
export default function AdminCustomers({ onView, onNew, openImport, onImportMounted }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showImport, setShowImport] = useState(false);
  const [importedCount, setImportedCount] = useState(0);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (openImport) {
      setShowImport(true);
      onImportMounted?.();   
    }
  }, []);
  
   useEffect(() => {
    getSubmissions({ size:100 })
      .then(res => setCustomers(res.content || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [importedCount]);

  const allCustomers = customers;

  const filtered = allCustomers.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      (s.customerName  || "").toLowerCase().includes(q) ||
      (s.serviceNumber || "").toLowerCase().includes(q) ||
      (s.division      || "").toLowerCase().includes(q);

    const matchFilter =
      filter === "All" ||
      (filter === "Pending"   && s.status === "PENDING") ||
      (filter === "Submitted" && s.status === "SUBMITTED");

    return matchSearch && matchFilter;
  });

  const handleImportConfirm = async (file) => {
    try {
      const { importExcel } = await import("../../api/admin.js");
      const res = await importExcel(file);
      // Refresh customer list after import
      const { getSubmissions } = await import("../../api/admin.js");
      const subs = await getSubmissions({ size:100 });
      // setExtraCustomers([]); // clear local extras
      // Re-trigger reload by bumping a counter
      setImportedCount(res?.message?.match(/\d+/)?.[0] || "some");
      setShowImport(false);
    } catch(e) {
      alert(e.message || "Import failed.");
    }
  };

  return (
    <>
      {/* HEADER — title only, no back button, nav bar handles navigation */}
      <div className="header">
        <div className="header-title">Customers</div>
      </div>

      <div className="screen">

        {/* ACTION BUTTONS */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
          <button
            onClick={onNew}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
              background: PRIMARY, color: "#fff", border: "none",
              borderRadius: 10, padding: "13px 10px",
              fontSize: 13, fontWeight: 700, cursor: "pointer",
              fontFamily: "'DM Sans',sans-serif",
              boxShadow: "0 4px 14px rgba(78,157,138,.3)",
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="8" r="4"/>
              <path d="M20 21a8 8 0 1 0-16 0"/>
              <line x1="12" y1="14" x2="12" y2="20"/>
              <line x1="9" y1="17" x2="15" y2="17"/>
            </svg>
            Add Customer
          </button>

          <button
            onClick={() => setShowImport((v) => !v)}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
              background: SURFACE2,
              color: showImport ? PRIMARY : TEXT,
              border: `1.5px solid ${showImport ? PRIMARY : BORDER}`,
              borderRadius: 10, padding: "13px 10px",
              fontSize: 13, fontWeight: 700, cursor: "pointer",
              fontFamily: "'DM Sans',sans-serif",
              transition: "border-color .2s, color .2s",
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Bulk Import
          </button>
        </div>

        {/* IMPORT SUCCESS TOAST */}
        {importedCount > 0 && (
          <div
            style={{
              background: "rgba(78,157,138,.12)", border: `1px solid ${SUCCESS_TEXT}`,
              borderRadius: 10, padding: "10px 14px", marginBottom: 14,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}
          >
            <span style={{ fontSize: 13, color: SUCCESS_TEXT, fontWeight: 600 }}>
              ✓ {importedCount} customer{importedCount !== 1 ? "s" : ""} imported
            </span>
            <button
              onClick={() => setImportedCount(0)}
              style={{ background: "none", border: "none", color: TEXT3, cursor: "pointer", fontSize: 14 }}
            >
              ✕
            </button>
          </div>
        )}

        {/* IMPORT PANEL */}
        {showImport && (
          <ImportPanel
            onConfirm={handleImportConfirm}
            onCancel={() => setShowImport(false)}
          />
        )}

        {/* SEARCH */}
        <div style={{ position: "relative", marginBottom: 10 }}>
          <svg
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            style={{
              position: "absolute", left: 12, top: "50%",
              transform: "translateY(-50%)", width: 15, height: 15,
              opacity: 0.45, pointerEvents: "none",
            }}
          >
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SVC, division…"
            style={{ paddingLeft: 36 }}
          />
        </div>

        {/* FILTER PILLS */}
        <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
          {["All", "Pending", "Submitted"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "5px 14px", borderRadius: 20, fontSize: 11,
                border: `1px solid ${filter === f ? PRIMARY : BORDER}`,
                background: filter === f ? PRIMARY : "transparent",
                color: filter === f ? "#fff" : TEXT2,
                cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
                transition: "all .15s",
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* COUNT */}
        <div style={{ fontSize: 11, color: TEXT3, marginBottom: 10 }}>
          {filtered.length} customer{filtered.length !== 1 ? "s" : ""}
        </div>

        {/* CUSTOMER LIST */}
        {filtered.map((s) => (
          <div
            key={s.id}
            className="card"
            style={{
              marginBottom: 10, padding: "12px 14px",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}
          >
            {/* LEFT: name + SVC · division */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 5 }}>
                      {s.customerName}
                    </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: PRIMARY }}>
                      {s.serviceNumber}
                    </span>
                <span style={{ color: TEXT3, fontSize: 11 }}>·</span>
                <span style={{ fontSize: 11, color: TEXT2 }}>{s.division}</span>
              </div>
            </div>

            {/* RIGHT: status badge + View button */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, marginLeft: 10 }}>
              {s.status === "PENDING" ? (
                <span className="badge badge-pending">Pending</span>
              ) : (
                <span style={{ fontSize: 11, color: "#4e9d8a", fontWeight: 500 }}>Submitted</span>
              )}
              <button
                onClick={() => onView(s)}
                style={{
                  background: SURFACE2, border: `1px solid ${BORDER}`,
                  color: TEXT, borderRadius: 7, padding: "6px 14px",
                  fontSize: 12, fontWeight: 600, cursor: "pointer",
                  fontFamily: "'DM Sans',sans-serif",
                }}
              >
                View
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div
            className="card"
            style={{ textAlign: "center", color: TEXT3, fontSize: 13, padding: 28 }}
          >
            No customers match your search.
          </div>
        )}

      </div>
    </>
  );
}
