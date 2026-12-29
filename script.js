const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('open');
}
toggle.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
  navigation.classList.toggle('open', !expanded);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
window.matchMedia('(min-width: 1001px)').addEventListener('change', closeMenu);

// Local previews follow the saved page's modification date. Published pages
// use the date stamped from Git history by the GitHub Pages workflow.
const isLocalPreview = window.location.protocol === 'file:' ||
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

if (isLocalPreview) {
  const lastModified = new Date(document.lastModified);
  const footerDate = document.querySelector('.footer-updated time');

  if (footerDate && !Number.isNaN(lastModified.getTime())) {
    const options = { timeZone: 'Asia/Taipei' };
    const parts = new Intl.DateTimeFormat('en-US', {
      ...options, year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(lastModified);
    const part = type => parts.find(value => value.type === type).value;

    footerDate.dateTime = `${part('year')}-${part('month')}-${part('day')}`;
    footerDate.textContent = new Intl.DateTimeFormat('en-US', {
      ...options, year: 'numeric', month: 'long', day: 'numeric',
    }).format(lastModified);
  }
}

(function () {
  const masthead = document.querySelector('.masthead');
  const navWrap = document.querySelector('.masthead .nav-wrap');
  const logo = document.querySelector('.masthead .site-logo');
  const nav = document.getElementById('navigation');
  const toggle = document.querySelector('.menu-toggle');
  if (!masthead || !navWrap || !logo || !nav) return;

  function checkNavCollision() {
// 先切回桌面橫排模式量測
masthead.classList.remove('is-collapsed');

const wrapStyle = getComputedStyle(navWrap);
const paddingX = parseFloat(wrapStyle.paddingLeft) + parseFloat(wrapStyle.paddingRight);
const availableWidth = navWrap.clientWidth - paddingX;

// 精準加總每個選單項目（a 與 .nav-disabled）的真實寬度 + 彼此的 gap
const navStyle = getComputedStyle(nav);
const navGap = parseFloat(navStyle.gap) || 0;
const items = Array.from(nav.children);
const itemsWidth = items.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0)
  + Math.max(0, items.length - 1) * navGap;

// 總需求寬度 = Logo 真實寬度 + 選單項目總寬度 + 24px 安全距離
const requiredWidth = logo.getBoundingClientRect().width + itemsWidth + 24;

if (requiredWidth > availableWidth) {
  masthead.classList.add('is-collapsed');
} else {
  masthead.classList.remove('is-collapsed');
  nav.classList.remove('open');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
}
}

  // 視窗縮放、頁面載入與字體載入完畢時自動檢查
  window.addEventListener('resize', checkNavCollision);
  window.addEventListener('load', checkNavCollision);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(checkNavCollision);
  }
  checkNavCollision();
})();