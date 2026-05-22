const fs = require('fs');
const path = 'c:/Users/alwin immanuel.J/Downloads/working folder/mock interview/frontend and ui for online examination/Online-Examination-System-main/react-interview-app/src/pages/CandidateCodingEnv.jsx';

let code = fs.readFileSync(path, 'utf8');

const targetStr = `    setSubmitted(true);
      setIsSubmitting(false);
    };`;

const replaceStr = `    setSubmitted(true);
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
  };`;

if(code.includes(targetStr)) {
  code = code.replace(targetStr, replaceStr);
  fs.writeFileSync(path, code);
  console.log("Patched successfully!");
} else {
  console.log("Target string not found!");
}
