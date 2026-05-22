const fs = require('fs');

let appJs = fs.readFileSync('js/app.js', 'utf8');

const setupRegex = /function _renderSetup\(\) \{[\s\S]*?_showSetupStep\(1\);\s*\}/;

const newSetupCode = `
  let currentActiveRound = null;

  function _renderSetup() {
    const activeTitle = Storage.getActiveDriveTitle();
    if (!activeTitle) return navigateTo('dashboard');

    const container = document.getElementById("hiring-drive-setup-container");
    if (!container) return;

    const dash = document.getElementById("drive-analytics-dashboard");
    if (dash) dash.style.display = "none";

    container.innerHTML = \`<div id="drive-rounds-dashboard"></div><div id="round-details-view" style="display:none;"></div>\`;

    _renderRoundCards();
  }

  function _renderRoundCards() {
    const dash = document.getElementById("drive-analytics-dashboard");
    if (dash) dash.style.display = "none";

    const dashboard = document.getElementById("drive-rounds-dashboard");
    const details = document.getElementById("round-details-view");
    if (!dashboard || !details) return;

    dashboard.style.display = "block";
    details.style.display = "none";

    const activeTitle = Storage.getActiveDriveTitle();
    const allDrives = Storage.getHiringDrives();
    const drive = allDrives.find(d => d.title === activeTitle);
    
    if (!drive) return;

    const rounds = drive.rounds || [];

    let html = \`
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
        <h2 style="margin:0; font-size: 24px; font-weight:700; color:var(--text-primary);">\${drive.title} - Rounds</h2>
        <button class="btn btn-primary" onclick="App.addDriveRound()" style="display:flex; align-items:center; gap:8px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Add Round
        </button>
      </div>
      <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap:24px;">
    \`;

    rounds.forEach((round, index) => {
      const num = index + 1;
      const roundNames = ["Aptitude", "Coding", "Spoken Technical", "Spoken Communication", "HR & Behavioral"];
      const roundName = round.title || (roundNames[num - 1] || "Custom Round");
      
      html += \`
        <div class="card card-interactive" style="padding: 24px; position:relative; background: linear-gradient(135deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.6) 100%);">
          <button onclick="App.deleteDriveRound(\${num})" style="position:absolute; top:16px; right:16px; background:rgba(239,68,68,0.1); color:#ef4444; border:none; padding:4px 8px; border-radius:6px; cursor:pointer;" title="Delete Round">
            🗑
          </button>
          <div style="display:flex; align-items:center; gap:12px; margin-bottom: 16px;">
            <div style="width:40px; height:40px; border-radius:10px; background:rgba(59,130,246,0.1); display:flex; align-items:center; justify-content:center; color:var(--primary-400); font-weight:700; font-size:18px;">
              \${num}
            </div>
            <div>
              <h4 style="margin:0; font-size:16px; color:var(--text-primary);">\${roundName}</h4>
              <span style="font-size:12px; color:var(--text-tertiary);">\${round.duration || 30} mins • \${round.count || 10} Questions</span>
            </div>
          </div>
          <button class="btn btn-secondary" style="width:100%; justify-content:center;" onclick="App.openRoundDetails(\${num})">Manage Round</button>
        </div>
      \`;
    });

    if (rounds.length === 0) {
      html += \`
        <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted); background: rgba(255,255,255,0.02); border-radius: 12px; border: 1px dashed rgba(255,255,255,0.1);">
          <div style="font-size: 32px; margin-bottom: 12px;">⚙️</div>
          <h4>No Rounds Configured</h4>
          <p style="font-size: 13px; color: var(--text-tertiary);">Click "Add Round" to start building your hiring pipeline.</p>
        </div>
      \`;
    }

    html += \`</div>\`;
    dashboard.innerHTML = html;
  }

  window.addDriveRound = function() {
    const activeTitle = Storage.getActiveDriveTitle();
    const allDrives = Storage.getHiringDrives();
    const drive = allDrives.find(d => d.title === activeTitle);
    if (!drive) return;

    drive.rounds = drive.rounds || [];
    const num = drive.rounds.length + 1;
    
    let newRound = { num, duration: 30, count: 10 };
    if (num === 1) newRound.title = "Aptitude Round";
    else if (num === 2) newRound.title = "Coding Assessment";
    else if (num === 3) newRound.title = "Technical Interview";
    else if (num === 4) newRound.title = "Communication Round";
    else if (num === 5) newRound.title = "HR Round";
    else newRound.title = \`Custom Round \${num}\`;

    drive.rounds.push(newRound);
    localStorage.setItem("mockInterview_drives", JSON.stringify(allDrives));
    _renderRoundCards();
    UI.toast("Round added successfully.", "success");
  };

  window.deleteDriveRound = function(num) {
    if (!confirm(\`Are you sure you want to delete Round \${num}?\nThis will remove its configuration and affect candidate progress.\`)) return;
    
    const activeTitle = Storage.getActiveDriveTitle();
    const allDrives = Storage.getHiringDrives();
    const drive = allDrives.find(d => d.title === activeTitle);
    if (!drive) return;

    drive.rounds.splice(num - 1, 1);
    
    drive.rounds.forEach((r, idx) => r.num = idx + 1);
    
    localStorage.setItem("mockInterview_drives", JSON.stringify(allDrives));
    _renderRoundCards();
    UI.toast("Round deleted.", "info");
  };

  window.openRoundDetails = function(roundNum) {
    currentActiveRound = roundNum;
    const dashboard = document.getElementById("drive-rounds-dashboard");
    const details = document.getElementById("round-details-view");
    if (!dashboard || !details) return;

    dashboard.style.display = "none";
    details.style.display = "block";
    
    _renderRoundAnalytics(roundNum);

    const configContainer = document.createElement('div');
    configContainer.style.marginTop = '40px';
    if (typeof SetupConfig !== "undefined") {
      configContainer.innerHTML = SetupConfig.renderRoundConfig(roundNum);
    }
    details.appendChild(configContainer);
  };

  function _renderRoundAnalytics(roundNum) {
    const details = document.getElementById("round-details-view");
    const activeTitle = Storage.getActiveDriveTitle();
    const allDrives = Storage.getHiringDrives();
    const drive = allDrives.find(d => d.title === activeTitle);
    
    const candidates = Storage.getAllCandidates() || [];
    
    const roundCandidates = candidates.filter(c => {
      const progress = c.drivesProgress && c.drivesProgress[activeTitle];
      return progress && (progress.shortlistLevel >= roundNum || (progress.shortlistLevel === roundNum - 1 && progress.status === 'rejected'));
    });

    const attendedCount = roundCandidates.filter(c => c.drivesProgress[activeTitle].roundResults && c.drivesProgress[activeTitle].roundResults[roundNum]).length;
    const pendingCount = roundCandidates.length - attendedCount;
    
    const shortlistedCount = roundCandidates.filter(c => c.drivesProgress[activeTitle].shortlistLevel > roundNum).length;
    const rejectedCount = roundCandidates.filter(c => c.drivesProgress[activeTitle].shortlistLevel === roundNum && (c.drivesProgress[activeTitle].status === 'rejected' || c.drivesProgress[activeTitle].disqualified)).length;

    let html = \`
      <button class="btn btn-secondary" onclick="App.backToRoundCards()" style="margin-bottom: 24px; padding: 8px 16px;">← Back to Rounds</button>
      
      <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom: 24px;">
        <div>
          <h2 style="margin:0; font-size: 28px; font-weight:800; color:var(--text-primary);">Round \${roundNum} Dashboard</h2>
          <p style="margin:6px 0 0 0; color:var(--text-secondary);">Manage candidates and configuration specifically for Round \${roundNum}.</p>
        </div>
      </div>

      <div class="stats-grid" style="margin-bottom: 32px;">
        <div class="stat-card">
          <div class="stat-icon" style="background:rgba(59,130,246,0.1); color:var(--primary-400);">👥</div>
          <div class="stat-val">\${attendedCount}</div>
          <div class="stat-label">Attended</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:rgba(245,158,11,0.1); color:var(--warning-400);">⏳</div>
          <div class="stat-val">\${pendingCount}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:rgba(34,197,94,0.1); color:var(--success-400);">✅</div>
          <div class="stat-val">\${shortlistedCount}</div>
          <div class="stat-label">Shortlisted</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:rgba(239,68,68,0.1); color:var(--danger-400);">❌</div>
          <div class="stat-val">\${rejectedCount}</div>
          <div class="stat-label">Rejected</div>
        </div>
      </div>

      <div class="card" style="padding:0; overflow:hidden; border: 1px solid var(--border-primary);">
        <div style="padding: 20px; border-bottom: 1px solid var(--border-primary); display:flex; justify-content:space-between; align-items:center;">
          <h3 style="margin:0; font-size: 16px; font-weight:700;">Round \${roundNum} Candidates</h3>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%; border-collapse:collapse; text-align:left;">
            <thead style="background:var(--bg-secondary);">
              <tr>
                <th style="padding:16px; color:var(--text-secondary); font-weight:600;">Candidate</th>
                <th style="padding:16px; color:var(--text-secondary); font-weight:600;">Score / Confidence</th>
                <th style="padding:16px; color:var(--text-secondary); font-weight:600;">Violations</th>
                <th style="padding:16px; color:var(--text-secondary); font-weight:600;">Status</th>
                <th style="padding:16px; color:var(--text-secondary); font-weight:600; text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody>
    \`;

    const activeParticipants = roundCandidates.filter(c => c.drivesProgress[activeTitle].roundResults && c.drivesProgress[activeTitle].roundResults[roundNum]);

    if (activeParticipants.length === 0) {
      html += \`<tr><td colspan="5" style="padding: 24px; text-align:center; color:var(--text-muted);">No candidate results available for this round yet.</td></tr>\`;
    } else {
      activeParticipants.sort((a,b) => {
        const ra = a.drivesProgress[activeTitle].roundResults[roundNum];
        const rb = b.drivesProgress[activeTitle].roundResults[roundNum];
        const sa = ra.score || ra.percentage || ra.confidence || 0;
        const sb = rb.score || rb.percentage || rb.confidence || 0;
        return sb - sa;
      });

      activeParticipants.forEach(c => {
        const progress = c.drivesProgress[activeTitle];
        const res = progress.roundResults[roundNum];
        const isShortlisted = progress.shortlistLevel > roundNum;
        const isRejected = progress.shortlistLevel === roundNum && (progress.status === 'rejected' || progress.disqualified);
        const score = res.score || res.percentage || res.confidence || 0;
        
        const viols = (res.violations || []).length;
        const violBadge = viols > 0 ? \`<span class="badge badge-danger">\${viols} Strikes</span>\` : \`<span class="badge badge-success">Clean</span>\`;

        let statusBadge = \`<span class="badge badge-warning">Awaiting Review</span>\`;
        let actions = \`
          <button class="btn btn-sm" style="background:rgba(34,197,94,0.1); color:var(--success-400); margin-right:8px;" onclick="App.shortlistCandidateRound('\${c.email}', \${roundNum})">Shortlist</button>
          <button class="btn btn-sm" style="background:rgba(239,68,68,0.1); color:var(--danger-400);" onclick="App.rejectCandidateRound('\${c.email}', \${roundNum})">Reject</button>
        \`;

        if (isShortlisted) {
          statusBadge = \`<span class="badge badge-success">Shortlisted</span>\`;
          actions = \`<span style="color:var(--text-muted); font-size:12px;">Moved to Round \${roundNum + 1}</span>\`;
        } else if (isRejected) {
          statusBadge = \`<span class="badge badge-danger">Rejected</span>\`;
          actions = \`<span style="color:var(--text-muted); font-size:12px;">Eliminated</span>\`;
        }

        html += \`
          <tr style="border-bottom: 1px solid var(--border-primary);">
            <td style="padding: 16px;">
              <div style="font-weight:600; color:var(--text-primary);">\${c.name}</div>
              <div style="font-size:12px; color:var(--text-tertiary);">\${c.email}</div>
            </td>
            <td style="padding: 16px; font-weight:700; color:var(--primary-400);">\${score}%</td>
            <td style="padding: 16px;">\${violBadge}</td>
            <td style="padding: 16px;">\${statusBadge}</td>
            <td style="padding: 16px; text-align:right;">\${actions}</td>
          </tr>
        \`;
      });
    }

    html += \`
            </tbody>
          </table>
        </div>
      </div>
    \`;

    details.innerHTML = html;
  }

  window.backToRoundCards = function() {
    _renderRoundCards();
  };

  window.shortlistCandidateRound = function(email, roundNum) {
    if (!confirm('Shortlist this candidate for the next round?')) return;
    const activeTitle = Storage.getActiveDriveTitle();
    const progress = Storage.getCandidateDriveProgress(email, activeTitle);
    progress.shortlistLevel = roundNum + 1;
    progress.status = 'active';
    Storage.saveCandidateDriveProgress(email, activeTitle, progress);
    _renderRoundAnalytics(roundNum);
    UI.toast("Candidate shortlisted.", "success");
  };

  window.rejectCandidateRound = function(email, roundNum) {
    if (!confirm('Reject this candidate? They will not proceed further.')) return;
    const activeTitle = Storage.getActiveDriveTitle();
    const progress = Storage.getCandidateDriveProgress(email, activeTitle);
    progress.shortlistLevel = roundNum;
    progress.status = 'rejected';
    Storage.saveCandidateDriveProgress(email, activeTitle, progress);
    _renderRoundAnalytics(roundNum);
    UI.toast("Candidate rejected.", "danger");
  };
`;

appJs = appJs.replace(setupRegex, newSetupCode.trim());

const exportRegex = /return \{([\s\S]*?)\};/;
const exportMatch = appJs.match(exportRegex);
if (exportMatch) {
  const newExports = exportMatch[1] + `
    addDriveRound: window.addDriveRound,
    deleteDriveRound: window.deleteDriveRound,
    openRoundDetails: window.openRoundDetails,
    backToRoundCards: window.backToRoundCards,
    shortlistCandidateRound: window.shortlistCandidateRound,
    rejectCandidateRound: window.rejectCandidateRound,
`;
  const exportReplacement = `return {${newExports}};`;
  appJs = appJs.replace(exportRegex, exportReplacement);
}

fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('app.js refactored');
