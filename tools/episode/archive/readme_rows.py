import sys,os
p=os.environ['R']+'/README.md'; s=open(p).read()
rows={'08':('08-budou-de-dian','不抖的电',"Don't Shake the Grid",'power'),'09':('09-buyong-jingtou','不用镜头的相机','A Camera, No Lens','euv'),'10':('10-buzhi-yike-xin','不止一颗芯','Not Just One Chip','journey')}
n=sys.argv[1]; g,z,e,r=rows[n]
L=s.split('\n'); i=max(k for k,l in enumerate(L) if l.startswith('| `films/') and 'runs/' in l and 'AI-' in l); L.insert(i+1,f'| `films/{g}/` | {z}（AI-{n}，竖屏 1080×1920） | `runs/{r}/` | 蓝图 / 工程制图 |')
j=max(k for k,l in enumerate(L) if l.startswith('| `films/') and '-en/`' in l and 'AI-' in l); L.insert(j+1,f'| `films/{g}-en/` | {e}（AI-{n}） | {z} |')
open(p,'w').write('\n'.join(L))
