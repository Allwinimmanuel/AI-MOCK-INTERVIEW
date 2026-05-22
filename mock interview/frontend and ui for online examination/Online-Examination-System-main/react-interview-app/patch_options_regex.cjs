const fs = require('fs');
const path = 'c:/Users/alwin immanuel.J/Downloads/working folder/mock interview/frontend and ui for online examination/Online-Examination-System-main/react-interview-app/src/pages/CandidateCodingEnv.jsx';

let code = fs.readFileSync(path, 'utf8');

const regexOptions = /(\{\/\* Options \*\/\}\s*<div className="space-y-3">)/g;
code = code.replace(regexOptions, `                {/* Options (Hidden for Technical Rounds 3, 4, 5) */}
                {!['3', '4', '5'].includes(String(roundId)) && (
                  <div className="space-y-3">`);

const regexEndOptions = /(<\/span>\s*<\/button>\s*\)\)\}\s*<\/div>\s*\{\/\* ── Voice \/ Text Answer Input \(Rounds 3-5\) ── \*\/\})/g;
code = code.replace(regexEndOptions, `                      </span>
                    </button>
                  ))}
                  </div>
                )}

                {/* ── Voice / Text Answer Input (Rounds 3-5) ── */}`);

fs.writeFileSync(path, code);
console.log("Patched options via regex!");
