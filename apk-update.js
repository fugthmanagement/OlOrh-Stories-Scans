// An app update is a new signed Android APK, never new JavaScript loaded by WebView.
// The origin-constrained native bridge checks fixed official GitHub metadata; regular
// browsers simply open the release listing. No profile or local drafts leave the app.
const RELEASES_URL = 'https://github.com/fugthmanagement/OlOrh-Stories-Scans/releases';
let inFlight = null;
let serial = 0;

export function checkApkUpdate(onStatus = () => {}, options = {}) {
  const bridge = options.bridge ?? globalThis.OlOrhApkUpdate;
  const notify = (text) => { try { onStatus(text); } catch {} };
  if (inFlight) { notify('An APK update check is already running.'); return inFlight; }
  if (!bridge?.postMessage) {
    const open = options.open ?? ((url) => globalThis.open(url, '_blank', 'noopener,noreferrer'));
    const message = 'Opened the official GitHub releases. Download the most recent Android APK there.';
    try { open(RELEASES_URL); notify(message); return Promise.resolve({ok:true,message}); }
    catch { const msg = 'Could not open GitHub releases. Try again online.'; notify(msg); return Promise.resolve({ok:false,message:msg}); }
  }
  notify('Checking GitHub for a signed Android app update…');
  const id = 'apk-'+Date.now()+'-'+(++serial);
  inFlight = new Promise(resolve => {
    let timer;
    const complete = result => {
      clearTimeout(timer);
      try { bridge.onmessage = null; } catch {}
      notify(result.message);
      resolve(result);
    };
    timer = setTimeout(() => complete({ok:false,message:'APK update check timed out. Your offline app is unchanged.'}), options.timeout ?? 65000);
    bridge.onmessage = event => {
      try {
        const result = JSON.parse(event.data);
        if (result.id !== id || typeof result.ok !== 'boolean' || typeof result.message !== 'string') return;
        // Only plain status metadata is displayed by the Settings page, not instructions or HTML.
        complete(result);
      } catch {}
    };
    try { bridge.postMessage(JSON.stringify({id,operation:'check'})); }
    catch { complete({ok:false,message:'Could not reach the Android update checker. Your offline app is unchanged.'}); }
  }).finally(() => { inFlight = null; });
  return inFlight;
}
