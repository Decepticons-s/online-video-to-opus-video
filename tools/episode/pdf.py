# pdf.py <file.pdf> <pages> <regex>...: print the text around each match (needs pypdf)
import sys
import pypdf,re
f,pages,*ks=sys.argv[1:]
r=pypdf.PdfReader(f); t=' '.join(p.extract_text() for p in r.pages[:int(pages)])
for k in ks:
    for m in list(re.finditer(k,t))[:3]: print('##',k,'|',t[max(0,m.start()-250):m.end()+200].replace('\n',' '))
