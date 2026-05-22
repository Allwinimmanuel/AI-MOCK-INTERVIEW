const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const statsMatch = content.match(/(<div class="stats-grid">[\s\S]*?\s{6}<\/div>\n\n)/);
if (!statsMatch) {
    console.error('Stats grid not found');
    process.exit(1);
}
const statsHtml = statsMatch[1];

const analyticsMatch = content.match(/(<!-- Ranking & Analytics Section -->[\s\S]*?<div class="card" style="padding: 0; overflow: hidden; margin-bottom: 32px;">[\s\S]*?<\/tbody>\n          <\/table>\n        <\/div>\n      <\/div>\n)/);
if (!analyticsMatch) {
    console.error('Analytics not found');
    process.exit(1);
}
const analyticsHtml = analyticsMatch[1];

content = content.replace(statsHtml, '');
content = content.replace(analyticsHtml, '');

const insertionPoint = '<div id="hiring-drive-setup-container"></div>';
const newInsertion = `
    <div id="drive-analytics-dashboard" style="display:none; margin-bottom: 32px;">
        ${statsHtml}
        ${analyticsHtml}
    </div>
    <hr style="border-color: var(--border-primary); margin-bottom: 32px;" />
    ${insertionPoint}
`;

content = content.replace(insertionPoint, newInsertion);

fs.writeFileSync('index.html', content, 'utf8');
console.log('Successfully moved HTML sections!');
