const fs = require('fs');
const path = 'c:/Users/alwin immanuel.J/Downloads/working folder/mock interview/frontend and ui for online examination/Online-Examination-System-main/react-interview-app/src/pages/CandidateCodingEnv.jsx';

let code = fs.readFileSync(path, 'utf8');

const targetStr = `    // Aggregation logic
    const questionsData = [];
    let combinedScore = 0;
    let combinedMaxScore = 0;
    
    // Auto-inject current active question if not saved yet
    const currentAnsState = codingAnswers[currentIdx];
    
    for (let i = 0; i < codingQs.length; i++) {
        const qData = (i === currentIdx && !currentAnsState?.metrics) ? { code, language } : (codingAnswers[i] || {});
        
        const visLen = codingQs[i]?.visibleTestcases?.length || 0;
        const hidLen = codingQs[i]?.hiddenTestcases?.length || 0;
        const actualTotal = visLen + hidLen;
        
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
    }`;

const replaceStr = `    // Aggregation logic
    const questionsData = [];
    let combinedScore = 0;
    let combinedMaxScore = 0;
    
    // Evaluate any unsaved code before final submission
    for (let i = 0; i < codingQs.length; i++) {
        let qData = (i === currentIdx && (!codingAnswers[currentIdx] || !codingAnswers[currentIdx].metrics)) 
          ? { code, language } 
          : (codingAnswers[i] || {});
          
        const visLen = codingQs[i]?.visibleTestcases?.length || 0;
        const hidLen = codingQs[i]?.hiddenTestcases?.length || 0;
        const actualTotal = visLen + hidLen;
        
        let qMetrics = qData.metrics;

        // Auto-evaluate if they wrote code but forgot to save
        if (!qMetrics && qData.code && qData.code.trim() !== '') {
            const allTcs = [...(codingQs[i]?.visibleTestcases || []), ...(codingQs[i]?.hiddenTestcases || [])];
            let pCount = 0;
            let fCount = 0;
            let tRt = 0;
            let fErr = null;
            
            for (let t = 0; t < allTcs.length; t++) {
                try {
                    const t0 = Date.now();
                    const evalData = await runSingle(qData.code, qData.language, allTcs[t].input);
                    tRt += (Date.now() - t0);
                    const res = classifyResult(evalData);
                    if (res.type === 'OK' && res.output === allTcs[t].expected.trim()) {
                        pCount++;
                    } else {
                        fCount++;
                        if (!fErr) fErr = res.type === 'OK' ? 'Wrong Answer' : res.type;
                    }
                } catch (e) {
                    fCount++;
                    if (!fErr) fErr = 'NetworkError';
                }
            }
            
            const pct = actualTotal > 0 ? Math.round((pCount / actualTotal) * 100) : 0;
            let vdict = (pCount === actualTotal) ? 'Accepted' : (fErr || 'Wrong Answer');
            if (actualTotal === 0) vdict = 'No Testcases';
            
            qMetrics = {
                passedCount: pCount,
                totalTestcases: actualTotal,
                passPercentage: pct,
                runtime: actualTotal > 0 ? Math.round(tRt / actualTotal) + 'ms' : '0ms',
                verdict: vdict
            };
            qData.metrics = qMetrics;
        } else if (!qMetrics) {
            qMetrics = { passPercentage: 0, passedCount: 0, totalTestcases: actualTotal, runtime: '0ms', verdict: 'Not Attempted' };
        }
        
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
    }`;

if(code.includes(targetStr)) {
  code = code.replace(targetStr, replaceStr);
  fs.writeFileSync(path, code);
  console.log("Patched auto-evaluation correctly!");
} else {
  console.log("Target string not found for auto-evaluation.");
}
