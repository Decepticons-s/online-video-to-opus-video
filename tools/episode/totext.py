import sys,re,html
s=open(sys.argv[1],encoding='utf8',errors='replace').read()
s=re.sub(r'(?is)<(script|style|svg|nav|footer)\b.*?</\1>','',s); s=re.sub(r'(?i)</(p|h\d|li|tr|div)>','\n',s); s=html.unescape(re.sub(r'<[^>]+>','',s))
print('\n'.join(l.strip() for l in s.split('\n') if len(l.strip())>50))
