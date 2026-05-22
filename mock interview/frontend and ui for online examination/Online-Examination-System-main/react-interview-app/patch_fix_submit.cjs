const fs = require('fs');
const path = 'c:/Users/alwin immanuel.J/Downloads/working folder/mock interview/frontend and ui for online examination/Online-Examination-System-main/react-interview-app/src/pages/CandidateCodingEnv.jsx';

let code = fs.readFileSync(path, 'utf8');

// The exact string to replace
const badSubmitLogicStart = `  const handleSubmit = useCallback(async () => {`;
const badSubmitLogicEndIdx = code.indexOf(`  // ── Submitting screen ──────────────────────────────────────────────────────`);
const beforeSubmit = code.slice(0, code.indexOf(badSubmitLogicStart));
const afterSubmit = code.slice(badSubmitLogicEndIdx);

const correctSubmitLogic = `  const handleSubmit = useCallback(async () => {
    if (isSubmitting || submitted) return;
    setIsSubmitting(true);

    let timeTaken = \`\${Math.floor((Date.now() - startTime.current) / 60000)}m\`;

    if (examType === 'mcq') {
      const mcqQs = questions.filter(q => q.type === 'mcq');
      const correct = mcqQs.filter(q => mcqAnswers[q.id] === q.answer).length;
      let score = mcqQs.length > 0 ? Math.round((correct / mcqQs.length) * 100) : 0;
      submitRound(candidateId, driveId, roundId, score, Math.round(score * 0.95), timeTaken);
      setSubmitted(true);
      setIsSubmitting(false);
      setTimeout(() => navigate('/candidate/home'), 3000);
      return;
    }

    // Aggregation logic
    const questionsData = [];
    let combinedScore = 0;
    let combinedMaxScore = 0;
    
    // Auto-inject current active question if not saved yet
    const currentAnsState = codingAnswers[currentIdx];
    
    for (let i = 0; i < codingQs.length; i++) {
        const qData = (i === currentIdx && !currentAnsState?.metrics) ? { code, language } : (codingAnswers[i] || {});
        const actualTotal = codingQs[i]?.testcases?.length || 0;
        const qMetrics = qData.metrics || { passPercentage: 0, passedCount: 0, totalTestcases: actualTotal, runtime: '0ms', verdict: 'Not Attempted' };
        
        combinedScore += qMetrics.passPercentage;
        combinedMaxScore += 100;
        
        questionsData.push({
           questionId: codingQs[i].id,
           title: codingQs[i].title,
           code: qData.code || '',
           language: qData.language || 'javascript',
           verdict: qMetrics.verdict,
           passedCount: qMetrics.passedCount,
           totalTestcases: qMetrics.totalTestcases || actualTotal,
           passPercentage: qMetrics.passPercentage,
           runtime: qMetrics.runtime,
           results: qData.output || []
        });
    }
    
    const finalScore = combinedMaxScore > 0 ? Math.round((combinedScore / combinedMaxScore) * 100) : 0;
    const finalCutoff = Math.round(finalScore * 0.95);

    submitRound(candidateId, driveId, roundId, finalScore, finalCutoff, timeTaken, {
        verdict: finalScore === 100 ? "Accepted" : (finalScore > 0 ? "Partial Accepted" : "Failed"),
        questionsData: questionsData
    });

    setSubmitResult({
      verdict: finalScore === 100 ? "Accepted" : (finalScore > 0 ? "Partial Accepted" : "Failed"),
      passedCount: questionsData.reduce((acc, q) => acc + q.passedCount, 0),
      totalTestcases: questionsData.reduce((acc, q) => acc + q.totalTestcases, 0),
      passPercentage: finalScore,
      runtime: "Aggregated",
      languageUsed: "Multiple"
    });

    setSubmitted(true);
    setIsSubmitting(false);
    setTimeout(() => navigate('/candidate/home'), 6000);
  }, [isSubmitting, submitted, examType, codingAnswers, codingQs, candidateId, driveId, roundId, submitRound, currentIdx, code, language, navigate, questions, mcqAnswers]);

  // ── Navigation helpers ─────────────────────────────────────────────────────
  const goToQuestion = (idx) => {
    if (idx < 0 || idx >= codingQs.length) return;
    
    // Auto-save current question code when navigating away
    setCodingAnswers(prev => ({
      ...prev,
      [currentIdx]: {
        ...prev[currentIdx],
        code,
        language
      }
    }));
    
    // Load target question code
    if (codingAnswers[idx] && codingAnswers[idx].code) {
      setCode(codingAnswers[idx].code);
      setLanguage(codingAnswers[idx].language || 'javascript');
      setOutput(codingAnswers[idx].output || null);
    } else {
      setCode('');
      setLanguage('javascript');
      setOutput(null);
    }
    
    setCurrentIdx(idx);
  };

`;

code = beforeSubmit + correctSubmitLogic + afterSubmit;
fs.writeFileSync(path, code);
console.log("Patched completely and correctly!");
