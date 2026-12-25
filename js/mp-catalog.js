window.MPCatalog={
  data:null,
  async init(){
    try{
      this.data=window.MPData;
      window.MBPartsData=this.data;
      this.render();
      document.getElementById('catalogSearch').addEventListener('input',()=>this.render());
    }catch(error){
      document.getElementById('catalogList').textContent='تعذر تحميل كتالوج أجزاء اللوحة.';
      console.error(error);
    }
  },
  render(){
    if(!this.data)return;
    const query=(document.getElementById('catalogSearch').value||'').trim().toLowerCase();
    const items=this.data.components.filter(item=>{
      const text=[item.name_ar,item.name_en,item.category,item.type,item.description_ar].join(' ').toLowerCase();
      return !query||text.includes(query);
    });
    document.getElementById('catalogList').innerHTML=`
      <p class="catalogStatus">${items.length} من ${this.data.summary_counts.total_items} جزء — ${this.data.motherboard.model_family}</p>
      ${items.map(item=>`
        <article class="catalogItem">
          <strong>${item.name_ar||item.name_en}</strong>
          <small>${item.category} • ${item.type}</small>
          ${item.description_ar?`<p>${item.description_ar}</p>`:''}
        </article>`).join('')}
    `;
  }
};
