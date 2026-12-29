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
for d,c in(('values','#FFFAF6'),('values-night','#141015')):
    os.makedirs(A+'src/main/res/'+d,exist_ok=True); open(A+'src/main/res/'+d+'/zemin.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="zemin">'+c+'</color></resources>\n')
t=A+'src/main/res/values/styles.xml'; x=open(t).read(); x=x.replace('<item name="android:background">@null</item>','<item name="android:background">@null</item>\n        <item name="android:windowBackground">@color/zemin</item>'); open(t,'w').write(x); print(x)
g=A+'build.gradle'; s=open(g).read(); s=re.sub(r'versionCode \d+','versionCode '+code,s); s=re.sub(r'versionName "[^"]*"','versionName "'+name+'"',s); open(g,'w').write(s)
s=open(g).read().replace('dependencies {','dependencies {\n    implementation "androidx.biometric:biometric:1.1.0"',1); open(g,'w').write(s)
shutil.copytree('java',A+'src/main/java/com/callowitch/noktanokta',dirs_exist_ok=True)
print(open(g).read()[600:1500])
