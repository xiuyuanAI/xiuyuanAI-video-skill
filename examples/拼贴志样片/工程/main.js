// ================= 第 1 集 · 第 1 批（拼贴志主题验证：重建人物传样片）=================
// 两页：封面（1-1）→ 翻页 → 发射（1-2 至 1-4）。组件和动效见 共用库/scene/扩展/collage.js
function shots(t,S){let h='';
 const TR=B('1-1')+.25;                           // 翻页时刻：第一句说完
 // ---------- 封面 ----------
 if(t<TR+.8){let c='';
  c+=clBar(1180,0,150,1080,clEo(clP(0,.7)));
  c+=clDots(1420,200,420,560,mx(mSlide(.25,{dx:500,r0:0}),mDrift(3,{amp:4})));
  c+=clImg('news1',560,380,400,mx(mDrop(.7,{dx:-40,dy:40,r0:6,s0:1}),mDrift(2,{amp:3})));
  c+=clImg('launch_sq',110,140,560,mx(mDrop(.45,{dy:-80,r0:-9}),mPush(.45,TR,{s1:1.04}),mDrift(1,{amp:4})));
  c+=clLines([[80,1040,1180,140,1.4,.55],[900,1080,1880,300,1,.45],[1050,160,1050,1000,1,.4]],clP(.5,1.2));
  c+=clSticker('musk2014',900,220,1000,mx(mRise(1.0,{dy:420}),mPush(1.9,TR,{s1:1.04}),mDrift(4,{amp:3})));
  c+=clStamp(630,600,88,'OMELEK ISLAND','2008.9.28','FLIGHT 4',mSlam(2.6));
  c+=clTitle(100,700,{kicker:'第三章',title:'造火箭',years:'2002 — 2008'},1.6);
  c+=clVText(1868,220,'ELON MUSK · A LIFE IN PARTS',clEo(clP(2.2,.6)));
  c+=`<text x="1640" y="654" ${F(15,C.surface,`letter-spacing="4" opacity="${clEo(clP(3.6,.6))}"`)}>THREE FAILURES</text><text x="1640" y="681" ${F(15,C.surface,`letter-spacing="4" opacity="${clEo(clP(3.8,.6))}"`)}>ONE MORE TRY</text>`;
  c+=clCredit('照片：Tesla Owners Club Belgium（CC BY 2.0）、SpaceX（CC0），经裁切加工');
  h+=clGroup(c,{x:pageOutX(TR)});}
 // ---------- 发射页 ----------
 if(t>=TR){let p=`<rect width="1920" height="1080" fill="${C.bg}"/><image href="../拼贴素材/paper.jpg" width="1920" height="1080"/>`;
  p+=clBar(0,690,1920,120,clP(TR+.4,.8),{dir:'right'});
  p+=clImg('launch_wide',70,150,1130,mx(mPush(TR,A('1-4')+3,{s0:1.0,s1:1.06}),mDrift(1,{amp:3})));
  p+=clTag(96,165,'2008.9.28 · 夸贾林环礁 · 奥梅莱克岛',mDrop(A('1-2')+.8,{dy:-30,r0:-6,s0:1}),{size:22,rot:-1.5});
  p+=clImg('news2',1260,130,420,mx(mDrop(A('1-3')-.6,{dx:40,dy:-20,r0:10,r:0,s0:1}),mDrift(2,{amp:3})));
  const cx=1250,cy=220,cw=560;
  p+=clCard(cx,cy,cw,'Falcon 1 · 发射记录',[['第 1 次','2006.3.24','失败'],['第 2 次','2007.3.21','失败'],['第 3 次','2008.8.2','失败'],['第 4 次','2008.9.28','进入轨道']],
   mx(mSlide(A('1-3')-.35,{dx:300,r0:4}),mDrift(3,{amp:2})),{hi:3,src:'资料：SpaceX 发射记录',reveal:A('1-3')-.1});
  const [rx,ry]=clCardRow(cx,cy,cw,3);p+=clRing(rx,ry,250,40,clP(W('1-3','轨道')-.1,.6));
  p+=clStamp(1180,650,80,'SPACEX','入轨','2008.9.28',mSlam(A('1-4')+.15),{rot:-12});
  p+=clSticker('musk2008',1420,660,460,mx(mRise(A('1-4')+1.0,{dy:420}),mDrift(4,{amp:3})));
  p+=clTag(1200,880,'2008 年 11 月 · 入轨后一个多月',mDrop(A('1-4')+1.9,{dy:-20,r0:-8,r:0,s0:1}),{size:18,rot:-3});
  p+=clCredit('照片：SpaceX（CC0）；JD Lasica（CC BY 2.0），经裁切加工');
  h+=clGroup(p,{x:pageX(TR)});}
 return h;}
