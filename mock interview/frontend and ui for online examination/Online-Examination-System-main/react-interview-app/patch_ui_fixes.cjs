const fs = require('fs');
const path = 'c:/Users/alwin immanuel.J/Downloads/working folder/mock interview/frontend and ui for online examination/Online-Examination-System-main/react-interview-app/src/pages/CandidateCodingEnv.jsx';

let code = fs.readFileSync(path, 'utf8');

// 1. Camera PIP Position
const cameraTarget = "fixed bottom-6 right-6 z-[9999]";
if (code.includes(cameraTarget)) {
  code = code.replace(cameraTarget, "fixed bottom-6 left-6 z-[9999]");
  console.log("Patched camera position");
}

// 2. Fullscreen Required -> Please Enter Fullscreen + Blue Icon
const fullscreenTarget1 = "<AlertTriangle className=\"w-20 h-20 text-red-500 mb-6 animate-pulse\" />";
const fullscreenReplace1 = "<div className=\"bg-[#3b82f6]/20 p-6 rounded-full mb-6 animate-bounce\"><Play className=\"w-12 h-12 text-[#3b82f6]\" /></div>";

const fullscreenTarget2 = "<h1 className=\"text-3xl font-black text-white mb-4\">Fullscreen Required</h1>";
const fullscreenReplace2 = "<h1 className=\"text-3xl font-black text-white mb-4\">Please Enter Fullscreen</h1>";

if (code.includes(fullscreenTarget1) && code.includes(fullscreenTarget2)) {
  code = code.replace(fullscreenTarget1, fullscreenReplace1);
  code = code.replace(fullscreenTarget2, fullscreenReplace2);
  console.log("Patched fullscreen UI");
}

// 3. Hide MCQ Options for Rounds 3, 4, 5
const optionsTarget = `                {/* Options */}
                <div className="space-y-3">
                  {currentQ?.options?.map((opt, idx) => (`;

const optionsReplace = `                {/* Options (Hidden for Technical Rounds 3, 4, 5) */}
                {!['3', '4', '5'].includes(String(roundId)) && (
                  <div className="space-y-3">
                    {currentQ?.options?.map((opt, idx) => (`;

const optionsEndTarget = `                      <span className="flex-1">{opt}</span>
                    </button>
                  ))}
                </div>

                {/* ── Voice / Text Answer Input (Rounds 3-5) ── */}`;

const optionsEndReplace = `                      <span className="flex-1">{opt}</span>
                    </button>
                  ))}
                  </div>
                )}

                {/* ── Voice / Text Answer Input (Rounds 3-5) ── */}`;

if (code.includes(optionsTarget) && code.includes(optionsEndTarget)) {
  code = code.replace(optionsTarget, optionsReplace);
  code = code.replace(optionsEndTarget, optionsEndReplace);
  console.log("Patched MCQ options hiding");
}

fs.writeFileSync(path, code);
console.log("UI patches complete!");
