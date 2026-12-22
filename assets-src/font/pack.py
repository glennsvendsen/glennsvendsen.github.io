"""Packs Svendsans for download: fonts/svendsans.zip (TTF for computers, WOFF2 for web, licence, read-me). Run after build.py."""
import zipfile,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
F='../../fonts/'
files=[('svendsans.ttf','Svendsans/Svendsans-Regular.ttf'),('svendsans-italic.ttf','Svendsans/Svendsans-Italic.ttf'),
 (F+'svendsans.woff2','Svendsans/web/svendsans.woff2'),(F+'svendsans-italic.woff2','Svendsans/web/svendsans-italic.woff2'),
 ('OFL.txt','Svendsans/OFL.txt'),('README.txt','Svendsans/README.txt')]
with zipfile.ZipFile(F+'svendsans.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for a,b in files: z.write(a,b)
print(os.path.getsize(F+'svendsans.zip')//1024,'KB')
