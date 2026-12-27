// الشريط العلوي ومحتوى الصفحات والتذييل
const S = window.SITE,
  $ = (s) => document.querySelector(s),
  id = document.body.dataset.unit;
const links = S.units
  .map((u) => `<a href="${u.id}.html" ${u.id === id ? 'aria-current="page"' : ''}>${u.name}</a>`)
  .join('');
$('header').innerHTML =
  `<a class="brand" href="index.html"><img src="assets/img/logo.png" alt="شعار الفوج"><span>${S.name}<small>${S.org}</small></span></a><button aria-expanded="false">الأقسام</button><nav>${links}<a href="index.html#contact">تواصل معنا</a></nav>`;
const b = $('header button');
b.onclick = () => b.setAttribute('aria-expanded', $('nav').classList.toggle('open'));
const u = S.units.find((x) => x.id === id);
if (u) {
  document.title = `${u.name} | ${S.name}`;
  document.body.style.setProperty('--unit', u.color);
  $('main').innerHTML =
    `<section class="hero"><h1>${u.name}</h1><p>${u.motto}. ${u.about}</p></section><section><h2>أنشطتنا</h2><div class="acts">${u.activities.map((a) => `<article><img src="${a.image}" alt=""><h3>${a.title}</h3><p>${a.text}</p></article>`).join('')}</div></section>`;
} else {
  $('main').innerHTML =
    `<section class="hero home"><div><h1>${S.name}</h1><p class="motto">${S.motto}</p><p>${S.org}، ${S.place}</p><a class="btn" href="#units">تعرّف على أقسامنا</a></div><img src="assets/img/logo.png" alt="شعار الفوج"></section><section><h2>من نحن</h2><p>${S.about}</p></section><section id="units"><h2>الأقسام الكشفية</h2><div class="units">${S.units.map((x) => `<a style="--unit:${x.color}" href="${x.id}.html"><strong>${x.name}</strong><span>${x.about}</span></a>`).join('')}</div></section>`;
}
$('footer').innerHTML =
  `<h2 id="contact">تواصل معنا</h2><p><a href="https://mail.google.com/mail/?view=cm&to=${S.email}" target="_blank" rel="noopener">${S.email}</a></p><div class="social">${Object.entries(
    S.social,
  )
    .map(
      ([n, h]) =>
        `<a href="${h}" rel="noopener" ${h !== '#' ? 'target="_blank"' : ''}><i>${{ فيسبوك: 'f', يوتيوب: '▶', 'تيك توك': '♪', إنستغرام: '◎', GitHub: '&lt;/&gt;' }[n] || '•'}</i>${n}</a>`,
    )
    .join('')}</div><small>${S.name}، ${S.place}</small>`;
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

