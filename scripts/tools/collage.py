"""工具包 · 拼贴志素材加工：把授权照片做成拼贴用的图层，存进 制作工具/拼贴素材/，并更新 素材表.js（画面代码按名字取图、自动知道宽高）。
在 制作工具/ 下跑：
  python3 共用库/tools/collage.py paper                                   纸底 paper.jpg（主题自动铺满）
  python3 共用库/tools/collage.py sticker <照片> <名字> [--h 1000] [--crop x,y,w,h] [--border 14]
        人物抠成白边贴纸。自动抠图用 rembg（首次会下载约 170 MB 模型）；也可以直接给一张已经抠好的透明 PNG
        （Mac：在「照片」或「预览」里右键「拷贝主体」，粘贴存成 PNG），就跳过抠图。
  python3 共用库/tools/collage.py torn <照片> <名字> [--w 1100] [--crop x,y,w,h] [--rot 1.5] [--raw]
        照片做成撕边印刷片：降饱和、偏暖、加颗粒、白纸毛边。--raw 保留原色。
  python3 共用库/tools/collage.py scrap <名字> [--w 520 --h 640 --cols 4 --rot 4 --nohead]
        旧报纸碎片（灰条示意，不含可读文字）
  python3 共用库/tools/collage.py list                                     列出已有素材
照片放在 <系列>/素材/照片/，授权登记在同目录的 来源与授权.md（模板见 skill 的 assets/模板/）。
--crop 的坐标按原图像素；人物半身像建议把底边裁在胸口以下，画面里让它从底边伸出来。
"""
import os,sys,json,random,argparse
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance,ImageDraw
OUT='拼贴素材'
PAPER=(236,228,211)
rng=np.random.default_rng(7)

def grain(im,amt=10):
    a=np.asarray(im).astype(np.int16);n=rng.normal(0,amt,a.shape[:2])[...,None]
    a[...,:3]=np.clip(a[...,:3]+n,0,255);return Image.fromarray(a.astype(np.uint8),im.mode)

def print_look(im,sat=.58,contrast=1.12):
    rgb=im.convert('RGB');rgb=ImageEnhance.Color(rgb).enhance(sat);rgb=ImageEnhance.Contrast(rgb).enhance(contrast)
    a=np.asarray(rgb).astype(np.float32)*np.array([1.04,1.0,.9])+np.array([6,4,0])
    rgb=grain(Image.fromarray(np.clip(a,0,255).astype(np.uint8)),9)
    if im.mode=='RGBA':rgb.putalpha(im.getchannel('A'))
    return rgb

def torn_mask(w,h,amp=10,margin=14,seed=1):
    r=np.random.default_rng(seed);m=Image.new('L',(w,h),0);d=ImageDraw.Draw(m)
    def edge(n):
        x=np.cumsum(r.normal(0,1,n));x=x-np.linspace(x[0],x[-1],n);x=x/(np.abs(x).max()+1e-6)*amp
        return x+r.normal(0,amp*.18,n)
    pts=[];t=edge(w);pts+=[(i,margin+t[i]) for i in range(0,w,3)]
    rr=edge(h);pts+=[(w-margin+rr[i],i) for i in range(0,h,3)]
    b=edge(w);pts+=[(w-i,h-margin+b[w-1-i]) for i in range(0,w,3)]
    l=edge(h);pts+=[(margin+l[h-1-i],h-i) for i in range(0,h,3)]
    d.polygon(pts,fill=255);return m

def crop_arg(s):return tuple(int(v) for v in s.split(',')) if s else None
def do_crop(im,c):
    if not c:return im
    x,y,w,h=c;return im.crop((x,y,x+w,y+h))

def paper(w=1920,h=1080,col=(232,224,207),seed=2):
    r=np.random.default_rng(seed);a=np.ones((h,w,3))*np.array(col)
    low=Image.fromarray((r.random((h//40,w//40))*255).astype(np.uint8)).resize((w,h),Image.BICUBIC)
    a+=((np.asarray(low)/255.0-.5)*14)[...,None];a+=r.normal(0,5,(h,w))[...,None]
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8))

def cutout(src):
    im=Image.open(src)
    if im.mode=='RGBA' and np.asarray(im.getchannel('A')).min()<10:return im      # 已经抠好的透明 PNG
    try:
        from rembg import remove,new_session
    except ImportError:
        sys.exit('自动抠图需要 rembg：pip install rembg onnxruntime（或先在 Mac 上「拷贝主体」存成透明 PNG 再给我）')
    im=im.convert('RGB');im.thumbnail((2000,2000))
    return remove(im,session=new_session('u2net_human_seg'))

def sticker(src,out_h,crop=None,border=14,look=True):
    im=do_crop(cutout(src).convert('RGBA'),crop)
    bb=im.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox();im=im.crop(bb)
    im=im.resize((int(out_h*im.width/im.height),out_h),Image.LANCZOS)
    if look:im=print_look(im,sat=.62)
    a=im.getchannel('A').point(lambda v:255 if v>110 else 0)
    im.putalpha(Image.fromarray(np.minimum(np.asarray(im.getchannel('A')),np.asarray(a.filter(ImageFilter.GaussianBlur(1)).point(lambda v:255 if v>100 else 0)))))
    pad=border*2;W,H=im.width+2*pad,im.height+2*pad
    big=Image.new('L',(W,H),0);big.paste(a,(pad,pad))
    edge=big.filter(ImageFilter.MaxFilter(border*2+1)).filter(ImageFilter.GaussianBlur(2)).point(lambda v:255 if v>120 else 0)
    out=Image.new('RGBA',(W,H),(0,0,0,0));out.paste(Image.new('RGBA',(W,H),(248,245,238,255)),(0,0),edge)
    lay=Image.new('RGBA',(W,H),(0,0,0,0));lay.paste(im,(pad,pad));out.alpha_composite(lay)
    return out

def torn(src,out_w,crop=None,rot=0,amp=9,seed=1,look=True,paper_edge=10):
    im=do_crop(Image.open(src).convert('RGB'),crop)
    im=im.resize((out_w,int(out_w*im.height/im.width)),Image.LANCZOS)
    if look:im=print_look(im)
    w,h=im.size;P=paper_edge+18
    cv=Image.new('RGBA',(w+2*P,h+2*P),(0,0,0,0))
    outer=torn_mask(w+2*P,h+2*P,amp,margin=8,seed=seed);inner=torn_mask(w+2*P,h+2*P,amp*.8,margin=8+paper_edge,seed=seed+50)
    cv.paste(grain(Image.new('RGBA',cv.size,PAPER+(255,)),6),(0,0),outer)
    ph=Image.new('RGBA',cv.size,(0,0,0,0));ph.paste(im,(P,P))
    cv.paste(ph,(0,0),Image.fromarray(np.minimum(np.asarray(inner),np.asarray(ph.getchannel('A')))))
    return cv.rotate(rot,resample=Image.BICUBIC,expand=True) if rot else cv

def scrap(w,h,seed=3,cols=4,head=True,rot=0):
    r=random.Random(seed);im=Image.new('RGBA',(w,h),(226,218,198,255));d=ImageDraw.Draw(im);y0=30
    if head:d.rectangle([30,24,w-30,70],fill=(70,66,60,255));d.rectangle([30,80,w-30,83],fill=(90,86,80,255));y0=100
    cw=(w-60-(cols-1)*18)/cols
    for c in range(cols):
        x=30+c*(cw+18);y=y0
        while y<h-30:
            if r.random()<.06:d.rectangle([x,y,x+cw,y+r.randint(60,140)],fill=(150,144,132,255));y+=160;continue
            ln=cw*(r.uniform(.55,1) if r.random()<.15 else 1);d.rectangle([x,y,x+ln,y+5],fill=(110,104,95,255));y+=13
    im=grain(im,8);im.putalpha(torn_mask(w,h,12,margin=6,seed=seed))
    return im.rotate(rot,resample=Image.BICUBIC,expand=True) if rot else im

def manifest():
    M={}
    for f in sorted(os.listdir(OUT)):
        if f.lower().endswith(('.png','.jpg')) and not f.startswith('paper'):
            w,h=Image.open(os.path.join(OUT,f)).size;M[os.path.splitext(f)[0]]={'f':f,'w':w,'h':h}
    open(os.path.join(OUT,'素材表.js'),'w',encoding='utf-8').write('// collage.py 自动生成：拼贴素材的文件名和像素宽高\nconst CLIMG='+json.dumps(M,ensure_ascii=False,indent=0)+';\n')
    return M

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd',choices=['paper','sticker','torn','scrap','list'])
    ap.add_argument('args',nargs='*')
    ap.add_argument('--h',type=int,default=1000);ap.add_argument('--w',type=int,default=0);ap.add_argument('--crop')
    ap.add_argument('--rot',type=float,default=0);ap.add_argument('--border',type=int,default=14);ap.add_argument('--raw',action='store_true')
    ap.add_argument('--cols',type=int,default=4);ap.add_argument('--nohead',action='store_true');ap.add_argument('--seed',type=int,default=0)
    a=ap.parse_args();os.makedirs(OUT,exist_ok=True)
    seed=a.seed or random.randint(1,999)
    if a.cmd=='paper':
        sz=[1920,1080]
        if os.path.exists('系列配置.json'):sz=json.load(open('系列配置.json',encoding='utf-8')).get('size',sz)   # v2.4：纸底跟画幅走
        paper(*sz).save(os.path.join(OUT,'paper.jpg'),quality=92);print('写入',OUT+'/paper.jpg')
    elif a.cmd=='sticker':
        src,name=a.args;sticker(src,a.h,crop_arg(a.crop),a.border,not a.raw).save(os.path.join(OUT,name+'.png'));print('写入',OUT+'/'+name+'.png')
    elif a.cmd=='torn':
        src,name=a.args;torn(src,a.w or 1100,crop_arg(a.crop),a.rot,seed=seed,look=not a.raw).save(os.path.join(OUT,name+'.png'));print('写入',OUT+'/'+name+'.png')
    elif a.cmd=='scrap':
        name=a.args[0];scrap(a.w or 520,a.h if a.h!=1000 else 640,seed,a.cols,not a.nohead,a.rot).save(os.path.join(OUT,name+'.png'));print('写入',OUT+'/'+name+'.png')
    M=manifest()
    if a.cmd=='list' or a.cmd!='paper':print('素材表：',' '.join(f"{k}({v['w']}×{v['h']})" for k,v in M.items()))
