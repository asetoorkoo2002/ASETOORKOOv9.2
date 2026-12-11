(() => {
  const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && isSecure) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(console.error));
  }
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); installPrompt = event;
    const btn = document.getElementById('asetoorkooInstallBtn');
    if (btn) btn.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    const btn = document.getElementById('asetoorkooInstallBtn');
    if (btn) { btn.hidden = true; btn.textContent = 'نصب شد'; }
  });
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.createElement('button');
    btn.id = 'asetoorkooInstallBtn'; btn.type = 'button'; btn.textContent = 'نصب برنامه';
    btn.hidden = true;
    Object.assign(btn.style,{position:'fixed',bottom:'18px',left:'18px',zIndex:'9998',padding:'11px 16px',border:0,borderRadius:'14px',background:'#167b65',color:'#fff',fontWeight:'700',boxShadow:'0 5px 22px #0004',cursor:'pointer'});
    btn.addEventListener('click', async () => {
      if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; installPrompt=null; btn.hidden=true; }
      else alert('برای نصب: منوی مرورگر را باز کنید و گزینه Install app / Add to Home Screen را انتخاب کنید. نصب PWA به HTTPS یا localhost نیاز دارد.');
    });
    document.body.appendChild(btn);
    if (isSecure && !window.matchMedia('(display-mode: standalone)').matches) btn.hidden = false;
  });
})();