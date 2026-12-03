import { createKidsBrowserPush, eligible } from './kids-browser-push.mjs';
const config = Object.freeze({approved:true, origin:'https://kids.dar-al-tawhid.de', appId:'f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766'});
const prepare = document.querySelector('#prepare'), enable = document.querySelector('#enable');
const disable = document.querySelector('#disable'), note = document.querySelector('#status');
const status = s => {note.textContent=s;};
let parent = false;
if (eligible({env:window, config, parentOpen:true})) prepare.disabled=false;
else status('Dieser Browser unterstützt die Freigabe hier nicht.');
const flow = createKidsBrowserPush({env:window,config,parentIsOpen:()=>parent});
prepare.onclick = async () => {
  parent=true; prepare.disabled=true; status('Browser-Freigabe wird vorbereitet.');
  try {
    if ((await flow.prepare()).status!=='ready') throw new Error();
    prepare.hidden=true; enable.hidden=false; disable.hidden=false;
    const value=flow.status().status;
    if (value==='subscribed') {enable.hidden=true;status('Dieser Browser ist für Mitteilungen registriert.');}
    else if (value==='denied') {enable.hidden=true;status('Die Erlaubnis ist im Browser blockiert. Du kannst sie in den Website-Einstellungen ändern.');}
    else status('Tippe auf „Benachrichtigungen erlauben“ und bestätige im Browser.');
  } catch {prepare.disabled=false;status('Die Freigabe ist gerade nicht verfügbar. Bitte versuche es später erneut.');}
};
enable.onclick = async () => {
  enable.disabled=true; disable.disabled=true;
  try {
    const value=(await flow.enable()).status;
    if (value==='subscribed') {enable.hidden=true;status('Dieser Browser ist für Mitteilungen registriert.');}
    else if (value==='denied' || Notification.permission==='denied') {enable.hidden=true;status('Die Erlaubnis ist im Browser blockiert. Du kannst sie in den Website-Einstellungen ändern.');}
    else status('Die Registrierung ist noch nicht bestätigt.');
  } catch {status('Die Registrierung ist fehlgeschlagen.');}
  finally {enable.disabled=false;disable.disabled=false;}
};
disable.onclick = async () => {
  disable.disabled=true; enable.disabled=true;
  try {
    if ((await flow.disable()).status!=='off') throw new Error();
    disable.hidden=true; enable.hidden=true; prepare.hidden=false; prepare.disabled=false;
    status('Browser-Mitteilungen sind deaktiviert. Die Browser-Erlaubnis kannst du auch in den Website-Einstellungen entfernen.');
  } catch {status('Die Deaktivierung konnte nicht bestätigt werden.');}
  finally {disable.disabled=false;enable.disabled=false;}
};
