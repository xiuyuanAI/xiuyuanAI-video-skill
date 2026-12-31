"""新系列开工：在系列文件夹里建好目录，拷一份工具包当本系列的共用库，放好字体、水印、系列配置、系列读音表、数字口径表。
用法（在工作文件夹下跑）：python3 <skill 文件夹>/scripts/tools/new_series.py 新系列文件夹名
已存在的文件不覆盖。拷过去的共用库是本系列的快照：以后 skill 升级不会影响做到一半的系列，要升级就手动再拷。
"""
import os,sys,shutil
if len(sys.argv)<2:sys.exit(__doc__)
LIB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # skill/scripts
SKILL=os.path.dirname(LIB);AS=os.path.join(SKILL,'assets')
root=sys.argv[1];tools=os.path.join(root,'制作工具')
for d in ['第1集','成片','发布文案','素材','样片']:os.makedirs(os.path.join(root,d),exist_ok=True)
os.makedirs(tools,exist_ok=True)
def cp(src,dst,tree=False,note=''):
    if os.path.exists(dst):print('已存在，跳过',dst);return
    (shutil.copytree(src,dst,ignore=shutil.ignore_patterns('__pycache__')) if tree else shutil.copy(src,dst));print('写入',dst,note)
cp(LIB,os.path.join(tools,'共用库'),tree=True,note='（工具包快照）')
cp(os.path.join(AS,'fonts'),os.path.join(tools,'fonts'),tree=True,note='（思源黑体 500、思源宋体 400）')
cp(os.path.join(AS,'模板','水印_示例_修远.png'),os.path.join(tools,'wm.png'),note='（这是示例水印「修远」，换成你自己的 1920×1080 透明 PNG；不要水印就在 batch.json 写 "watermark": "none"）')
for f in ['系列配置.json','系列读音表.json']:cp(os.path.join(AS,'模板',f),os.path.join(tools,f),note='（照里面的说明填）')
cp(os.path.join(AS,'模板','数字口径表.md'),os.path.join(root,'数字口径表.md'))
os.makedirs(os.path.join(root,'素材','照片'),exist_ok=True)
cp(os.path.join(AS,'模板','照片来源与授权.md'),os.path.join(root,'素材','照片','来源与授权.md'),note='（用真实照片时逐张登记）')
cp(os.path.join(SKILL,'references','开工问卷.md'),os.path.join(root,'项目说明.md'),note='（开工问卷，填完就是项目说明）')
print('\n下一步：填 项目说明.md（开工问卷）；样片定了画风后在 制作工具/系列配置.json 填 theme 和署名。')
