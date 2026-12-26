// معرض الصور ومكتبة الفيديو
function gallery() {
  const list = S.photos.filter((p) => !u || p.unit === u.id);
  const src = (p) =>
    p.url
      ? p.url
      : p.driveId
        ? `https://lh3.googleusercontent.com/d/${p.driveId}`
        : `assets/img/${p.unit}.svg`;
  let f = 'all',
    n = 6;
  $('main').insertAdjacentHTML(
    'beforeend',
    `<section id="photos"><h2>معرض الصور</h2><div class="filters"></div><div class="gal"></div><button class="btn more">عرض المزيد</button></section>` +
      (u
        ? ''
        : `<section id="videos"><h2>مكتبة الفيديو</h2><div class="acts">${S.videos.map((v) => `<a class="video" href="${v.youtubeId ? 'https://youtu.be/' + v.youtubeId : '#videos'}" ${v.youtubeId ? 'target="_blank" rel="noopener"' : ''}><span ${v.youtubeId ? `style="background-image:url(https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg)"` : ''}>▶</span><h3>${esc(v.title)}</h3></a>`).join('') || '<p>ستنشر الفيديوهات قريبا.</p>'}</div>${S.archive !== '#' ? `<a class="btn" href="${S.archive}" target="_blank" rel="noopener">فتح أرشيف الصور الكامل</a>` : ''}</section>`),
  );
  document.body.insertAdjacentHTML(
    'beforeend',
    '<dialog><img alt=""><p></p><form method="dialog"><button class="btn">إغلاق</button></form></dialog>',
  );
  const d = $('dialog');
  d.onclick = (e) => {
    if (e.target === d) d.close();
  };
  const draw = () => {
    const l = list.filter((p) => f === 'all' || p.unit === f);
    $('.gal').innerHTML =
      l
        .slice(0, n)
        .map(
          (p) =>
            `<button><img src="${esc(src(p))}" alt="${esc(p.title)}" loading="lazy"><span>${esc(p.title)}</span></button>`,
        )
        .join('') || '<p>ستنشر صور هذا القسم قريبا.</p>';
    $('.more').hidden = n >= l.length;
    document.querySelectorAll('.gal button').forEach(
      (b) =>
        (b.onclick = () => {
          const i = b.querySelector('img');
          d.querySelector('img').src = i.src;
          d.querySelector('p').textContent = i.alt;
          d.showModal();
        }),
    );
  };
  if (!u) {
    const ids = ['all', ...new Set(list.map((p) => p.unit))];
    $('.filters').innerHTML = ids
      .map(
        (i) =>
          `<button data-f="${i}" aria-pressed="${i === 'all'}">${i === 'all' ? 'الكل' : S.units.find((x) => x.id === i)?.name || 'الفوج'}</button>`,
      )
      .join('');
    $('.filters').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      f = b.dataset.f;
      n = 6;
      [...$('.filters').children].forEach((c) => c.setAttribute('aria-pressed', c === b));
      draw();
    };
  }
  $('.more').onclick = () => {
    n += 6;
    draw();
  };
  draw();
}
