/* Placard. Maker only. Run after the print engine. */
(() => {
  'use strict';
  const root = document.querySelector('[data-pl]');
  if (!root) return;
  const base = new URL('.', document.currentScript.src);
  const engine = window.PlacardPrint;
  root.innerHTML = `<div class="pl-grid">
  <div class="pl-form">
   <fieldset>
    <legend>Your details</legend>
    <div class="pl-pair">
     <label>Your name<input data-setting="artist" placeholder="Alex Rowan" maxlength="110" autocomplete="name"></label>
     <label>Measurements<select data-setting="unit"><option value="in">Inches</option><option value="cm">Centimetres</option></select></label>
    </div>
    <label class="pl-check"><input type="checkbox" data-setting="dual"><span id="pl-convert">Also show in cm</span></label>
    <label>Your website<input type="url" data-setting="url" placeholder="https://yourname.com" autocapitalize="none" spellcheck="false" autocomplete="url"></label>
    <p class="pl-small">For the QR codes. A work with its own web address below uses that instead.</p>
   </fieldset>
   <fieldset id="pl-works" tabindex="-1">
    <legend>Your works</legend>
    <div id="pl-rows" hidden></div>
    <div class="pl-fields">
     <div class="pl-title-year">
      <label>Title<input data-work="title" placeholder="Saffron Weather" maxlength="180"></label>
      <label>Year<input data-work="year" placeholder="2026" maxlength="20"></label>
     </div>
     <label>Medium<input data-work="medium" placeholder="Oil on canvas" maxlength="180"></label>
     <div class="pl-dims">
      <label>Height<input data-work="height" inputmode="decimal" placeholder="64" maxlength="16"></label>
      <label>Width<input data-work="width" inputmode="decimal" placeholder="48" maxlength="16"></label>
      <label>Depth<input data-work="depth" inputmode="decimal" placeholder="Optional" maxlength="16"></label>
     </div>
     <div class="pl-pair">
      <label>Availability<select data-work="status"><option value="price">For sale</option><option value="sold">Sold</option><option value="nfs">Not for sale</option><option value="request">Price on request</option></select></label>
      <label id="pl-price">Price<input data-work="price" maxlength="40" placeholder="$3,400" aria-description="Include the currency symbol. The price prints as typed."></label>
     </div>
     <label id="pl-link">Web address for this work<input data-work="url" type="url" placeholder="https://yourname.com/saffron-weather" autocapitalize="none" spellcheck="false" aria-description="The QR code on this label opens this page."></label>
     <div class="pl-photo">
      <img id="pl-thumb" width="54" height="54" alt="" hidden>
      <button type="button" id="pl-pick">Add a photo</button>
      <input type="file" id="pl-file" hidden accept="image/jpeg,image/png,image/webp">
      <button type="button" class="pl-link" id="pl-unphoto" hidden>Remove photo</button>
      <span id="pl-hint">Optional, for the price list</span>
     </div>
    </div>
    <div class="pl-actions"><button id="pl-add" type="button">Add a work</button><button id="pl-delete" type="button" hidden>Remove work</button></div>
    <p class="pl-small" id="pl-feedback" role="status"></p>
   </fieldset>
   <fieldset>
    <legend>Print options</legend>
    <div class="pl-pair">
     <label>Paper<select data-setting="paper"><option value="letter">US Letter</option><option value="a4">A4</option></select></label>
     <label>Label size<select data-setting="size"><option value="2x4">2 × 4 in</option><option value="3x5">3 × 5 in</option></select></label>
    </div>
    <p id="pl-stock" class="pl-small"></p>
    <label class="pl-check" id="pl-cuts"><input type="checkbox" data-setting="cut">Add cut marks for plain paper</label>
    <label class="pl-check"><input type="checkbox" data-setting="hidePrices">Hide prices on labels</label>
    <label class="pl-check"><input type="checkbox" data-setting="list">Add a price list</label>
    <label class="pl-check"><input type="checkbox" data-setting="qrOn">QR codes on the labels</label>
   </fieldset>
   <div class="pl-end"><p id="pl-error" role="status"></p>
    <p class="pl-small">Print at 100% (Actual size), not Fit to page.</p>
    <div class="pl-actions"><button type="button" data-save>Download the PDF</button><a class="pl-jump" href="#pl-preview">See preview</a></div>
    <p class="pl-small" id="pl-storage" role="status"></p>
    <button class="pl-link" id="pl-reset" type="button">Start over</button>
   </div>
  </div>
  <div class="pl-preview" id="pl-preview" tabindex="-1">
   <div class="pl-tabs" role="group" aria-label="Preview"><button type="button" data-view="label">Label</button><button type="button" data-view="sheet">Sheet</button><button type="button" data-view="list">Price list</button></div>
   <div class="pl-sheet"><div id="pl-view"></div></div>
   <div class="pl-bar">
    <p id="pl-page" aria-live="polite">Preview</p>
    <div><button type="button" id="pl-prev" aria-label="Previous page">Back</button><button type="button" id="pl-next" aria-label="Next page">Next</button></div>
   </div>

   <p id="pl-caption"></p>
   <p id="pl-issue" role="status"></p>
   <div class="pl-actions"><button type="button" data-save>Download the PDF</button><a href="#pl-works" class="pl-jump">Edit works</a></div>
  </div>
 </div>
 <dialog id="pl-confirm" aria-labelledby="pl-question">
  <h3 id="pl-question"></h3><p id="pl-warning"></p>
  <form method="dialog" class="pl-actions"><button value="cancel" autofocus>Cancel</button><button value="yes" id="pl-yes">Remove</button></form>
 </dialog>`;
  const get = id => root.querySelector('#pl-' + id);
  const settings = [...root.querySelectorAll('[data-setting]')];
  const fields = [...root.querySelectorAll('[data-work]')];
  const downloads = [...root.querySelectorAll('[data-save]')];
  const blank = () => ({
    title:'',year:'',medium:'',height:'',width:'',depth:'',status:'price',price:'',
    url:'',image:'',w:0,h:0,selected:true
  });
  const fresh = () => ({
    settings:{artist:'',paper:'letter',size:'2x4',unit:'in',cut:false,dual:false,hidePrices:false,list:true,qrOn:true,url:''},
    works:[blank()]
  });
  const sample = [
    ['Saffron Weather',64,48,'$3,400'],
    ['The Distance Between',42,85,'$3,800'],
    ['A Letter Left Open',60,55,'$3,600'],
    ['Held in the Margin',62,50,'','sold'],
    ['August, Still Burning',52,52,'$4,800'],
    ['The Long Way Home',44,85,'$4,600']
  ].map(([title,h,w,price,status='price']) => ({...blank(),title,status,height:String(h),width:String(w),price,medium:'Oil on canvas',year:'2026'}));
  let mode="label", model=fresh(), active=0, page=0, db=null, samplePhotos=null;
  let result, isSample, busy=false, renderTimer;
  const current = () => model.works[active];
  const filled = work => work.status !== 'price' || ['title','medium','year','height','width','depth','price','image'].some(k => work[k].trim());
  const artworkName = i => model.works[i].title.trim() || 'Work ' + (i+1);
  const storageText = 'Your works are saved in this browser on this device.';
  const noStorage = 'This browser couldn’t save your changes. Download the PDF before closing this page.';

  function load() {
    return new Promise((resolve,reject) => {
      const request = indexedDB.open('boing-placard',1);
      request.onupgradeneeded = () => request.result.createObjectStore('shows');
      request.onerror = request.onblocked = () => reject();
      request.onsuccess = () => {
        db = request.result;
        db.onversionchange = () => { db.close(); db=null; get('storage').textContent=noStorage; };
        const read=db.transaction('shows').objectStore('shows').get('current');
        read.onerror=()=>reject();
        read.onsuccess=()=>resolve(read.result);
      };
    });
  }
  function save(clear=false) {
    if (!db) { get('storage').textContent=noStorage; return; }
    try {
      const tx = db.transaction('shows','readwrite');
      tx.oncomplete = () => { get('storage').textContent = clear ? 'Your saved details have been cleared.' : storageText; };
      tx.onabort = () => { get('storage').textContent = clear ? 'Couldn’t clear the saved copy. Please try again.' : noStorage; };
      const store = tx.objectStore('shows');
      if (clear) store.delete('current');
      else store.put(model,'current');
    } catch { get('storage').textContent=noStorage; }
  }
  function photo(source) {
    return new Promise((resolve,reject) => {
      const img=new Image();
      img.onerror=()=>reject();
      img.onload=()=>{
        try {
          const ratio=Math.min(1,360/Math.max(img.naturalWidth,img.naturalHeight));
          const canvas=document.createElement('canvas');
          const w=canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));
          const h=canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
          const ctx=canvas.getContext('2d');
          ctx.fillStyle='white'; ctx.fillRect(0,0,w,h);
          ctx.drawImage(img,0,0,w,h);
          resolve({image:canvas.toDataURL('image/jpeg',.89),w,h});
        } catch(e) {reject(e);}
      };
      img.src=source;
    });
  }
  function samplePictures() {
    if (!samplePhotos) {
      samplePhotos=Promise.all(sample.map(async (w,i)=>{
        try {Object.assign(w,await photo(new URL((root.dataset.samples||'../folio/')+'sample-'+(i+1)+'.jpg',base).href));}
        catch { /* Labels still work if a bundled example image isn't available. */ }
      }));
      samplePhotos.then(()=>{ if (isSample) render(); });
    }
    return samplePhotos;
  }
  function updateFields() {
    const w=current(), s=model.settings;
    get('convert').textContent=s.unit==='in'?'Also show in cm':'Also show in inches';
    get('price').hidden=w.status!=='price';
    get('delete').hidden=!(model.works.length>1 || filled(w) || w.url);
    const big=s.size==='3x5';
    get('cuts').hidden=s.paper==='a4';
    get('stock').textContent=(big?'3 cards':'10 labels')+' per sheet. '+(s.paper==='a4'||s.cut?'Cut along the guides.':big?'Fits Avery 5388.':'Fits Avery 5163.');
    get('pick').textContent=w.image?'Change photo':'Add a photo';
    get('hint').hidden=!!w.image;
    get('thumb').hidden=get('unphoto').hidden=!w.image;
    if(w.image && get('thumb').getAttribute('src')!==w.image) get('thumb').src=w.image;
    else if(!w.image) get('thumb').removeAttribute('src');
  }
  function sync() {
    settings.forEach(input=>{
      const val=model.settings[input.dataset.setting];
      if(input.type==='checkbox')input.checked=val;
      else input.value=val;
    });
    fields.forEach(input=>{input.value=current()[input.dataset.work];});
    updateFields();
    showRows();
    render();
  }
  function showRows() {
    const box=get('rows');
    box.replaceChildren();
    box.hidden=model.works.length<2;
    if(box.hidden)return;
    const intro=document.createElement('p');
    intro.textContent='Tick the works to print. Choose a title to edit it.';
    box.append(intro);
    model.works.forEach((w,i)=>{
      const row=document.createElement('div'), pick=document.createElement('input'), edit=document.createElement('button');
      pick.type='checkbox';pick.checked=w.selected;
      pick.setAttribute('aria-label','Print '+artworkName(i));
      pick.onchange=()=>{ w.selected=pick.checked;page=0;save();render(); };
      edit.type='button';edit.textContent=artworkName(i);
      edit.setAttribute('aria-pressed',String(i===active));
      edit.onclick=()=>{ active=i; sync(); focusEditor(); };
      row.append(pick,edit);box.append(row);
      if(i===active)box.scrollTop=Math.max(0,row.offsetTop-box.offsetTop-80);
    });
  }
  function focusEditor() {
    if(mode==='list')mode='label';
    page=currentPage();
    get('feedback').textContent='';
    render();
    fields[0].focus({preventScroll:true});
    fields[0].closest('.pl-fields').scrollIntoView({block:'nearest'});
  }
  function setWarning(text) {
    get('issue').textContent=get('error').textContent=text;
    downloads.forEach(b=>{b.disabled=Boolean(text)||busy;});
  }
  function render() {
    clearTimeout(renderTimer);
    const s=model.settings;
    isSample=!s.artist.trim() && !model.works.some(w=>filled(w)||w.url.trim());
    let works=model.works.filter(w=>w.selected && filled(w));
    // (13 Dec: QR codes on by default, the address typed with each work) a label's QR code opens the work's own
    // address, or else the artist's website from Your details. "https://" is added when it was left off.
    const web=v=>{v=(v||'').trim();return v&&!/^[a-z][a-z0-9+.-]*:/i.test(v)?'https://'+v:v;};
    const opt={...s,qr:s.qrOn===false?'none':'each'};
    works=works.map(w=>({...w,url:web(w.url)||web(s.url)}));
    if(isSample) {
      opt.artist='Alex Rowan';
      if(s.list)samplePictures();
      works=sample.map(w=>s.unit==='cm'?{...w,height:String(+(w.height*2.54).toFixed(1)),width:String(+(w.width*2.54).toFixed(1))}:w).map(w=>({...w,url:'https://alexrowan.museum.studio'}));
    }
    const waitForWork=!works.length;
    if(waitForWork && s.artist.trim() && model.works.length===1 && !filled(current())) works=[current()];
    const view=get('view');
    try {
      result=engine.layout(opt,works);
      if(!s.list && mode==='list')mode='sheet';
      root.querySelectorAll('[data-view]').forEach(button=>{
        button.setAttribute('aria-pressed',String(mode===button.dataset.view));
        button.hidden=button.dataset.view==='list'&&!s.list;
      });
      const sheets=result.pages.filter(p=>p.kind===(mode==='list'?'list':'labels'));
      const count=mode==='label'?works.length:sheets.length;
      page=Math.max(0,Math.min(page,count-1));
      const perSheet=s.size==='3x5'?3:10;
      const sheet=sheets[mode==='label'?Math.floor(page/perSheet):page];
      view.dataset.mode=mode;
      view.innerHTML=sheet?engine.svg(sheet,mode!=='label'):'<p>Select a work to see it here.</p>';
      if(sheet && mode==='label'){
        const label=sheet.labels[page%perSheet];
        view.firstElementChild.setAttribute('viewBox',[label.x,label.y,label.w,label.h].join(' '));
      }
      const kind={label:'Label',sheet:'Sheet',list:'Price list'}[mode];
      get('page').textContent=count?kind+' '+(page+1)+' of '+count:'Preview';
      get('prev').disabled=page===0;
      get('next').disabled=page>=count-1;
      downloads.forEach(button=>{button.textContent=isSample?'Download sample PDF':'Download the PDF';});
      get('caption').textContent=isSample?'Sample by Alex Rowan. Enter your work to replace it.':waitForWork?'':works.length+(works.length===1?' work':' works')+' · '+(s.paper==='letter'?'US Letter':'A4')+' · '+(s.size==='2x4'?'2 × 4 in':'3 × 5 in');
      const missing=waitForWork?(model.works.some(filled)?'Tick at least one work to print.':'Add details for your first work.'):'';
      setWarning(missing || result.warnings[0] || '');
    } catch {
      result=null;
      view.replaceChildren();
      setWarning('The preview couldn’t load. Refresh the page to try again.');
    }
  }
  function update(input) {
    const setting=input.dataset.setting, work=input.dataset.work;
    if(!work&&!setting)return;
    if(setting)model.settings[setting]=input.type==='checkbox'?input.checked:input.value;
    else current()[work]=input.value;
    if(work==='title' && !get('rows').hidden) {
      const row=get('rows').querySelectorAll('div')[active];
      row.querySelector('button').textContent=artworkName(active);
      row.querySelector('input').setAttribute('aria-label','Print '+artworkName(active));
    }
    if(setting==='paper'||setting==='size'||setting==='list')page=0;
    if(work && mode!=='list')page=currentPage();
    get('feedback').textContent='';
    updateFields();
    save();
    clearTimeout(renderTimer);
    renderTimer=setTimeout(render,65);
  }
  function confirmAction(question, action, warning, yes) {
    const dialog=get('confirm');
    get('question').textContent=question;
    get('warning').textContent=warning+' This cannot be undone.';
    get('yes').textContent=action;
    dialog.returnValue='cancel';
    dialog.onclose=()=>{ if(dialog.returnValue==='yes')yes(); };
    dialog.showModal();
  }
  async function download() {
    render();
    if(isSample && model.settings.list)await samplePictures();
    render();
    if(!result||busy||get('issue').textContent)return;
    try {engine.pdf(result.pages).save(isSample?'Placard sample.pdf':'Placard.pdf');}
    catch {setWarning('The PDF could not be saved. Try again with fewer works.');}
  }
  get('add').onclick=()=>{
    if(!filled(current())) {
      get('feedback').textContent='Enter this work’s details before adding another.';
      fields[0].focus();return;
    }
    const unfinished=model.works.findIndex(w=>!filled(w));
    active=unfinished>=0?unfinished:model.works.push(blank())-1;
    save();sync();focusEditor();
  };
  get('delete').onclick=()=>confirmAction('Remove “'+artworkName(active)+'”?','Remove','This removes the work and its photo from this browser.',()=>{
    model.works.splice(active,1);
    if(!model.works.length)model.works.push(blank());
    active=Math.min(active,model.works.length-1);
    get('feedback').textContent='';page=0;save();sync();
  });
  get('reset').onclick=()=>confirmAction('Start over?','Start over','This clears all Placard works, photos and settings saved in this browser.',()=>{
    model=fresh();active=page=0;get('feedback').textContent='';save(true);sync();
  });
  get('pick').onclick=()=>get('file').click();
  get('file').onchange=async e=>{
    const file=e.target.files[0]; e.target.value='';
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)){
      get('feedback').textContent='Choose a JPEG, PNG or WebP photo.';return;
    }
    const target=current(), url=URL.createObjectURL(file);
    busy=true;get('pick').disabled=true;render();
    try {
      const pic=await photo(url);
      if(model.works.includes(target)) {
        Object.assign(target,pic);save();updateFields();
        get('feedback').textContent=model.settings.list?'':'Turn on Add a price list to print the photo.';
      }
    } catch {get('feedback').textContent='Couldn’t open this photo. Try a JPEG, PNG or WebP.';}
    finally {URL.revokeObjectURL(url);busy=false;get('pick').disabled=false;render();}
  };
  get('unphoto').onclick=()=>confirmAction('Remove the photo for “'+artworkName(active)+'”?','Remove','This clears the photo from the price list. Your original file stays on your device.',()=>{
    Object.assign(current(),{image:'',w:0,h:0});save();updateFields();render();
  });
  function currentPage() {
    const index=model.works.slice(0,active).filter(w=>w.selected&&filled(w)).length;
    return mode==='label'?index:Math.floor(index/(model.settings.size==='3x5'?3:10));
  }
  root.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>{
    mode=button.dataset.view;
    page=(mode==='list'||isSample)?0:currentPage();
    render();
  });
  get('prev').onclick=()=>{page--;render();};
  get('next').onclick=()=>{page++;render();};
  downloads.forEach(button=>{button.onclick=download;});
  for(const input of [...settings,...fields]){
    input.addEventListener(input.matches('select,[type="checkbox"]')?'change':'input',()=>update(input));
  }
  root.inert=true;
  load().then(saved=>{
    if(saved?.works?.length && saved.settings){model=saved;if(model.settings.qrOn===undefined)model.settings.qrOn=true;}
    get('storage').textContent=storageText;
  }).catch(()=>{get('storage').textContent=noStorage;}).finally(()=>{
    root.inert=false;sync();
  });
})();
