import React, { useState } from "react";
import { TEXT2, TEXT3, PRIMARY, BORDER, SURFACE2, TEXT, DANGER } from "../../constants";
import { exportExcel, exportPdf, getSubmissions } from "../../api/admin.js";
import { getToken } from "../../api/client.js";

const EMPTY_FILTERS = { status: "", division: "", serviceNumber: "", from: "", to: "" };

function StyledSelect({ value, onChange, children }) {
  return (
    <select
      value={value}
      onChange={onChange}
      style={{
        width: "100%",
        background: SURFACE2,
        color: value ? TEXT : TEXT3,
        border: `1px solid ${BORDER}`,
        borderRadius: 10,
        padding: "12px 14px",
        fontSize: 14,
        fontFamily: "'DM Sans', sans-serif",
        appearance: "none",
        WebkitAppearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236a7a6a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 14px center",
        cursor: "pointer",
        outline: "none",
      }}
    >
      {children}
    </select>
  );
}

export default function ExportScreen({ onBack }) {
  const [filters, setFilters]         = useState(EMPTY_FILTERS);
  const [applying, setApplying]       = useState(false);
  const [resultCount, setResultCount] = useState(null);   // null = not yet applied
  const [appliedParams, setAppliedParams] = useState(null); // snapshot used for export
  const [loading, setLoading]         = useState(null);   // "excel" | "pdf" | null
  const [error, setError]             = useState("");
  const [success, setSuccess]         = useState("");

  const buildParams = (f = filters) => ({
    status:        f.status        || undefined,
    division:      f.division      || undefined,
    serviceNumber: f.serviceNumber || undefined,
    from:          f.from ? `${f.from}T00:00:00` : undefined,
    to:            f.to   ? `${f.to}T23:59:59`   : undefined,
  });

  // Step 1 — Apply: fetch count only (size=1 is enough to get totalElements)
  const handleApply = async () => {
    setError(""); setSuccess("");
    setApplying(true);
    setResultCount(null);
    setAppliedParams(null);
    try {
      const res = await getSubmissions({ ...buildParams(), size: 1 });
      const count = res.totalElements ?? 0;
      setResultCount(count);
      setAppliedParams(buildParams()); // snapshot current filters for export
    } catch (e) {
      setError(e.message || "Failed to apply filters.");
    } finally {
      setApplying(false);
    }
  };

  // Step 2 — Download: uses snapshotted params, resets filters afterwards
  const handleExport = (type) => {
    setError(""); setSuccess("");
    const token = getToken('ROLE_ADMIN');
    if (!token) { setError("You are not logged in."); return; }
    setLoading(type);
    const url = type === "excel"
      ? exportExcel(appliedParams)
      : exportPdf(appliedParams);
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        if (!res.ok) throw new Error("Export failed. Please try again.");
        return res.blob();
      })
      .then(blob => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = type === "excel" ? "submissions.xlsx" : "submissions.pdf";
        a.click();
        URL.revokeObjectURL(a.href);
        setSuccess(`${type === "excel" ? "Excel" : "PDF"} downloaded successfully.`);
        // Reset everything so the user starts fresh for the next export
        setFilters(EMPTY_FILTERS);
        setResultCount(null);
        setAppliedParams(null);
      })
      .catch(e => setError(e.message || "Export failed."))
      .finally(() => setLoading(null));
  };

  const set = (k) => (e) => {
    setFilters(p => ({ ...p, [k]: e.target.value }));
    // Invalidate the previous result whenever a filter is changed
    setResultCount(null);
    setAppliedParams(null);
    setSuccess("");
  };

  return (
    <>
      <div className="header">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="back-btn" onClick={onBack}>←</button>
          <span style={{ fontWeight: 700, fontSize: 16, color: "#fff" }}>Export data</span>
        </div>
      </div>

      <div className="screen">
        <div style={{ fontSize: 13, color: TEXT2, marginBottom: 20 }}>
          Apply filters before exporting. Leave fields blank to export all records.
        </div>

        {error && (
          <div style={{
            background: "rgba(224,85,85,.12)", border: `1px solid ${DANGER}`,
            borderRadius: 8, padding: "10px 14px", marginBottom: 14,
            fontSize: 12, color: DANGER,
          }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{
            background: "rgba(78,160,120,.12)", border: `1px solid ${PRIMARY}`,
            borderRadius: 8, padding: "10px 14px", marginBottom: 14,
            fontSize: 12, color: PRIMARY,
          }}>
            ✓ {success}
          </div>
        )}

        {/* STATUS */}
        <div className="field">
          <div className="label">Status</div>
          <StyledSelect value={filters.status} onChange={set("status")}>
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="SUBMITTED">Submitted</option>
          </StyledSelect>
        </div>

        {/* DIVISION */}
        <div className="field">
          <div className="label">Division</div>
          <input
            value={filters.division}
            onChange={set("division")}
            placeholder="e.g. Koduru, Bandar (any case)"
          />
        </div>

        {/* SERVICE NUMBER */}
        <div className="field">
          <div className="label">Service Number</div>
          <input
            value={filters.serviceNumber}
            onChange={set("serviceNumber")}
            placeholder="e.g. SVC-2024-1432"
          />
        </div>

        {/* DATE RANGE */}
        <div className="label" style={{ marginBottom: 6 }}>Date Range</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 10, color: TEXT3, marginBottom: 4 }}>FROM</div>
            <input type="date" value={filters.from} onChange={set("from")} />
          </div>
          <div>
            <div style={{ fontSize: 10, color: TEXT3, marginBottom: 4 }}>TO</div>
            <input type="date" value={filters.to} onChange={set("to")} />
          </div>
        </div>

        {/* ── APPLY BUTTON ── */}
        <button
          className="btn-primary"
          style={{ marginBottom: 16, opacity: applying ? 0.7 : 1 }}
          onClick={handleApply}
          disabled={applying || !!loading}
        >
          {applying ? "Checking…" : "Apply filters →"}
        </button>

        {/* ── RESULT COUNT BANNER ── */}
        {resultCount !== null && (
          <div style={{
            background: resultCount === 0
              ? "rgba(224,85,85,.08)"
              : "rgba(78,160,120,.1)",
            border: `1px solid ${resultCount === 0 ? DANGER : PRIMARY}`,
            borderRadius: 10,
            padding: "12px 16px",
            marginBottom: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
            <div>
              <div style={{
                fontSize: 22, fontWeight: 700,
                color: resultCount === 0 ? DANGER : PRIMARY,
              }}>
                {resultCount}
              </div>
              <div style={{ fontSize: 12, color: TEXT2, marginTop: 2 }}>
                {resultCount === 1 ? "record matches" : "records match"} your filters
              </div>
            </div>
            {resultCount === 0 && (
              <div style={{ fontSize: 12, color: TEXT3 }}>
                Adjust filters and apply again
              </div>
            )}
          </div>
        )}

        {/* ── EXPORT BUTTONS — only shown after apply returns results ── */}
        {resultCount !== null && resultCount > 0 && (
          <>
            <button
              className="btn-primary"
              style={{ marginBottom: 10, opacity: loading ? 0.7 : 1 }}
              onClick={() => handleExport("excel")}
              disabled={!!loading}
            >
              {loading === "excel" ? "Downloading…" : "↓ Export as Excel"}
            </button>

            <button
              onClick={() => handleExport("pdf")}
              disabled={!!loading}
              style={{
                width: "100%", background: SURFACE2, color: TEXT,
                border: `1px solid ${BORDER}`, borderRadius: 10,
                padding: 14, fontSize: 15, cursor: "pointer",
                fontFamily: "'DM Sans',sans-serif", marginBottom: 8,
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading === "pdf" ? "Downloading…" : "↓ Export as PDF"}
            </button>
          </>
        )}
      </div>
    </>
  );
}
