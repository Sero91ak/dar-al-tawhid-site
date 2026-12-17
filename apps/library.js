const picker = document.querySelector('.picker');
const platform = document.querySelector('#platform');
const notice = document.querySelector('#notice');
const kids = document.querySelector('#kids');
const jump = document.querySelector('a[href="#kids"]');

function selectDevice() {
  const device = platform.value;
  document.querySelectorAll('[data-os]').forEach(link => {
    link.hidden = device !== 'all' && link.dataset.os !== device;
  });
  kids.hidden = jump.hidden = device === 'tv' || device === 'watch';
  notice.textContent = kids.hidden
    ? 'Für dieses Gerät findest du hier DĀR AL TAWḤĪD. Für Kids wähle iPhone, iPad oder Android.'
    : '';
}
picker.hidden = false;
if (/Android/i.test(navigator.userAgent)) platform.value = 'android';
else if (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) platform.value = 'ios';
platform.addEventListener('change', selectDevice);
window.addEventListener('pageshow', selectDevice);
selectDevice();
