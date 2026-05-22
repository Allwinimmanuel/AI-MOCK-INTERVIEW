const fs = require('fs');

let setupJs = fs.readFileSync('js/setup-config.js', 'utf8');

const renderAllRegex = /function renderAll\(\) \{[\s\S]*?return header\(\) \+ round1\(\) \+ round2\(\) \+ round3\(\) \+ round4\(\) \+ round5\(\) \+ allocateAllBtn\(\);[\s\S]*?\}/;

const newRenderAll = `
  function renderRoundConfig(roundNum) {
    let configHtml = header();
    if (roundNum === 1) configHtml += round1();
    else if (roundNum === 2) configHtml += round2();
    else if (roundNum === 3) configHtml += round3();
    else if (roundNum === 4) configHtml += round4();
    else if (roundNum === 5) configHtml += round5();
    else configHtml += genericRound(roundNum); // fallback for custom added rounds

    return configHtml;
  }

  function genericRound(num) {
    return \`
      <div class="card" style="margin-bottom:24px; padding:24px; background:rgba(30,41,59,0.3); border:1px solid var(--border-primary); border-radius:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
          <div>
            <span class="badge badge-primary" style="margin-bottom:12px; display:inline-block;">Round \${num}</span>
            <h3 style="margin:0; font-size:20px; font-weight:700;">Custom Round</h3>
            <p style="margin:4px 0 0 0; color:var(--text-tertiary); font-size:13px;">Manage custom evaluation for Round \${num}</p>
          </div>
        </div>
        <div style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.05); border-radius:12px; padding:24px; margin-top:20px;">
          <h4 style="margin-top:0;">Evaluation Config</h4>
          <p style="font-size:13px; color:var(--text-secondary); margin-bottom:20px;">Standard custom round assessment template.</p>
          <div style="text-align:right;">
            <button class="btn" onclick="SetupConfig.allocateRound(\${num})" style="background:#ffffff; color:#0f172a; border:none; border-radius:8px; font-weight:600; padding:10px 20px; box-shadow: 0 4px 12px rgba(255,255,255,0.1); cursor:pointer;">Allocate &amp; Schedule Round \${num}</button>
          </div>
        </div>
      </div>
    \`;
  }
`;

setupJs = setupJs.replace(renderAllRegex, newRenderAll.trim());

const allocateRoundRegex = /function allocateRound\(num\) \{[\s\S]*?return true;[\s\S]*?\}/;

// Wait, allocateRound uses `document.querySelectorAll`. If we only render one round at a time, some IDs might overlap or it might just read the current DOM correctly.
// Let's modify the export
const exportRegex = /renderAll, /;
setupJs = setupJs.replace(exportRegex, 'renderRoundConfig, ');

fs.writeFileSync('js/setup-config.js', setupJs, 'utf8');
console.log('setup-config.js refactored');
