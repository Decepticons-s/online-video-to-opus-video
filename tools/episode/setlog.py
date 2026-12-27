import sys
p,l=sys.argv[1:3]; s=open(p).read(); assert '@@LOG@@' in s; open(p,'w').write(s.replace('@@LOG@@',open(l).read().strip()))
