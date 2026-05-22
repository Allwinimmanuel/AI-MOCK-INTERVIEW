const fs = require('fs');

let content = fs.readFileSync('js/app.js', 'utf8');
const lines = content.split('\n');

const dashboardStart = lines.findIndex(l => l.includes('function _renderInterviewerDashboard() {'));
let dashboardEnd = -1;
let openBraces = 0;
for(let i=dashboardStart; i<lines.length; i++) {
    openBraces += (lines[i].match(/\{/g) || []).length;
    openBraces -= (lines[i].match(/\}/g) || []).length;
    if(openBraces === 0) { dashboardEnd = i; break; }
}

const originalFunction = lines.slice(dashboardStart, dashboardEnd + 1).join('\n');

// Create the new _renderDriveAnalytics function
let renderAnalyticsCode = originalFunction.replace('function _renderInterviewerDashboard()', 'function _renderDriveAnalytics()');

// Replace the interviews assignment and add filtering
renderAnalyticsCode = renderAnalyticsCode.replace(
    'const interviews = Storage.getInterviews() || [];',
    `const activeTitle = Storage.getActiveDriveTitle();
      if (!activeTitle) {
        const dash = document.getElementById("drive-analytics-dashboard");
        if (dash) dash.style.display = "none";
        return;
      }
      const dash = document.getElementById("drive-analytics-dashboard");
      if (dash) dash.style.display = "block";
      
      const allInterviews = Storage.getInterviews() || [];
      const interviews = allInterviews.filter(i => i.driveTitle === activeTitle);`
);

// Remove _renderInterviewerDrives() and _renderPipelineLeaderboard() calls from it
// Actually, _renderPipelineLeaderboard() SHOULD still be called here! Because it's part of the Drive Analytics!
renderAnalyticsCode = renderAnalyticsCode.replace('_renderInterviewerDrives();', '');
// But it was logging "Interviewer Dashboard Error", let's leave it or change it to Drive Analytics Error
renderAnalyticsCode = renderAnalyticsCode.replace('Interviewer Dashboard Error', 'Drive Analytics Error');

// Now create the minimal _renderInterviewerDashboard
const minimalDashboardCode = `
  function _renderInterviewerDashboard() {
    try {
      _renderInterviewerDrives();
    } catch (err) {
      console.error("Interviewer Dashboard Error:", err);
    }
  }
`;

// Combine them
const newCode = minimalDashboardCode + '\n' + renderAnalyticsCode;

// Replace in content
content = content.replace(originalFunction, newCode);

// Now we need to call _renderDriveAnalytics() inside _renderSetup()
// Find _renderSetup()
const setupStart = content.indexOf('function _renderSetup() {');
if (setupStart !== -1) {
    content = content.replace('function _renderSetup() {', 'function _renderSetup() {\n    _renderDriveAnalytics();');
}

fs.writeFileSync('js/app.js', content, 'utf8');
console.log('Successfully refactored app.js!');
