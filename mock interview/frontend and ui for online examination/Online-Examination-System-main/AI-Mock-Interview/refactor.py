import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()
    
# 1. Stats Grid
stats_match = re.search(r'(<div class="stats-grid">.*?\s{6}</div>\n\n)', content, re.DOTALL)
if not stats_match:
    print('Stats grid not found')
    exit(1)
stats_html = stats_match.group(1)

# 2. Ranking & Analytics + Premium Shortlist + Detailed Session Logs
analytics_match = re.search(r'(<!-- Ranking & Analytics Section -->.*?<div class="card" style="padding: 0; overflow: hidden; margin-bottom: 32px;">.*?</tbody>\n          </table>\n        </div>\n      </div>\n)', content, re.DOTALL)
if not analytics_match:
    print('Analytics not found')
    exit(1)
analytics_html = analytics_match.group(1)

content = content.replace(stats_html, '')
content = content.replace(analytics_html, '')

insertion_point = '<div id="hiring-drive-setup-container"></div>'
new_insertion = f"""
    <div id="drive-analytics-dashboard" style="display:none; margin-bottom: 32px;">
        {stats_html}
        {analytics_html}
    </div>
    <hr style="border-color: var(--border-primary); margin-bottom: 32px;" />
    {insertion_point}
"""

content = content.replace(insertion_point, new_insertion)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)
    
print('Successfully moved HTML sections!')
