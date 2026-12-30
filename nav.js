// Shared navigation — injected into every page
(function () {
  const NAV_HTML = [
    '<nav id="navbar">',
    '  <div class="nav-inner">',
    '    <a class="nav-logo" href="index.html">',
    '      <img src="logo-small.webp" alt="" class="nav-logo-img" width="64" height="64" />',
    '      <span style="white-space:nowrap"><span style="color:var(--purple)">Passive</span><span style="color:#F4B800">Aggressive</span></span>',
    '    </a>',
    '    <ul class="nav-links">',
    '      <li><a href="index.html" data-page="index">Home</a></li>',
    '      <li><a href="roster.html" data-page="roster">Roster</a></li>',
    '      <li><a href="raids.html" data-page="raids">Mythic+</a></li>',
    '      <li><a href="signups.html" data-page="signups">Raids</a></li>',
    '      <li style="display:none"><a href="raid.html" data-page="raid">Raid</a></li>',
    '      <li><a href="guides.html" data-page="guides">Guides</a></li>',
    '      <li><a href="forever.html" data-page="forever">Forever</a></li>',
    '      <li style="display:none"><a href="news.html" data-page="news">News</a></li>',
    '      <li><a href="about.html" data-page="about">About</a></li>',
    '      <li><a href="rules.html" data-page="rules">Rules</a></li>',
    '      <li><a href="https://discord.gg/Dvw5UAqQgC" class="btn-discord" target="_blank" rel="noopener">Discord</a></li>',
    '      <li><a href="apply.html" class="btn-apply" data-page="apply">Apply Now</a></li>',
    '    </ul>',
    '    <button type="button" class="hamburger" id="hamburger" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobileMenu">&#9776;</button>',
    '  </div>',
    '  <div class="brand-bar"></div>',
    '  <ul class="mobile-menu" id="mobileMenu">',
    '    <li><a href="index.html" data-page="index">Home</a></li>',
    '    <li><a href="roster.html" data-page="roster">Roster</a></li>',
    '    <li><a href="raids.html" data-page="raids">Mythic+</a></li>',
    '    <li><a href="signups.html" data-page="signups">Raids</a></li>',
    '    <li style="display:none"><a href="raid.html" data-page="raid">Raid</a></li>',
    '    <li><a href="guides.html" data-page="guides">Guides</a></li>',
    '    <li><a href="forever.html" data-page="forever">Forever</a></li>',
    '    <li style="display:none"><a href="news.html" data-page="news">News</a></li>',
    '    <li><a href="about.html" data-page="about">About</a></li>',
    '    <li><a href="rules.html" data-page="rules">Rules</a></li>',
    '    <li><a href="https://discord.gg/Dvw5UAqQgC" target="_blank" rel="noopener">Discord</a></li>',
    '    <li><a href="apply.html" data-page="apply">Apply Now</a></li>',
    '  </ul>',
    '</nav>',
  ].join('\n');

  document.body.insertAdjacentHTML('afterbegin', NAV_HTML);

  // Highlight the active page link
  var page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  if (page.startsWith('mplus-') || page.startsWith('raid-')) page = 'guides';
  if (page.startsWith('forever-')) page = 'forever';
  document.querySelectorAll('#navbar [data-page]').forEach(function(a) {
    if (a.dataset.page === page) { a.classList.add('nav-active'); a.setAttribute('aria-current', 'page'); }
  });
})();
