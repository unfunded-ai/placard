/* Placard. Maker only. Run after the print engine. */
(() => {
  'use strict';
  const root = document.querySelector('[data-pl]');
  if (!root) return;
  const base = new URL('.', document.currentScript.src);
  const engine = window.PlacardPrint;
  /* (21 Dec 2026) the Spanish page shows the maker in Spanish: the template's words are swapped once, messages go through t() */
  const ES = !!window.PlacardES;
  const PAIRS = [
    ['>Your details<','>Tus datos<'],['Your name<input','Tu nombre<input'],['Measurements<select','Medidas<select'],['>Inches<','>Pulgadas<'],['>Centimeters<','>Centímetros<'],
    ['>Also show in cm<','>Mostrar también en cm<'],['Your website<input','Tu sitio web<input'],['placeholder="https://yourname.com"','placeholder="https://tunombre.com"'],
    ['For the QR codes. A work with its own web address below uses that instead.','Para los códigos QR. Una obra con su propia dirección web, más abajo, usa esa.'],
    ['>Your works<','>Tus obras<'],['Title<input','Título<input'],['placeholder="Saffron Weather"','placeholder="Clima de azafrán"'],['Year<input','Año<input'],
    ['Medium<input','Técnica<input'],['placeholder="Oil on canvas"','placeholder="Óleo sobre lienzo"'],['Height<input','Altura<input'],['Width<input','Ancho<input'],
    ['Depth<input','Profundidad<input'],['placeholder="Optional"','placeholder="Opcional"'],['Availability<select','Disponibilidad<select'],
    ['>For sale<','>A la venta<'],['>Sold<','>Vendida<'],['>Not for sale<','>No está a la venta<'],['>Price on request<','>Precio a consultar<'],
    ['Price<input','Precio<input'],['Include the currency symbol. The price prints as typed.','Incluye el símbolo de la moneda. El precio se imprime tal como lo escribes.'],
    ['Web address for this work<input','Dirección web de esta obra<input'],['>The label’s QR code opens this page. Leave it empty to use your website.<','>El código QR de la etiqueta abre esta página. Déjalo vacío para usar tu sitio web.<'],['placeholder="https://yourname.com/saffron-weather"','placeholder="https://tunombre.com/clima-de-azafran"'],
    ['The QR code on this label opens this page.','El código QR de esta etiqueta abre esta página.'],['>Add a photo<','>Agregar una foto<'],['>Remove photo<','>Quitar la foto<'],
    ['>Optional, for the price list<','>Opcional, para la lista de precios<'],['>Add a work<','>Agregar una obra<'],['>Remove work<','>Quitar la obra<'],
    ['>Print options<','>Opciones de impresión<'],['Paper<select','Papel<select'],['>US Letter<','>Carta<'],['Label size<select','Tamaño de etiqueta<select'],
    ['>2 × 4 in<','>2 × 4 pulg.<'],['>3 × 5 in<','>3 × 5 pulg.<'],
    ['>Add cut marks for plain paper<','>Agregar marcas de corte para papel normal<'],['>Hide prices on labels<','>Ocultar precios en las etiquetas<'],
    ['>Add a price list<','>Agregar una lista de precios<'],['>QR codes on the labels<','>Códigos QR en las etiquetas<'],
    ['Print at 100% (Actual size), not Fit to page.','Imprime al 100% (Tamaño real), no Ajustar a la página.'],['>Download the PDF<','>Descargar el PDF<'],
    ['</svg>Print now<','</svg>Imprimir<'],['>See preview<','>Ver vista previa<'],['>Save a Placard file<','>Guardar archivo de Placard<'],
    ['>Open a saved file<','>Abrir un archivo guardado<'],['>Finish and clear<','>Terminar y borrar<'],
    ['Save your file before leaving or refreshing. This tab forgets your show when you leave.','Guarda tu archivo antes de salir o recargar. Esta pestaña olvida tu exposición cuando sales.'],
    ['aria-label="Preview"','aria-label="Vista previa"'],['data-view="label">Label<','data-view="label">Etiqueta<'],['data-view="sheet">Sheet<','data-view="sheet">Hoja<'],
    ['data-view="list">Price list<','data-view="list">Lista de precios<'],['>Preview<','>Vista previa<'],['id="pl-prev">Back<','id="pl-prev">Atrás<'],
    ['id="pl-next">Next<','id="pl-next">Siguiente<'],['>Edit works<','>Editar obras<'],['autofocus>Cancel<','autofocus>Cancelar<'],['id="pl-yes">Remove<','id="pl-yes">Quitar<']
  ];
  const tr = html => ES ? PAIRS.reduce((h, [a, b]) => h.split(a).join(b), html) : html;
  const W = {
    'Work ': 'Obra ', 'New work': 'Obra nueva', ' This cannot be undone.': ' Esto no se puede deshacer.', 'Invalid Placard file': 'Este archivo de Placard no se pudo leer.', 'Add your details or a work first.': 'Primero agrega tus datos o una obra.',
    'Wait for the photograph to finish loading.': 'Espera a que termine de cargar la foto.', 'This file is over 64 MB. Save the PDF or use fewer photos.': 'Este archivo pasa de 64 MB. Guarda el PDF o usa menos fotos.',
    'Show.placard.json': 'Exposicion.placard.json', 'Keep your file private. It includes the works, prices and photos.': 'Guarda tu archivo en privado. Incluye las obras, los precios y las fotos.',
    'Couldn’t save the show. Check the details and try again.': 'No se pudo guardar la exposición. Revisa los datos e inténtalo de nuevo.', 'Show opened.': 'Exposición abierta.',
    'Open this Placard file?': '¿Abrir este archivo de Placard?', 'Open file': 'Abrir archivo',
    'This replaces the show and unsaved changes in this tab. Your saved files stay on this device.': 'Esto reemplaza la exposición y los cambios sin guardar de esta pestaña. Tus archivos guardados se quedan en este dispositivo.',
    'Choose a saved Placard file up to 64 MB. Your current show is unchanged.': 'Elige un archivo de Placard guardado de hasta 64 MB. Tu exposición actual no cambió.',
    'Also show in cm': 'Mostrar también en cm', 'Also show in inches': 'Mostrar también en pulgadas', '3 cards': '3 tarjetas', '10 labels': '10 etiquetas', ' per sheet. ': ' por hoja. ',
    'Cut along the guides.': 'Corta siguiendo las guías.', 'Fits Avery 5388.': 'Sirve para Avery 5388.', 'Fits Avery 5163.': 'Sirve para Avery 5163.',
    'Change photo': 'Cambiar la foto', 'Add a photo': 'Agregar una foto', 'Tick the works to print. Choose a title to edit it.': 'Marca las obras que quieres imprimir. Elige una obra para editarla.',
    'Print ': 'Imprimir ', 'Label': 'Etiqueta', 'Sheet': 'Hoja', 'Price list': 'Lista de precios', ' of ': ' de ', 'Preview': 'Vista previa',
    'Download sample PDF': 'Descargar el PDF de muestra', 'Download the PDF': 'Descargar el PDF', 'Sample by Alex Rowan. Enter your work to replace it.': 'Muestra de Alex Rowan. Escribe tu obra para reemplazarla.',
    ' work': ' obra', ' works': ' obras', 'Tick at least one work to print.': 'Marca al menos una obra para imprimir.', 'Add details for your first work.': 'Agrega los datos de tu primera obra.',
    'The preview couldn’t load. Refresh the page to try again.': 'La vista previa no cargó. Recarga la página para intentarlo de nuevo.',
    'Placard sample.pdf': 'Placard muestra.pdf', 'Placard.pdf': 'Placard.pdf', 'US Letter': 'Carta', '2 × 4 in': '2 × 4 pulg.', '3 × 5 in': '3 × 5 pulg.',
    'Couldn’t open the print window. Download the PDF to print instead.': 'No se pudo abrir la ventana de impresión. Descarga el PDF para imprimir.',
    'The PDF could not be saved. Try again with fewer works.': 'No se pudo guardar el PDF. Inténtalo de nuevo con menos obras.',
    'Enter this work’s details before adding another.': 'Escribe los datos de esta obra antes de agregar otra.', 'Remove “': '¿Quitar «', '”?': '»?', 'Remove': 'Quitar',
    'This removes the work and its photo from this show.': 'Esto quita la obra y su foto de esta exposición.', 'Finish and clear this show?': '¿Terminar y borrar esta exposición?',
    'Finish and clear': 'Terminar y borrar', 'This clears your works, photos, prices and details from this tab. Saved files stay on your device.': 'Esto borra tus obras, fotos, precios y datos de esta pestaña. Los archivos guardados se quedan en tu dispositivo.',
    'Choose a JPEG, PNG or WebP photo.': 'Elige una foto JPEG, PNG o WebP.', 'Turn on Add a price list to print the photo.': 'Activa Agregar una lista de precios para imprimir la foto.',
    'Couldn’t open this photo. Try a JPEG, PNG or WebP.': 'No se pudo abrir esta foto. Prueba con JPEG, PNG o WebP.', 'Remove the photo for “': '¿Quitar la foto de «',
    'This clears the photo from the price list. Your original file stays on your device.': 'Esto quita la foto de la lista de precios. Tu archivo original se queda en tu dispositivo.',
    'Your PDF is downloading.': 'Tu PDF se está descargando.',
    'This file can’t be opened as a Placard show. Your current show is unchanged.': 'Este archivo no se puede abrir como una exposición de Placard. Tu exposición actual no cambió.'
  };
  const t = en => ES && W[en] != null ? W[en] : en;
  root.innerHTML = tr(`<div class="pl-grid">
  <div class="pl-form">
   <fieldset>
    <legend>Your details</legend>
    <div class="pl-pair">
     <label>Your name<input data-setting="artist" placeholder="Alex Rowan" maxlength="110" autocomplete="off"></label>
     <label>Measurements<select data-setting="unit"><option value="in">Inches</option><option value="cm">Centimeters</option></select></label>
    </div>
    <label class="pl-check"><input type="checkbox" data-setting="dual"><span id="pl-convert">Also show in cm</span></label>
    <label>Your website<input type="url" data-setting="url" placeholder="https://yourname.com" autocapitalize="none" spellcheck="false" autocomplete="off"></label>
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
     <label id="pl-link">Web address for this work<input data-work="url" type="url" placeholder="https://yourname.com/saffron-weather" autocapitalize="none" spellcheck="false" aria-describedby="pl-link-note"></label>
     <p class="pl-small" id="pl-link-note">The label’s QR code opens this page. Leave it empty to use your website.</p>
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
    <div class="pl-actions pl-output"><button type="button" data-save>Download the PDF</button><button type="button" data-print><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8V3h12v5M6 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-3M6 14h12v7H6zM17 11h1"/></svg>Print now</button><a class="pl-jump" href="#pl-preview">See preview</a></div>
    <p class="pl-small" id="pl-storage" role="status"></p>
    <div class="pl-files">
     <button class="pl-link" id="pl-save" type="button">Save a Placard file</button>
     <button class="pl-link" id="pl-choose" type="button">Open a saved file</button>
     <input type="file" id="pl-open" accept=".json,application/json" hidden>
     <button class="pl-link" id="pl-reset" type="button">Finish and clear</button>
    </div>
    <p class="pl-small">Save your file before leaving or refreshing. This tab forgets your show when you leave.</p>
   </div>
  </div>
  <div class="pl-preview" id="pl-preview" tabindex="-1">
   <div class="pl-tabs" role="group" aria-label="Preview"><button type="button" data-view="label">Label</button><button type="button" data-view="sheet">Sheet</button><button type="button" data-view="list">Price list</button></div>
   <div class="pl-sheet"><div id="pl-view"></div></div>
   <div class="pl-bar">
    <p id="pl-page" aria-live="polite">Preview</p>
    <div><button type="button" id="pl-prev">Back</button><button type="button" id="pl-next">Next</button></div>
   </div>

   <p id="pl-caption"></p>
   <p id="pl-issue" role="status"></p>
   <div class="pl-actions pl-output"><button type="button" data-save>Download the PDF</button><button type="button" data-print><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8V3h12v5M6 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-3M6 14h12v7H6zM17 11h1"/></svg>Print now</button><a href="#pl-works" class="pl-jump">Edit works</a></div>
  </div>
 </div>
 <dialog id="pl-confirm" aria-labelledby="pl-question">
  <h3 id="pl-question"></h3><p id="pl-warning"></p>
  <form method="dialog" class="pl-actions"><button value="cancel" autofocus>Cancel</button><button value="yes" id="pl-yes">Remove</button></form>
 </dialog>`);
  const get = id => root.querySelector('#pl-' + id);
  const settings = [...root.querySelectorAll('[data-setting]')];
  const fields = [...root.querySelectorAll('[data-work]')];
  const downloads = [...root.querySelectorAll('[data-save]')];
  const prints = [...root.querySelectorAll('[data-print]')];
  root.querySelectorAll('input,select').forEach(input => input.setAttribute('autocomplete','off'));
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
  if (ES) ['Clima de azafrán','La distancia entre','Una carta abierta','Sostenido en el margen','Agosto, todavía ardiendo','El camino largo a casa'].forEach((title,i) => { sample[i].title = title; sample[i].medium = 'Óleo sobre lienzo'; });
  let pagerFocus=null;
  let mode="label", model=fresh(), active=0, page=0, samplePhotos=null;
  let result, isSample, busy=false, renderTimer;
  const current = () => model.works[active];
  const filled = work => work.status !== 'price' || ['title','medium','year','height','width','depth','price','image'].some(k => work[k].trim());
  const artworkName = i => model.works[i].title.trim() || (filled(model.works[i]) ? t('Work ') + (i+1) : t('New work'));   // (21 Dec 2026) an empty new entry says so
  // One show per visit. Never inspect or overwrite an earlier visitor's database.
  let visit = 0, revision = 0, photoUrl;
  const files = new Set();
  const maxBytes = 64 * 1024 * 1024;
  /* (21 Dec 2026) leaving with a show that is not in a saved Placard file asks first */
  let dirty = false;
  window.addEventListener('beforeunload', e => { if (dirty && hasWork()) { e.preventDefault(); e.returnValue = ''; } });
  function changed() {
    revision++; dirty = true;
    get('storage').textContent = '';
    window.BoingPrint?.clear();
  }
  function newShow(data = fresh()) {
    visit++;
    changed();
    clearTimeout(renderTimer);
    const dialog = get('confirm');
    dialog.onclose = null;
    if (dialog.open) dialog.close();
    get('question').textContent = get('warning').textContent = '';
    for (const url of files) URL.revokeObjectURL(url);
    files.clear();
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = undefined;
    get('file').value = get('open').value = '';
    get('feedback').textContent = '';
    busy = get('pick').disabled = false;
    active = page = 0;
    mode = 'label';
    model = data;
    sync();
  }
  function hasWork() {
    return JSON.stringify(model) !== JSON.stringify(fresh());
  }
  // Accept only the fields the maker can produce. Never fetch a file's links or photos.
  function readShow(data) {
    function valid(ok) { if (!ok) throw new Error(t('Invalid Placard file')); }
    valid(data?.placard === 1 && Array.isArray(data.works) && data.works.length && data.settings);
    const pick = (obj, defaults, controls) => {
      valid(obj && typeof obj === 'object' && !Array.isArray(obj));
      const record = {...defaults};
      for (const key of Object.keys(defaults)) {
        let value = obj[key];
        if (value === undefined) value = defaults[key];   // (21 Dec 2026) a field missing from a hand-edited file stays empty
        if (key === 'status' && typeof value === 'string') value = value.trim().toLowerCase();
        valid(typeof value === typeof defaults[key]);
        const field = controls.find(el => (el.dataset.setting || el.dataset.work) === key);
        if (field?.options) valid([...field.options].some(o => o.value === value));
        if (typeof value === 'string' && key !== 'image') {
          valid(!/[\r\n\0]/.test(value) && value.length <= (field?.maxLength > 0 ? field.maxLength : 4096));
        }
        record[key] = value;
      }
      return record;
    };
    const settingsCopy = pick(data.settings, fresh().settings, settings);
    const works = data.works.map(raw => {
      const work = pick(raw, blank(), fields);
      // (21 Dec 2026) a photo that is not one of Placard's own is left out, and the rest of the show still opens
      if (!(work.image && work.image.length < 1024 * 1024 && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(work.image) &&
        [work.w,work.h].every(n => Number.isInteger(n) && n >= 1 && n <= 360))) Object.assign(work, {image:'', w:0, h:0});
      return work;
    });
    return {settings:settingsCopy, works};
  }
  get('save').onclick = () => {
    const status = get('storage');
    if (!hasWork()) { status.textContent = t('Add your details or a work first.'); return; }
    if (busy) { status.textContent = t('Wait for the photograph to finish loading.'); return; }
    try {
      const data = {placard:1,...model};
      readShow(data);
      const file = new Blob([JSON.stringify(data)], {type:'application/json'});
      if (file.size > maxBytes) { status.textContent = t('This file is over 64 MB. Save the PDF or use fewer photos.'); return; }
      const a = document.createElement('a');
      const url = a.href = URL.createObjectURL(file);
      files.add(url);
      a.download = t('Show.placard.json');
      document.body.append(a);
      try { a.click(); } finally {
        a.remove();
        setTimeout(() => { if (files.delete(url)) URL.revokeObjectURL(url); }, 30000);
      }
      status.textContent = t('Keep your file private. It includes the works, prices and photos.'); dirty = false;
    } catch { status.textContent = t('Couldn’t save the show. Check the details and try again.'); }
  };
  get('choose').onclick = () => get('open').click();
  get('open').onchange = async e => {
    const file = e.target.files[0], token = visit;
    e.target.value = '';
    if (!file) return;
    try {
      if (file.size > maxBytes) throw new Error();
      const text = await file.text();
      if (visit !== token) return;
      const data = readShow(JSON.parse(text));
      const open = () => {
        newShow(data); dirty = false;
        get('storage').textContent = t('Show opened.');
        fields[0].focus();
      };
      if (hasWork() || busy) confirmAction(t('Open this Placard file?'), t('Open file'),
        t('This replaces the show and unsaved changes in this tab. Your saved files stay on this device.'), open);
      else open();
    } catch {
      if (visit === token) get('storage').textContent = file.size > maxBytes ? t('Choose a saved Placard file up to 64 MB. Your current show is unchanged.') : t('This file can’t be opened as a Placard show. Your current show is unchanged.');
    }
  };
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
        // A local file cannot be drawn back out of a canvas in some browsers.
        // Use the supplied JPEG thumbnails in that case (the copy on GitHub has them). No network is needed.
        const preview = location.protocol === 'file:' && window.placardSamples?.[i];
        const source = preview || new URL((root.dataset.samples||'../folio/')+'sample-'+(i+1)+'.jpg',base).href;
        try {Object.assign(w,await photo(source));}
        catch { /* Labels still work if a bundled example image isn't available. */ }
      }));
      samplePhotos.then(()=>{ if (isSample) render(); });
    }
    return samplePhotos;
  }
  function updateFields() {
    const w=current(), s=model.settings;
    get('convert').textContent=s.unit==='in'?t('Also show in cm'):t('Also show in inches');
    get('price').hidden=w.status!=='price';
    get('delete').hidden=!(model.works.length>1 || filled(w) || w.url);
    const big=s.size==='3x5';
    get('cuts').hidden=s.paper==='a4';
    get('stock').textContent=(big?t('3 cards'):t('10 labels'))+t(' per sheet. ')+(s.paper==='a4'||s.cut?t('Cut along the guides.'):big?t('Fits Avery 5388.'):t('Fits Avery 5163.'));
    get('pick').textContent=w.image?t('Change photo'):t('Add a photo');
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
    intro.textContent=t('Tick the works to print. Choose a title to edit it.');
    box.append(intro);
    model.works.forEach((w,i)=>{
      const row=document.createElement('div'), pick=document.createElement('input'), edit=document.createElement('button');
      pick.type='checkbox';pick.autocomplete='off';pick.checked=w.selected;
      pick.setAttribute('aria-label',t('Print ')+artworkName(i));
      pick.onchange=()=>{ w.selected=pick.checked;page=0;changed();render(); };
      edit.type='button';edit.textContent=artworkName(i);
      edit.setAttribute('aria-pressed',String(i===active));
      edit.onclick=()=>{ active=i; sync(); focusEditor(); };
      const hit=document.createElement('label');hit.className='pl-tick';hit.append(pick);   // (21 Dec 2026) a 44px place to tap the tick
      row.append(hit,edit);box.append(row);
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
    [...downloads,...prints].forEach(b=>{b.disabled=Boolean(text)||busy;});
  }
  function render() {
    clearTimeout(renderTimer);
    const s=model.settings;
    isSample=!s.artist.trim() && !model.works.some(w=>filled(w)||w.url.trim());
    let works=model.works.filter(w=>w.selected && filled(w));
    // QR codes are on by default, and the address is typed with each work: a label's QR code opens the work's own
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
      const kind=t({label:'Label',sheet:'Sheet',list:'Price list'}[mode]);
      get('page').textContent=count?kind+' '+(page+1)+t(' of ')+count:t('Preview');
      get('prev').disabled=page===0;
      get('next').disabled=page>=count-1;
      if(pagerFocus){const b=get(pagerFocus),o=get(pagerFocus==='prev'?'next':'prev');(b.disabled?o:b).focus();pagerFocus=null;}   // (21 Dec 2026) focus stays in the bar at the ends
      downloads.forEach(button=>{button.textContent=isSample?t('Download sample PDF'):t('Download the PDF');});
      get('caption').textContent=isSample?t('Sample by Alex Rowan. Enter your work to replace it.'):waitForWork?'':works.length+(works.length===1?t(' work'):t(' works'))+' · '+(s.paper==='letter'?t('US Letter'):'A4')+' · '+(s.size==='2x4'?t('2 × 4 in'):t('3 × 5 in'));
      const missing=waitForWork?(model.works.some(filled)?t('Tick at least one work to print.'):t('Add details for your first work.')):'';
      setWarning(missing || result.warnings[0] || '');
    } catch {
      result=null;
      view.replaceChildren();
      setWarning(t('The preview couldn’t load. Refresh the page to try again.'));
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
      row.querySelector('input').setAttribute('aria-label',t('Print ')+artworkName(active));
    }
    if(setting==='paper'||setting==='size'||setting==='list')page=0;
    if(work && mode!=='list')page=currentPage();
    get('feedback').textContent='';
    updateFields();
    changed();
    clearTimeout(renderTimer);
    renderTimer=setTimeout(render,65);
  }
  function confirmAction(question, action, warning, yes) {
    const dialog=get('confirm');
    get('question').textContent=question;
    get('warning').textContent=warning+t(' This cannot be undone.');
    get('yes').textContent=action;
    dialog.returnValue='cancel';
    dialog.onclose=()=>{
      dialog.onclose=null;
      get('question').textContent=get('warning').textContent='';
      if(dialog.returnValue==='yes')yes();
    };
    dialog.showModal();
  }
  // unfunded.ai counts openings, PDFs and prints: the page asks for one empty address, and nothing you typed is in it.
  // Only on unfunded.ai: a copy of this app anywhere else counts nothing.
  function useCount(w){if(/(^|\.)unfunded\.ai$/.test(location.hostname))try{new Image().src='/'+w;}catch(e){}}
  useCount('opened/placard');
  async function output(printing) {
    const token = visit, edit = revision;
    render();
    if (isSample && model.settings.list) await samplePictures();
    if (visit !== token || edit !== revision) return;
    render();
    if (!result || busy || get('issue').textContent) return;
    try {
      useCount(isSample ? 'count/placard-sample' : printing ? 'count/placard-print' : 'count/placard-pdf');
      if (printing) {
        const pages = result.pages;
        await window.BoingPrint.pages(pages[0].width, pages[0].height, pages.length, (svg, i, pending) => {
          // Use the approved sheet, excluding template outlines that do not print.
          const sheet = pages[i];
          const html = engine.svg({...sheet,items:sheet.items.filter(item => item.type !== 'guide' || item.print)});
          const contents = new DOMParser().parseFromString(html, 'image/svg+xml').documentElement;
          if (contents.localName !== 'svg') throw new Error('Invalid sheet');
          svg.append(...contents.children);
          for (const img of svg.querySelectorAll('image')) {
            pending.push(new Promise((resolve,reject) => { img.onload = resolve; img.onerror = reject; }));
          }
        });
      } else { engine.pdf(result.pages).save(isSample?t('Placard sample.pdf'):t('Placard.pdf')); get('storage').textContent=t('Your PDF is downloading.'); if(!get('issue').textContent)get('issue').textContent=t('Your PDF is downloading.'); }   // (21 Dec 2026) say it happened
    } catch {
      if (visit !== token || edit !== revision) return;
      const message = printing ? t('Couldn’t open the print window. Download the PDF to print instead.') :
        t('The PDF could not be saved. Try again with fewer works.');
      get('error').textContent = get('issue').textContent = message;
    }
  }
  get('add').onclick=()=>{
    if(!filled(current())) {
      get('feedback').textContent=t('Enter this work’s details before adding another.');
      fields[0].focus();return;
    }
    const unfinished=model.works.findIndex(w=>!filled(w));
    active=unfinished>=0?unfinished:model.works.push(blank())-1;
    changed();sync();focusEditor();
  };
  get('delete').onclick=()=>confirmAction(t('Remove “')+artworkName(active)+t('”?'),t('Remove'),t('This removes the work and its photo from this show.'),()=>{
    model.works.splice(active,1);
    if(!model.works.length)model.works.push(blank());
    active=Math.min(active,model.works.length-1);
    get('feedback').textContent='';page=0;changed();sync();
  });
  get('reset').onclick=()=>confirmAction(t('Finish and clear this show?'), t('Finish and clear'),
    t('This clears your works, photos, prices and details from this tab. Saved files stay on your device.'), () => {
      newShow();
      settings[0].focus();
    });
  get('pick').onclick=()=>get('file').click();
  get('file').onchange=async e=>{
    const file=e.target.files[0]; e.target.value='';
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)){
      get('feedback').textContent=t('Choose a JPEG, PNG or WebP photo.');get('feedback').scrollIntoView({block:'nearest'});return;
    }
    const token=visit, target=current(), url=photoUrl=URL.createObjectURL(file);
    busy=true;get('pick').disabled=true;render();
    try {
      const pic=await photo(url);
      if(token===visit && model.works.includes(target)) {
        Object.assign(target,pic);changed();updateFields();
        get('feedback').textContent=model.settings.list?'':t('Turn on Add a price list to print the photo.');
      }
    } catch {if(token===visit){get('feedback').textContent=t('Couldn’t open this photo. Try a JPEG, PNG or WebP.');get('feedback').scrollIntoView({block:'nearest'});}}
    finally {
      URL.revokeObjectURL(url);
      if (token===visit) {photoUrl=undefined;busy=false;get('pick').disabled=false;render();if(!document.activeElement||document.activeElement===document.body||document.activeElement===get('pick'))get('pick').focus();}   // (21 Dec 2026) focus stays on the photo button
    }
  };
  get('unphoto').onclick=()=>confirmAction(t('Remove the photo for “')+artworkName(active)+t('”?'),t('Remove'),t('This clears the photo from the price list. Your original file stays on your device.'),()=>{
    Object.assign(current(),{image:'',w:0,h:0});changed();updateFields();render();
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
  get('prev').onclick=()=>{page--;pagerFocus='prev';render();};
  get('next').onclick=()=>{page++;pagerFocus='next';render();};
  downloads.forEach(button=>{button.onclick=()=>output(false);});
  prints.forEach(button=>{button.onclick=()=>output(true);});
  for(const input of [...settings,...fields]){
    input.addEventListener(input.matches('select,[type="checkbox"]')?'change':'input',()=>update(input));
  }
  newShow();
  window.addEventListener('pagehide', () => newShow());
  window.addEventListener('pageshow', e => {
    if (e.persisted) newShow();
    // Some browsers refill native controls at the end of the navigation.
    const token = visit;
    setTimeout(() => {
      if (token === visit) {
        get('open').value = get('file').value = '';
        sync();
      }
    }, 0);
  });
})();
