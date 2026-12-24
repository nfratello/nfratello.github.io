import re
path = 'next/Activate/index.html'
html = open(path, encoding='utf-8').read()
# find the COSMO CONSULT tile's logo span and replace file name + alt + title
idx = html.find('cosmo-consult.png')
print('found at', idx)
print(html[idx-250:idx+250])
