const SWITCH_DIALOG_ID = 'advis-junior-switch';

const SWITCH_DIALOG = `
  <style>
    #advis-junior-switch { --junior-ink:#edf6ff; --junior-muted:#a9bdd3; --junior-accent:#8ce8ff; box-sizing:border-box; width:min(510px,calc(100% - 28px)); max-width:none; max-height:calc(100dvh - 28px); margin:auto; padding:0; overflow:auto; color:var(--junior-ink); font:15px/1.55 system-ui,sans-serif; color-scheme:dark; border:1px solid #376487; border-radius:20px; background:radial-gradient(ellipse at 96% 0%,#153954 0%,transparent 57%),#0a1422; box-shadow:0 30px 100px #000c,0 0 45px #218ad31f,inset 0 1px 0 #e5f7ff20; }
    #advis-junior-switch::backdrop { background:#020711bd; backdrop-filter:blur(7px); }
    #advis-junior-switch[open] { animation:advis-junior-enter .22s cubic-bezier(.2,.7,.2,1) both; }
    #advis-junior-switch * { box-sizing:border-box; }
    #advis-junior-switch .ajs-body { position:relative; padding:clamp(21px,5vw,34px); overflow:hidden; }
    #advis-junior-switch .ajs-grid { position:absolute; z-index:0; inset:0 0 auto 50%; height:194px; pointer-events:none; opacity:.20; background-image:linear-gradient(#7bcaef44 1px,transparent 1px),linear-gradient(90deg,#7bcaef44 1px,transparent 1px); background-size:25px 25px; mask-image:linear-gradient(145deg,transparent 1%,#000 55%,transparent 91%); }
    #advis-junior-switch .ajs-content { position:relative; }
    #advis-junior-switch .ajs-head { display:flex; align-items:center; gap:13px; font:700 11px/1.35 ui-monospace,monospace; letter-spacing:.17em; text-transform:uppercase; color:var(--junior-accent); }
    #advis-junior-switch .ajs-mark { display:grid; width:44px; height:44px; flex:none; place-items:center; border-radius:13px; border:1px solid #5bcdea68; background:#52c8ff14; box-shadow:inset 0 0 16px #54d8fe17; }
    #advis-junior-switch h2 { margin:22px 0 7px; color:var(--junior-ink); font-size:clamp(26px,6vw,36px); line-height:1.1; font-weight:650; letter-spacing:-.045em; }
    #advis-junior-switch .ajs-description { margin:0; color:var(--junior-muted); }
    #advis-junior-switch .ajs-notice { display:grid; gap:3px; margin:23px 0 25px; border:1px solid #8cd8ff26; border-left:2px solid #eabb76; border-radius:10px; padding:11px 14px; background:#658ba410; color:var(--junior-muted); font-size:13px; }
    #advis-junior-switch strong { color:#f7d09a; font:700 10px/1.4 ui-monospace,monospace; letter-spacing:.12em; text-transform:uppercase; }
    #advis-junior-switch .ajs-actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:10px; margin:0; }
    #advis-junior-switch button { min-height:44px; padding:9px 15px; border-radius:9px; border:1px solid #355271; color:var(--junior-ink); background:#152639; cursor:pointer; font:650 13px/1.25 system-ui,sans-serif; transition:background .16s,border-color .16s; }
    #advis-junior-switch button:hover { background:#233e55; border-color:#65a4cf; }
    #advis-junior-switch button[value="junior"] { color:#051b2a; background:#8ce8ff; border-color:#b6f0ff; }
    #advis-junior-switch button[value="junior"]:hover { background:#b7f3ff; }
    #advis-junior-switch button:focus-visible { outline:2px solid #e2f7ff; outline-offset:3px; }
    @keyframes advis-junior-enter { from { opacity:0; transform:translateY(9px) scale(.98); } to { opacity:1; transform:none; } }
    @media (max-width:420px) { #advis-junior-switch .ajs-actions > button { flex:1 1 115px; } }
    @media (prefers-reduced-motion:reduce) { #advis-junior-switch[open], #advis-junior-switch button { animation:none; transition:none; } }
  </style>
  <div class="ajs-body">
    <div class="ajs-grid" aria-hidden="true"></div>
    <div class="ajs-content">
      <div class="ajs-head">
        <span class="ajs-mark" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z"/><path d="m4 7 8 5 8-5m-8 5v9.5"/><circle cx="12" cy="12" r="2" fill="#8ce8ff" stroke="none"/></svg></span>
        ADVIS / Mode transition
      </div>
      <h2 id="advis-junior-switch-title">Enter ADVIS Junior?</h2>
      <p class="ajs-description" id="advis-junior-switch-description">The advanced workspace will close and its microphone will turn off.</p>
      <div class="ajs-notice" id="advis-junior-switch-notice"><strong>Before you switch</strong><span>Save any unfinished models first.</span></div>
      <form method="dialog" class="ajs-actions">
        <button type="submit" value="stay" autofocus>Stay here</button>
        <button type="submit" value="junior">Open Junior <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" style="vertical-align:-2px;margin-left:3px" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 9.5 9 3M4 3h5v5"/></svg></button>
      </form>
    </div>
  </div>`;

export function openJunior(): void {
  if (document.getElementById(SWITCH_DIALOG_ID)) return;

  // Junior runs in a separate document mode, never over an active adult workspace.
  const launcher = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = SWITCH_DIALOG_ID;
  dialog.setAttribute('aria-labelledby', 'advis-junior-switch-title');
  dialog.setAttribute('aria-describedby', 'advis-junior-switch-description advis-junior-switch-notice');
  dialog.innerHTML = SWITCH_DIALOG;
  dialog.addEventListener('close', () => {
    const confirmed = dialog.returnValue === 'junior';
    dialog.remove();
    if (!confirmed) {
      if (launcher instanceof HTMLElement && launcher.isConnected) launcher.focus({ preventScroll: true });
      return;
    }
    try { window.localStorage.setItem('advis_wake_word_enabled','false'); } catch {}
    window.speechSynthesis?.cancel();
    const url = new URL(window.location.href);
    url.searchParams.set('junior','1');
    window.location.replace(url.href);
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
}
