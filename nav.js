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
    '      <li><a href="guides.html" data-page="guides">Guides</a></li>',
    '      <li><a href="forever.html" data-page="forever">Forever</a></li>',
    '    </ul>',
    '    <button type="button" class="hamburger" id="hamburger" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobileMenu">&#9776;</button>',
    '  </div>',
    '  <div class="brand-bar"></div>',
    '  <ul class="mobile-menu" id="mobileMenu">',
    '    <li><a href="index.html" data-page="index">Home</a></li>',
    '    <li><a href="guides.html" data-page="guides">Guides</a></li>',
    '    <li><a href="forever.html" data-page="forever">Forever</a></li>',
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
