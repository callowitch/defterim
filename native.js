import {Capacitor,registerPlugin,SystemBars,SystemBarsStyle} from '@capacitor/core';
import {LocalNotifications as LN} from '@capacitor/local-notifications';
import {Filesystem as FS,Directory} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {App} from '@capacitor/app';
if(Capacitor.isNativePlatform()){
  const K=registerPlugin('Kilit');const CH='hatirlatma';let H=null,early=null;
  const ready=LN.createChannel({id:CH,name:'Hatırlatmalar',description:'Rutin, su, günlük ve uyku hatırlatmaları',importance:4,visibility:1,vibration:true}).catch(()=>{});
  LN.addListener('localNotificationActionPerformed',e=>{const g=e&&e.notification&&e.notification.extra&&e.notification.extra.go;if(!g)return;H?H.open(g):early=g;});
  App.addListener('backButton',()=>H?H.back():App.minimizeApp());
  App.addListener('resume',()=>H&&H.resume());
  const base=x=>({id:x.id,title:x.title,body:x.body,channelId:CH,smallIcon:'ic_stat_nokta',iconColor:'#D67F8D',autoCancel:true,extra:{go:x.go}});
  const one=blob=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.onerror=()=>j(f.error);f.readAsDataURL(blob);});
  window.NN={
    async perm(){return (await LN.checkPermissions()).display;},
    async ask(){return (await LN.requestPermissions()).display;},
    async exact(){try{return (await LN.checkExactNotificationSetting()).exact_alarm==='granted';}catch(e){return false;}},
    async askExact(){try{return (await LN.changeExactNotificationSetting()).exact_alarm==='granted';}catch(e){return false;}},
    async pending(){return (await LN.getPending()).notifications.map(n=>n.id);},
    async delivered(){try{return (await LN.getDeliveredNotifications()).notifications.map(n=>n.id);}catch(e){return [];}},
    clear:ids=>LN.removeDeliveredNotifications({notifications:ids.map(id=>({id,title:'',body:''}))}),
    cancel:ids=>LN.cancel({notifications:ids.map(id=>({id}))}),
    async schedule(l,exact){await ready;for(let i=0;i<l.length;i+=40)await LN.schedule({notifications:l.slice(i,i+40).map(x=>({...base(x),isExactNotification:!!exact,schedule:{at:x.at,allowWhileIdle:true}}))});},
    async test(title,body){await ready;await LN.schedule({notifications:[{...base({id:7,title,body,go:'today'}),isExactNotification:await this.exact(),schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]});},
    bars(dark){SystemBars.setStyle({style:dark?SystemBarsStyle.Dark:SystemBarsStyle.Light}).catch(()=>{});},
    async cap(){try{return await K.durum();}catch(e){return {bio:false,device:false};}},
    async auth(title,sub,device){try{return !!(await K.dogrula({title,sub,device})).ok;}catch(e){return false;}},
    recents(hide){K.gizle({hide}).catch(()=>{});},
    leave(){App.minimizeApp();},
    on(h){H=h;if(early){const g=early;early=null;h.open(g);}},
    /* dosyayı önce Belgeler/Nokta Nokta klasörüne yazar, sonra paylaşma penceresini açar */
    async saveFile(name,blob,status,toast){try{
      status('Dosya hazırlanıyor…');const step=3*512*1024;let first=true;
      for(let i=0;i<blob.size||first;i+=step){const data=await one(blob.slice(i,i+step));if(first){await FS.writeFile({path:name,data,directory:Directory.Cache});first=false;}else await FS.appendFile({path:name,data,directory:Directory.Cache});}
      let kept=false;try{try{await FS.mkdir({path:'Nokta Nokta',directory:Directory.Documents,recursive:true});}catch(e){}await FS.copy({from:name,to:'Nokta Nokta/'+name,directory:Directory.Cache,toDirectory:Directory.Documents});kept=true;}catch(e){}
      const {uri}=await FS.getUri({path:name,directory:Directory.Cache});let shared=false;
      try{await Share.share({title:name,files:[uri],dialogTitle:'Nereye göndereyim?'});shared=true;}catch(e){}
      if(kept){status('Kaydedildi: Belgeler/Nokta Nokta/'+name);toast('Belgeler klasörüne kaydedildi');}else status(shared?'Hazır: '+name:'Dosya kaydedilmedi. Paylaşma penceresinden bir yer seç.');
      return kept||shared;}catch(e){status('Dosya kaydedilemedi. Tekrar dene.');return false;}}
  };
}
