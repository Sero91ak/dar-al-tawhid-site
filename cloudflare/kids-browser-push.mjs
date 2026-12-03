const HOST = 'kids.dar-al-tawhid.de';
const MAIN = 'https://dar-al-tawhid.de';
const allowed = new Map([
  ['/kids/push', ['index.html', 'text/html; charset=utf-8']],
  ['/kids-push/kids-browser-push.mjs', ['kids-browser-push.mjs', 'text/javascript; charset=utf-8']],
  ['/kids-push/setup.mjs', ['setup.mjs', 'text/javascript; charset=utf-8']],
  ['/kids-push/onesignal/OneSignalSDKWorker.js', ['OneSignalSDKWorker.js', 'text/javascript; charset=utf-8']]
]);
export async function kidsBrowserPushRoute(request, env) {
  const url = new URL(request.url);
  if (url.hostname !== HOST) return url.pathname.startsWith('/push/onesignal/kids/') ? new Response(null,{status:404}) : null;
  const headers = new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    'X-Frame-Options':'DENY','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'});
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers});
  if (url.protocol !== 'https:') return Response.redirect('https://' + HOST + url.pathname, 308);
  if (url.pathname === '/kids-push/ready') {
    headers.set('Access-Control-Allow-Origin', MAIN);
    headers.set('Content-Type','text/plain; charset=utf-8');
    return new Response(request.method==='HEAD' ? null : 'kids-browser-push-v1',{headers});
  }
  const asset = allowed.get(url.pathname);
  if (!asset) return new Response(null,{status:404,headers});
  const result = await env.ASSETS.fetch(new Request(url.origin + '/push/onesignal/kids/' + asset[0], {
    method: request.method, redirect:'follow'
  }));
  if (!result.ok) return new Response(null,{status:404,headers});
  headers.set('Content-Type',asset[1]);
  return new Response(request.method==='HEAD' ? null : result.body,{headers});
}
