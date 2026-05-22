const fs = require('fs');
const path = 'c:/Users/alwin immanuel.J/Downloads/working folder/mock interview/frontend and ui for online examination/Online-Examination-System-main/react-interview-app/src/pages/CandidateCodingEnv.jsx';

let code = fs.readFileSync(path, 'utf8');

const targetStr = `const actualTotal = codingQs[i]?.testcases?.length || 0;`;
const replaceStr = `const visLen = codingQs[i]?.visibleTestcases?.length || 0;
        const hidLen = codingQs[i]?.hiddenTestcases?.length || 0;
        const actualTotal = visLen + hidLen;`;

if(code.includes(targetStr)) {
  code = code.replace(targetStr, replaceStr);
  fs.writeFileSync(path, code);
  console.log("Patched correctly!");
} else {
  console.log("Not found.");
}
