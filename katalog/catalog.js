
(function(){
'use strict';
var games=window.FARISH_GAMES||[];
var byId={}, selected={}, page=0, pageSize=36, detail=null;
var get=function(id){return document.getElementById(id);};
var el=function(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
for(var i=0;i<games.length;i++)byId[games[i].id]=games[i];
try{var stored=JSON.parse(localStorage.getItem('farish-ps4-selection')||'[]');for(var s=0;s<stored.length;s++)if(byId[stored[s]])selected[stored[s]]=true;}catch(e){}
function getSelected(){return games.filter(function(g){return !!selected[g.id];}).sort(compare);}
function gbText(n){return n.toFixed(2).replace(/0+$/,'').replace(/\.$/,'').replace('.',',')+' GB';}
function totals(s){var gb=0,miss=0,est=0;s.forEach(function(g){if(typeof g.gb==='number')gb+=g.gb;else miss++;if(g.estimated)est++;});return {gb:gb,miss:miss,est:est};}
function sizeText(g){return g.size?(g.estimated?'± ':'')+g.size:'Size belum ada';}
function compare(a,b){return a.title.toLowerCase().localeCompare(b.title.toLowerCase());}
function save(){try{localStorage.setItem('farish-ps4-selection',JSON.stringify(getSelected().map(function(g){return g.id;})));}catch(e){}get('chosenCount').textContent=getSelected().length;}
function toggle(id){if(selected[id])delete selected[id];else selected[id]=true;save();render();if(detail)updateDetail();if(get('listOverlay').style.display==='block')renderList();}
function keywords(t){return t.toLowerCase().replace(/[äáàâ]/g,'a').replace(/[éèê]/g,'e').replace(/[öó]/g,'o').replace(/[^a-z0-9]+/g,' ').replace(/^ +| +$/g,'');}
function matches(g,q){var title=keywords(g.title);var extra='';if(title.indexOf('grand theft auto')>=0)extra+=' gta';if(title.indexOf('call of duty')>=0)extra+=' cod';if(title.indexOf('need for speed')>=0)extra+=' nfs';if(title.indexOf('resident evil')>=0)extra+=' re';if(title.indexOf('god of war')>=0)extra+=' gow';if(title.indexOf('red dead redemption')>=0)extra+=' rdr';if(title.indexOf('ea sports fc')>=0)extra+=' fifa pes bola';if(title.indexOf('efootball')>=0)extra+=' pes bola';if(!q)return true;var parts=q.split(' ');for(var k=0;k<parts.length;k++)if((title+extra).indexOf(parts[k])<0)return false;return true;}
function render(){
 var query=keywords(get('search').value), mode=get('sort').value;
 var result=games.filter(function(g){return matches(g,query);});
 if(mode==='az')result.sort(compare);if(mode==='za')result.sort(function(a,b){return compare(b,a);});
 var pages=Math.max(1,Math.ceil(result.length/pageSize));page=Math.min(page,pages-1);
 get('pageInfo').textContent='Halaman '+(page+1);get('prev').disabled=page===0;get('next').disabled=page+1>=pages;
 var grid=get('grid');grid.innerHTML='';
 if(!result.length){grid.appendChild(el('div','empty','Game tidak ditemukan. Coba kata kunci lain.'));return;}
 var chunk=result.slice(page*pageSize,(page+1)*pageSize), frag=document.createDocumentFragment();
 chunk.forEach(function(g){
 var cell=el('div','cell'),card=el('div','game'+(selected[g.id]?' selected':''));
 var coverbtn=el('button','cover-button');coverbtn.setAttribute('aria-label','Lihat '+g.title);
 var img=el('img','poster');img.src=g.cover;img.alt=g.title;img.loading="lazy";img.decoding="async";coverbtn.appendChild(img);coverbtn.onclick=function(){showDetail(g);};
 var info=el('div','game-info'),title=el('div','game-title',g.title);
 var choose=el('button','choose',selected[g.id]?'✓ Dipilih':'+ Pilih');choose.setAttribute('aria-label',(selected[g.id]?'Batalkan ':'Pilih ')+g.title);
 choose.onclick=function(){toggle(g.id);};info.appendChild(title);info.appendChild(el('div','size-label'+(g.estimated?' size-estimate':(g.size?'':' size-unknown')),sizeText(g)));info.appendChild(choose);card.appendChild(coverbtn);card.appendChild(info);cell.appendChild(card);frag.appendChild(cell);
 });grid.appendChild(frag);
}
function showDetail(g){detail=g;get('detailCover').src=g.cover;get('detailCover').alt=g.title;get('detailTitle').textContent=g.title;get('detailNote').textContent=(g.size?'Ukuran: '+sizeText(g)+' • '+(g.estimated?'Referensi internet: ':'Data sheet: ')+g.sizeSource+(g.estimated?' • Belum terverifikasi di HDD.':''):'Ukuran belum ditemukan di daftar ukuran.')+(g.note?' • '+g.note:'');updateDetail();get('detailOverlay').style.display='block';}
function updateDetail(){get('detailChoose').textContent=selected[detail.id]?'✓ Dipilih — batalkan':'+ Tambahkan ke pilihan';}
function hideDetail(){get('detailOverlay').style.display='none';detail=null;}
function selectionText(){var s=getSelected();var tt=totals(s);return 'FARISH GAME — Daftar pilihan PS4\n\n'+s.map(function(g,i){return (i+1)+'. '+g.title+' — '+sizeText(g);}).join('\n')+'\n\nTotal: '+s.length+' game\nTotal ukuran tercatat: '+gbText(tt.gb)+(tt.miss?' (belum termasuk '+tt.miss+' game tanpa ukuran)':'')+(tt.est?' (termasuk '+tt.est+' ukuran estimasi)':'')+'\nMohon konfirmasi ketersediaan dan ukuran game.';}
function renderList(){
 var s=getSelected(), container=get('selectedList');container.innerHTML='';get('copyArea').style.display='none';get('status').textContent='';get('listCount').textContent=s.length+' game dipilih';var tt=totals(s);get('listSize').textContent=(tt.est?'± ':'')+gbText(tt.gb)+(tt.est?' total • '+tt.est+' estimasi':(tt.miss?' tercatat • '+tt.miss+' belum ada size':' total'));get('share').disabled=!s.length;get('copy').disabled=!s.length;get('reset').disabled=!s.length;
 if(!s.length){container.appendChild(el('p','muted','Belum ada game yang dipilih. Kembali ke daftar untuk memilih.'));return;}
 s.forEach(function(g){var row=el('div','selection-row'),img=el('img','mini-cover');img.src=g.cover;img.alt='';row.appendChild(img);row.appendChild(el('div','selection-name',g.title+' • '+sizeText(g)));var remove=el('button','remove','Hapus');remove.onclick=function(){toggle(g.id);};row.appendChild(remove);container.appendChild(row);});
}
function copyText(){
 var txt=selectionText();
 if(window.FarishNative && FarishNative.copy){FarishNative.copy(txt);get('status').textContent='Daftar disalin.';return;}
 var area=get('copyArea');area.style.display='block';area.value=txt;area.focus();area.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}get('status').textContent=ok?'Daftar disalin.':'Tekan lama teks untuk menyalin.';
}
get('search').oninput=function(){page=0;render();};get('search').onkeyup=function(){var val=get('search').value;if(val!==lastVal){lastVal=val;page=0;render();}};var lastVal='';
get('clearSearch').onclick=function(){get('search').value='';page=0;render();};
get('sort').onchange=function(){page=0;render();};
get('prev').onclick=function(){page--;render();window.scrollTo(0,0);};
get('next').onclick=function(){page++;render();window.scrollTo(0,0);};
get('detailChoose').onclick=function(){if(detail)toggle(detail.id);};get('closeDetail').onclick=hideDetail;
get('listBtn').onclick=function(){renderList();get('listOverlay').style.display='block';};get('closeList').onclick=function(){get('listOverlay').style.display='none';};
get('reset').onclick=function(){if(confirm('Kosongkan semua game yang dipilih?')){selected={};save();render();renderList();}};
get('copy').onclick=copyText;get('share').onclick=function(){if(!getSelected().length)return;window.open('https://wa.me/?text='+encodeURIComponent(selectionText()),'_blank','noopener,noreferrer');};
get('shareCatalog').onclick=function(){var url=window.location.href.split('#')[0];if(navigator.share){navigator.share({title:'FARISH GAME - Katalog PS4',url:url}).catch(function(){});}else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){get('shareCatalog').textContent='Link disalin';setTimeout(function(){get('shareCatalog').textContent='Bagikan katalog';},1800);}).catch(function(){prompt('Salin link katalog:',url);});}else{prompt('Salin link katalog:',url);}};
var featured=document.querySelectorAll('[data-game]');for(var k=0;k<featured.length;k++){featured[k].onclick=function(){var game=byId[this.getAttribute('data-game')];if(game)showDetail(game);};}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&window.closeCatalogOverlay)window.closeCatalogOverlay();});
get('detailOverlay').onclick=function(e){if(e.target===this)hideDetail();};get('listOverlay').onclick=function(e){if(e.target===this)this.style.display='none';};
window.closeCatalogOverlay=function(){if(get('detailOverlay').style.display==='block'){hideDetail();return true;}if(get('listOverlay').style.display==='block'){get('listOverlay').style.display='none';return true;}return false;};
save();render();
})();
