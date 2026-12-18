path = 'Intelligent_Business_Process_Hub/Energy/Storyboard/index.html'
html = open(path, encoding='utf-8').read()

a = 'Seventeen scenes: one storm day with Copilot, agents and Dynamics 365, and the Crawl, Walk, Run, Frontier path.'
b = 'Seventeen scenes: one storm day with Copilot, agents and Dynamics&nbsp;365, and the Crawl, Walk, Run, Frontier path.'
print('a count:', html.count(a))

c = '<p class="lead">Copilot, agents and Dynamics 365 restore customers faster, save assets and code every pole right.</p>'
d = '<p class="lead">Copilot, agents and Dynamics&nbsp;365 restore customers faster, save assets and code every pole right.</p>'
print('c count:', html.count(c))

html = html.replace(a, b).replace(c, d)
open(path, 'w', encoding='utf-8').write(html)
print('done')
