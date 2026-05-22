const fs = require('fs');
const path = 'c:/Users/alwin immanuel.J/Downloads/working folder/mock interview/frontend and ui for online examination/Online-Examination-System-main/react-interview-app/src/pages/CandidateCodingEnv.jsx';

let code = fs.readFileSync(path, 'utf8');

const targetStr = `                {/* Options */}
                <div className="space-y-3">`;

const replaceStr = `                {/* Options (Hidden for Technical Rounds 3, 4, 5) */}
                {!['3', '4', '5'].includes(String(roundId)) && (
                  <div className="space-y-3">`;

if (code.includes(targetStr)) {
  code = code.replace(targetStr, replaceStr);

  const endTarget = `                      <span className="flex-1">{opt}</span>
                    </button>
                  ))}
                </div>

                {/* ── Voice / Text Answer Input (Rounds 3-5) ── */}`;
                
  const endReplace = `                      <span className="flex-1">{opt}</span>
                    </button>
                  ))}
                  </div>
                )}

                {/* ── Voice / Text Answer Input (Rounds 3-5) ── */}`;

  if (code.includes(endTarget)) {
      code = code.replace(endTarget, endReplace);
      fs.writeFileSync(path, code);
      console.log("Patched options hiding correctly!");
  } else {
      console.log("End target not found!");
  }
} else {
  console.log("Target string not found!");
}
