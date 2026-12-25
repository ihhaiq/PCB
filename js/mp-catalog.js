window.MPCatalog={
  init(){document.getElementById('catalogSearch').addEventListener('input',()=>this.render());this.render()},
  render(){
    const q=document.getElementById('catalogSearch').value.trim().toLowerCase(),seen=new Set();
    const items=Object.values(parts).map(g=>g.userData).filter(u=>!seen.has(u.name)&&seen.add(u.name)&&(!q||(u.name+u.info).toLowerCase().includes(q)));
    document.getElementById('catalogList').innerHTML=`<p class="catalogStatus">${items.length} جزء</p>`+items.map(u=>`<article class="catalogItem"><strong>${u.name}</strong><p>${u.info}</p></article>`).join('');
  }
};
