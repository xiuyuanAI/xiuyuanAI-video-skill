"""工具包 · 读法转换：字幕原文 → 配音文本。
规则见 ../读音表.json 的「规则」。替换表两层：工具包的通用读音表（../读音表.json）+ 系列读音表（制作工具/系列读音表.json，可没有）；scope=series 的条目自动套用，batch.json 的 tts.extra 先于系列表套用，tts.skip 可关掉系列表里的某几条。
单独测试：python3 tts_text.py "D301 次在 2011 年 7 月 23 日 20 点 30 分 5 秒……"
"""
import re,json,os
D='零一二三四五六七八九'
HERE=os.path.dirname(os.path.abspath(__file__))
def _four(x):
    r='';z=False
    for i,u in zip(range(3,-1,-1),['千','百','十','']):
        d=x//10**i%10
        if d:
            if z:r+='零'
            r+=D[d]+u;z=False
        elif r: z=True
    return r
def num(n):
    """整数转中文读法；开头的 2 在百、千、万前读「两」。"""
    n=int(n)
    if n==0:return '零'
    if n>=100000000:
        a,b=divmod(n,100000000);r=num(a)+'亿'
        return r+((('零' if b<10000000 else '')+num(b)) if b else '')
    if n>=10000:
        a,b=divmod(n,10000);r=_four(a)+'万'
        if r.startswith('一十'):r=r[1:]
        r+=(('零' if b<1000 else '')+_four(b)) if b else ''
    else:
        r=_four(n)
        if r.startswith('一十'):r=r[1:]
    if r.startswith('二') and len(r)>1 and r[1] in '百千万':r='两'+r[1:]
    return r
def dec(s):
    a,b=s.split('.');return num(a)+'点'+''.join(D[int(c)] for c in b)
dig=lambda s:''.join(D[int(c)] for c in s)
def train(letters,digits):
    return letters+' '+(num(digits) if len(digits)<=2 else dig(digits))
def load_table(path=None):
    ps=[path] if path else [os.path.join(HERE,'..','读音表.json'),os.path.join(HERE,'..','..','系列读音表.json')]
    out=[]
    for p in ps:
        if not os.path.exists(p):continue
        t=json.load(open(p,encoding='utf-8'))
        out+=[(e['from'],e['to']) for e in t['entries'] if e['scope']=='series']
    return out
_TABLE=None
def tts(t,extra=(),skip=(),trainNo=None):
    """t：字幕原文。extra：本批 [(原文,读法)]。skip：要关掉的系列表原文。trainNo：{'D':'digits'|'num'} 覆盖车次默认规则。"""
    global _TABLE
    if _TABLE is None:_TABLE=load_table()
    reps=list(extra)+[p for p in _TABLE if p[0] not in skip]
    reps.sort(key=lambda p:-len(p[0]))          # 长词先换
    for a,b in reps: t=t.replace(a,b)
    t=re.sub(r'(?<=\d),(?=\d{3})','',t)          # 千分位
    t=re.sub(r'(\d{4}) ?(到|至|—|－|-|、) ?(\d{4}) ?年',lambda m:dig(m.group(1))+('到' if m.group(2) in '到—－-' else m.group(2))+dig(m.group(3))+'年',t)   # v2.0：年份区间两头都逐位读
    t=re.sub(r'(\d{4}) ?年',lambda m:dig(m.group(1))+'年',t)
    t=re.sub(r'(\d+) ?点 ?0(\d) ?分',lambda m:num(m.group(1))+'点零'+D[int(m.group(2))]+'分',t)   # v2.0：8 点 08 分 读「八点零八分」
    t=re.sub(r'(\d+) ?点 ?(\d+) ?分 ?(\d+) ?秒',lambda m:num(m.group(1))+'点'+num(m.group(2))+'分'+('零' if int(m.group(3))<10 else '')+num(m.group(3))+'秒',t)
    t=re.sub(r'\b(CRH|CR)(\d+)',lambda m:' '.join(m.group(1))+' '+dig(m.group(2)),t)
    def _tr(m):
        L,d=m.group(1),m.group(2);mode=(trainNo or {}).get(L)
        if mode=='digits':return L+' '+dig(d)
        if mode=='num':return L+' '+num(d)
        return train(L,d)
    t=re.sub(r'(?<![A-Za-z])([GDCZTKYL])(\d+)',_tr,t)
    t=re.sub(r'(\d+\.\d+) ?%',lambda m:'百分之'+dec(m.group(1)),t)
    t=re.sub(r'(\d+) ?%',lambda m:'百分之'+num(m.group(1)),t)
    t=re.sub(r'(\d+\.\d+)',lambda m:dec(m.group(1)),t)
    t=re.sub(r'(?<![\d.])(?<!第)(?<!第 )2 ?(?=(?:个|种|条|位|座|台|列|辆|天|倍|件|项|年|代|成|公里|千米|米|小时|分钟|分贝|吨|元|块|万|亿|千|百|点|节|周|名|家|次|层))','两',t)   # v2.0：量词表加长；「第 2」不变
    t=re.sub(r'(\d+)',lambda m:num(m.group(1)),t)
    t=re.sub(r' (?=[一-龥，。；：、「」？！（）])','',t)
    t=re.sub(r'(?<=[一-龥，。；：、「」？！（）]) ','',t)
    return t
if __name__=='__main__':
    import sys
    for s in sys.argv[1:]: print(tts(s))
