import { useCallback, useEffect, useState } from "react";
import { generateLearningPath } from "../services/newsService";

function LearningPath({ isOpen, onClose, readEvents, categories }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const loadPath = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await generateLearningPath(readEvents || [], categories || []);
    if (!result || result.error) {
      setData(null);
      setError("Could not generate your learning path. Please try again.");
    } else {
      setData(result);
    }
    setLoading(false);
  }, [categories, readEvents]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        void loadPath();
      }, 0);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, loadPath]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "20px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#ffffff",
          width: "100%",
          maxWidth: "600px",
          maxHeight: "85vh",
          overflowY: "auto",
          borderRadius: "16px",
          padding: "24px",
          boxShadow: "0 20px 50px rgba(15, 23, 42, 0.25)",
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            float: "right",
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            padding: "4px 10px",
            background: "#f8fafc",
            cursor: "pointer",
          }}
        >
          X
        </button>

        {loading ? (
          <div style={{ textAlign: "center", padding: "48px 0" }}>
            <div
              style={{
                margin: "0 auto",
                width: "28px",
                height: "28px",
                border: "3px solid #cbd5e1",
                borderTop: "3px solid #2563eb",
                borderRadius: "999px",
                animation: "spin 1s linear infinite",
              }}
            />
            <p style={{ marginTop: "14px", color: "#334155", fontWeight: 600 }}>
              Generating your personalized path...
            </p>
          </div>
        ) : null}

        {!loading && error ? (
          <div style={{ textAlign: "center", padding: "30px 0" }}>
            <p style={{ color: "#b91c1c", fontWeight: 600 }}>{error}</p>
            <button
              type="button"
              onClick={loadPath}
              style={{
                marginTop: "14px",
                border: "none",
                borderRadius: "10px",
                background: "#2563eb",
                color: "#ffffff",
                padding: "10px 16px",
                cursor: "pointer",
              }}
            >
              Retry
            </button>
          </div>
        ) : null}

        {!loading && !error && data ? (
          <div>
            <h2 style={{ fontSize: "28px", fontWeight: 800, color: "#0f172a", marginTop: "8px" }}>
              {data.title || "Your Personalized Learning Path"}
            </h2>
            <p style={{ color: "#64748b", marginTop: "8px", marginBottom: "20px" }}>
              {data.summary}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {(data.weeks || []).map((weekItem) => (
                <div
                  key={`week-${weekItem.week}`}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "14px",
                    padding: "16px",
                    position: "relative",
                    paddingLeft: "56px",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "14px",
                      width: "30px",
                      height: "30px",
                      borderRadius: "999px",
                      background: "#3b82f6",
                      color: "#ffffff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: "13px",
                    }}
                  >
                    {weekItem.week}
                  </span>
                  <h3 style={{ margin: 0, color: "#0f172a", fontWeight: 700 }}>
                    {weekItem.focus}
                  </h3>
                  <p style={{ marginTop: "6px", color: "#64748b", fontStyle: "italic" }}>
                    {weekItem.goal}
                  </p>
                  <ul style={{ marginTop: "10px", color: "#334155", paddingLeft: "18px" }}>
                    {(weekItem.actions || []).map((action, index) => (
                      <li key={`action-${weekItem.week}-${index}`} style={{ marginBottom: "6px" }}>
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: "20px",
                background: "#e0f2fe",
                border: "1px solid #bae6fd",
                borderRadius: "12px",
                padding: "14px",
                color: "#0c4a6e",
              }}
            >
              <span style={{ fontWeight: 600 }}>Your Next Step: </span>
              <strong>{data.next_skill}</strong>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default LearningPath;
