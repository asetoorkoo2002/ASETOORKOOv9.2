/* ASETOORKOO 9.2 — Hybrid Messaging Control Center
 * Client-side draft/mission manager only. It does NOT send messages to Bale/Eitaa.
 * Live API calls require a secured server-side adapter and credentials.
 */
(() => {
'use strict';
const KEY='asetoorkoo_messaging_v92';
const defaults={version:'9.2',mode:'hybrid',channels:{
 bale:{mission:'تعامل، پاسخ‌گویی، مشارکت و خدمات',status:'not-configured',features:['دریافت Update و پیام','پاسخ‌گویی و تعامل','نظرسنجی و بازخورد','هدایت درخواست به هسته']},
 eitaa:{mission:'اطلاع‌رسانی، توزیع محتوا و توسعه دسترسی',status:'not-configured',features:['انتشار محتوای مصوب','اطلاعیه و خبر','زمان‌بندی انتشار','ثبت وضعیت تحویل']}
},drafts:[],audit:[]};
let state;
try{state={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')};state.channels={...defaults.channels,...(state.channels||{})};}catch{state=structuredClone(defaults);}
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=document.createElement('style');
style.textContent=`
#asetMsgFab{position:fixed;right:18px;bottom:18px;z-index:9997;border:0;border-radius:16px;padding:12px 16px;background:#1d6f62;color:white;font-weight:800;box-shadow:0 6px 24px #0004;cursor:pointer}
#asetMsgShade{position:fixed;inset:0;z-index:10000;background:#06111dcc;display:none;align-items:center;justify-content:center;padding:14px}
#asetMsgPanel{width:min(980px,100%);max-height:92vh;overflow:auto;background:#f8fafc;color:#172033;border-radius:20px;box-shadow:0 20px 70px #0008;font-family:inherit;direction:rtl}
#asetMsgPanel *{box-sizing:border-box} .am-head{background:#101b2b;color:#fff;padding:18px 22px;border-radius:20px 20px 0 0;display:flex;justify-content:space-between;align-items:center;gap:12px}
.am-body{padding:18px}.am-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
.am-card{background:#fff;border:1px solid #dce3eb;border-radius:14px;padding:15px}.am-card h3{margin:0 0 8px;font-size:16px}.am-muted{color:#667085;font-size:13px;line-height:1.8}
.am-status{display:inline-block;border-radius:20px;padding:4px 9px;background:#fff2d6;color:#815500;font-size:12px;font-weight:700}
.am-field{display:block;margin:10px 0;font-weight:700;font-size:13px}.am-field input,.am-field textarea,.am-field select{display:block;width:100%;margin-top:6px;padding:11px;border:1px solid #ccd5df;border-radius:10px;font:inherit;background:#fff;color:#172033}
.am-field textarea{min-height:110px;resize:vertical}.am-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.am-btn{border:0;border-radius:10px;padding:10px 14px;background:#176d5e;color:#fff;font-weight:700;cursor:pointer}.am-btn.secondary{background:#e8edf2;color:#253246}.am-btn.danger{background:#a83232}
.am-draft{padding:10px;border:1px solid #e1e6ec;border-radius:10px;margin:8px 0;background:#fff}.am-small{font-size:12px;color:#667085}
@media(max-width:600px){#asetMsgPanel{max-height:96vh}.am-body{padding:12px}.am-head{padding:14px}}
`;
document.head.appendChild(style);
const fab=document.createElement('button');fab.id='asetMsgFab';fab.textContent='مرکز پیام‌رسانی';
const shade=document.createElement('div');shade.id='asetMsgShade';
shade.innerHTML=`<section id="asetMsgPanel" role="dialog" aria-modal="true" aria-label="مرکز پیام‌رسانی">
<header class="am-head"><div><strong>ASETOORKOO.Messaging</strong><div class="am-small" style="color:#cbd5e1">نسخه ۹.۲ • معماری Hybrid</div></div><button class="am-btn secondary" id="amClose">بستن ✕</button></header>
<div class="am-body">
<div class="am-grid">
 <article class="am-card"><h3>بله — بازوی تعاملی</h3><span class="am-status" id="amBaleStatus">اتصال پیکربندی نشده</span><p class="am-muted">${esc(state.channels.bale.mission)}</p><ul>${state.channels.bale.features.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></article>
 <article class="am-card"><h3>ایتا — بازوی توزیعی</h3><span class="am-status" id="amEitaaStatus">اتصال پیکربندی نشده</span><p class="am-muted">${esc(state.channels.eitaa.mission)}</p><ul>${state.channels.eitaa.features.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></article>
</div>
<div class="am-card" style="margin-top:12px"><h3>موتور مسیریابی محتوا</h3><p class="am-muted">یک هسته محتوایی مشترک؛ انتخاب مقصد بر اساس نوع محتوا و مأموریت کانال. ذخیره این فرم فقط پیش‌نویس محلی می‌سازد و انتشار واقعی انجام نمی‌دهد.</p>
<label class="am-field">عنوان محتوا<input id="amTitle" maxlength="160" placeholder="عنوان پیام"></label>
<label class="am-field">متن محتوا<textarea id="amText" maxlength="12000" placeholder="متن پیام یا اطلاعیه"></textarea></label>
<label class="am-field">نوع محتوا<select id="amType"><option value="announcement">اطلاعیه / خبر</option><option value="question">پرسش / درخواست پاسخ</option><option value="survey">نظرسنجی / مشارکت</option><option value="service">خدمات / پشتیبانی</option><option value="knowledge">محتوای علمی / آموزشی</option></select></label>
<div class="am-actions"><button class="am-btn" id="amRoute">تشخیص مقصد و ذخیره پیش‌نویس</button><button class="am-btn secondary" id="amExport">خروجی پیش‌نویس‌ها</button></div>
<div id="amRouteResult" class="am-muted" style="margin-top:10px"></div>
</div>
<div class="am-card" style="margin-top:12px"><h3>پیش‌نویس‌های ذخیره‌شده</h3><div id="amDrafts"></div></div>
<div class="am-card" style="margin-top:12px;border-color:#e6c77b;background:#fffaf0"><strong>وضعیت اتصال واقعی</strong><p class="am-muted">هیچ توکن یا کلید API در مرورگر ذخیره نمی‌شود. برای ارسال واقعی، باید سرویس امن سمت سرور، مدیریت اسرار، وب‌هوک، صف ارسال، کنترل تکرار، محدودیت نرخ و ثبت گزارش ساخته و آزمایش شود. تا آن زمان دکمه ارسال واقعی عمداً وجود ندارد.</p></div>
</div></section>`;
document.body.append(fab,shade);
const open=()=>{shade.style.display='flex';renderDrafts();};
const close=()=>shade.style.display='none';
fab.addEventListener('click',open);shade.querySelector('#amClose').addEventListener('click',close);
shade.addEventListener('click',e=>{if(e.target===shade)close();});
function renderDrafts(){
 const box=shade.querySelector('#amDrafts');
 box.innerHTML=state.drafts.length?state.drafts.slice().reverse().map(d=>`<div class="am-draft"><strong>${esc(d.title)}</strong><div class="am-small">${new Date(d.createdAt).toLocaleString('fa-IR')} • مقصد: ${d.targets.map(esc).join('، ')}</div><p>${esc(d.text.slice(0,240))}${d.text.length>240?'…':''}</p><button class="am-btn secondary" data-copy="${esc(d.id)}">کپی متن</button></div>`).join(''):'<p class="am-muted">هنوز پیش‌نویسی ثبت نشده است.</p>';
 box.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>{const d=state.drafts.find(x=>x.id===b.dataset.copy);if(d)navigator.clipboard?.writeText(d.text).then(()=>alert('متن کپی شد.')).catch(()=>alert('کپی خودکار در این مرورگر در دسترس نیست.'));}));
}
shade.querySelector('#amRoute').addEventListener('click',()=>{
 const title=shade.querySelector('#amTitle').value.trim(),text=shade.querySelector('#amText').value.trim(),type=shade.querySelector('#amType').value;
 if(!title||!text){alert('عنوان و متن را وارد کنید.');return;}
 let targets=type==='question'||type==='survey'||type==='service'?['بله']:type==='announcement'?['ایتا','بله (در صورت نیاز به تعامل)']:['ایتا','بله'];
 const d={id:crypto.randomUUID?.()||String(Date.now()),title,text,type,targets,createdAt:new Date().toISOString(),status:'draft'};
 state.drafts.push(d);state.audit.push({event:'draft-created',id:d.id,at:d.createdAt});save();
 shade.querySelector('#amRouteResult').textContent='پیش‌نویس ذخیره شد. مقصد پیشنهادی: '+targets.join('، ')+'. هیچ پیامی ارسال نشده است.';
 renderDrafts();
});
shade.querySelector('#amExport').addEventListener('click',()=>{
 const blob=new Blob([JSON.stringify({version:'9.2',exportedAt:new Date().toISOString(),drafts:state.drafts},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='asetoorkoo-messaging-drafts.json';a.click();URL.revokeObjectURL(a.href);
});
})();