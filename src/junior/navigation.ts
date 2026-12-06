export function openJunior(): void {
  // Junior runs in a separate document mode, never over an active adult workspace.
  if (!window.confirm('Open ADVIS Junior? Save any unfinished models first. The advanced workspace will close and its microphone will turn off.')) return;
  try { window.localStorage.setItem('advis_wake_word_enabled','false'); } catch {}
  window.speechSynthesis?.cancel();
  const url = new URL(window.location.href);
  url.searchParams.set('junior','1');
  window.location.replace(url.href);
}
