# "npx cap add android" sonrasinda projeyi Nokta Nokta'ya uyarlar
import glob,os,re,shutil,sys
A='android/app/'; code,name=sys.argv[1],sys.argv[2]
for d in glob.glob(A+'src/main/res/drawable*'):
    for f in ('splash.png',):
        if os.path.exists(d+'/'+f): os.remove(d+'/'+f)
for f in glob.glob(A+'src/main/res/drawable-v24/ic_launcher_foreground.xml'): os.remove(f)
shutil.copytree('res',A+'src/main/res',dirs_exist_ok=True)
m=A+'src/main/AndroidManifest.xml'; s=open(m).read()
s=s.replace('</manifest>','''    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="29" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />
</manifest>'''); open(m,'w').write(s)
g=A+'build.gradle'; s=open(g).read(); s=re.sub(r'versionCode \d+','versionCode '+code,s); s=re.sub(r'versionName "[^"]*"','versionName "'+name+'"',s); open(g,'w').write(s)
print(open(g).read()[600:1500])
