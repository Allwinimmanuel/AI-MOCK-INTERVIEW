const fs = require('fs');
const path = 'c:/Users/alwin immanuel.J/Downloads/working folder/mock interview/frontend and ui for online examination/Online-Examination-System-main/react-interview-app/src/pages/CandidateCodingEnv.jsx';

let code = fs.readFileSync(path, 'utf8');

code = code.replace(/currentWarnings >= 4/g, "currentWarnings >= 3");
code = code.replace(/currentWarnings < 4/g, "currentWarnings < 3");
code = code.replace(/Warnings: \{warningCount\} \/ 3/g, "Warnings: {warningCount} / 3"); // just in case

fs.writeFileSync(path, code);
console.log("Patched 3-strike logic!");
