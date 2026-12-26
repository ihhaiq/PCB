window.MBTheme = {
  button:null,
  isGreen:false,
  apply(green){
    this.isGreen=green;
    document.documentElement.dataset.visual=green?'green':'original';
    if(this.button){
      this.button.textContent=green?'لوحة ذهبية':'لوحة خضراء';
      
    }
    if(window.MBLab&&window.MBLab.applyPcbTheme)window.MBLab.applyPcbTheme(green);
    try{localStorage.setItem('motherboard-theme',green?'green':'original')}catch(e){}
  },
  init(){
    this.button=document.getElementById('themeGreen');
    let saved;try{saved=localStorage.getItem('motherboard-theme')}catch(e){}
    this.apply(saved==='green');
    this.button.addEventListener('click',()=>this.apply(!this.isGreen));
  }
};
