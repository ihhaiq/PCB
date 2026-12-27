addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.MBInstall=e});
window.MBImages={};
MBPhotos.back=MBBackPhoto;
Promise.all(Object.entries(MBPhotos).map(([k,src])=>new Promise(done=>{const i=new Image();i.onload=i.onerror=done;i.src=src;MBImages[k]=i}))).then(()=>{
for(const n of ['models','curriculum','app','features','sheet']){const s=document.createElement('script');s.src='js/'+n+'.js';s.async=false;document.body.append(s)}});
