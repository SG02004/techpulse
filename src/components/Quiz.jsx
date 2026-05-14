import { useCallback, useEffect, useMemo, useState } from "react";
import { generateQuiz } from "../services/newsService";

function Quiz({ isOpen, onClose, article }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [quizData, setQuizData] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);

  const questions = useMemo(() => quizData?.questions || [], [quizData]);

  const resetQuizState = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setQuizComplete(false);
  };

  const loadQuiz = useCallback(async () => {
    if (!article?.title) return;
    setLoading(true);
    setError("");
    resetQuizState();
    const result = await generateQuiz(article.title, article.excerpt || "");
    if (!result || result.error || !Array.isArray(result.questions) || !result.questions.length) {
      setQuizData(null);
      setError("Could not generate quiz. Please try again.");
    } else {
      setQuizData(result);
    }
    setLoading(false);
  }, [article]);

  useEffect(() => {
    if (isOpen && article) {
      const timer = setTimeout(() => {
        void loadQuiz();
      }, 0);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [article, isOpen, loadQuiz]);

  if (!isOpen) {
    return null;
  }

  const current = questions[currentQuestion];

  const getOptionLetter = (optionText = "") => {
    const match = optionText.trim().match(/^([A-D])\./i);
    return match ? match[1].toUpperCase() : "";
  };

  const onSelectOption = (option) => {
    if (!current || selectedAnswer !== null) return;
    setSelectedAnswer(option);
    const selectedLetter = getOptionLetter(option);
    if (selectedLetter && selectedLetter === String(current.correct || "").toUpperCase()) {
      setScore((value) => value + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((value) => value + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      return;
    }
    setQuizComplete(true);
    setShowResult(true);
  };

  const resultMessage =
    score === 3
      ? "Perfect score! ??"
      : score === 2
        ? "Great job! ??"
        : "Keep reading and try again! ??";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(15, 23, 42, 0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#ffffff",
          width: "100%",
          maxWidth: "500px",
          borderRadius: "16px",
          padding: "22px",
          boxShadow: "0 20px 50px rgba(15, 23, 42, 0.25)",
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "24px", fontWeight: 800, color: "#0f172a" }}>?? Quiz</h2>
            <p style={{ margin: "6px 0 0", fontSize: "12px", color: "#64748b" }}>{article?.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "4px 10px",
              background: "#f8fafc",
              cursor: "pointer",
              height: "fit-content",
            }}
          >
            X
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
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
            <p style={{ marginTop: "12px", color: "#334155", fontWeight: 600 }}>Generating quiz...</p>
          </div>
        ) : null}

        {!loading && error ? (
          <div style={{ textAlign: "center", padding: "28px 0" }}>
            <p style={{ color: "#b91c1c", fontWeight: 600 }}>{error}</p>
            <button
              type="button"
              onClick={loadQuiz}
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

        {!loading && !error && current && !quizComplete ? (
          <div>
            <p style={{ marginTop: "14px", fontSize: "12px", color: "#64748b" }}>
              Question {currentQuestion + 1} of {questions.length}
            </p>
            <h3 style={{ marginTop: "8px", color: "#0f172a", fontSize: "22px" }}>{current.question}</h3>

            <div style={{ marginTop: "16px", display: "grid", gap: "10px" }}>
              {(current.options || []).map((option, index) => {
                const optionLetter = getOptionLetter(option);
                const correctLetter = String(current.correct || "").toUpperCase();
                const isSelected = selectedAnswer === option;
                const isCorrect = optionLetter === correctLetter;

                let background = "#ffffff";
                let border = "1px solid #1f2937";
                let color = "#111827";

                if (selectedAnswer !== null) {
                  if (isCorrect) {
                    background = "#dcfce7";
                    border = "1px solid #16a34a";
                    color = "#166534";
                  } else if (isSelected && !isCorrect) {
                    background = "#fee2e2";
                    border = "1px solid #dc2626";
                    color = "#991b1b";
                  } else {
                    background = "#f1f5f9";
                    border = "1px solid #cbd5e1";
                    color = "#475569";
                  }
                }

                return (
                  <button
                    key={`option-${index}`}
                    type="button"
                    onClick={() => onSelectOption(option)}
                    disabled={selectedAnswer !== null}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      border,
                      background,
                      color,
                      cursor: selectedAnswer === null ? "pointer" : "not-allowed",
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {selectedAnswer !== null ? (
              <div>
                <p style={{ marginTop: "12px", color: "#475569", fontStyle: "italic" }}>
                  {current.explanation}
                </p>
                <button
                  type="button"
                  onClick={nextQuestion}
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
                  {currentQuestion === questions.length - 1 ? "See Results" : "Next Question"}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {!loading && !error && showResult ? (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <h3 style={{ color: "#0f172a", fontSize: "24px", margin: 0 }}>You got {score}/3 correct</h3>
            <p style={{ marginTop: "10px", color: "#334155", fontWeight: 600 }}>{resultMessage}</p>
            <button
              type="button"
              onClick={onClose}
              style={{
                marginTop: "16px",
                border: "none",
                borderRadius: "10px",
                background: "#0f172a",
                color: "#ffffff",
                padding: "10px 16px",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default Quiz;
