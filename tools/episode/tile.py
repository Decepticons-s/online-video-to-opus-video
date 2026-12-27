import glob,subprocess,sys,os
os.chdir(sys.argv[1]); f=sorted(glob.glob('t_*.jpg'),key=lambda x:float(x[2:-4])); print(f)
open('l.txt','w').write(''.join(f"file '{x}'\n" for x in f)); c=int(sys.argv[2]); r=-(-len(f)//c)
subprocess.run(f'ffmpeg -v error -y -f concat -i l.txt -vf scale=360:-1,tile={c}x{r} -frames:v 1 sheet.png',shell=True)
