// عرض المقالات ولوحة النشر
const page = u ? u.id : 'home';
function esc(t) {
  return String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
async function start() {
  let posts = [];
  const me = GH.token() ? sessionStorage.getItem('user') : null;
  const admin = me === 'admin';
  const canEdit = (unit) => admin || me === unit;
  try {
    posts = me ? (await GH.readPosts()).posts : await (await fetch('data/posts.json', { cache: 'no-store' })).json();
  } catch (e) {
    console.warn(e);
    if (me) alert(e.message);
  }
  const media = await Media.load(Boolean(me));
  Media.apply(media);
  S.photos.unshift(...posts.filter((p) => p.image).map((p) => ({ title: p.title, unit: p.unit, url: p.image })));
  gallery();

  const mine = posts.filter((p) => page === 'home' || p.unit === page);
  const card = (p) => `<article class="post"><h3>${esc(p.title)}</h3><small>${esc(p.date)}</small>
    ${p.image ? `<img src="${esc(p.image)}" alt="">` : ''}<p>${esc(p.body)}</p>
    ${canEdit(p.unit) ? `<button data-edit="${esc(p.id)}">تعديل</button> <button data-del="${esc(p.id)}">حذف</button>` : ''}</article>`;
  $('.hero').insertAdjacentHTML('afterend', `<section id="news"><h2>المقالات والأخبار</h2><div id="editor"></div>${mine.map(card).join('') || '<p>لا توجد مقالات بعد.</p>'}</section>`);
  $('footer').insertAdjacentHTML('beforeend', me ? `<p><button id="logout">خروج (${esc(me)})</button> ${admin ? '<a href="users.html">المستخدمون</a>' : ''}</p>` : '<p><a href="login.html">دخول القادة</a></p>');
  if (!me) return;
  if (admin) Media.panel(media);

  $('#logout').onclick = () => {
    sessionStorage.clear();
    location.reload();
  };
  // القائد يرى لوحة النشر في صفحة قسمه فقط
  if (!canEdit(page)) {
    $('#logout').onclick = () => { sessionStorage.clear(); location.reload(); };
    return;
  }
  const options = [{ id: 'home', name: 'الصفحة الرئيسية' }, ...S.units]
    .filter((x) => canEdit(x.id))
    .map((x) => `<option value="${x.id}" ${x.id === page ? 'selected' : ''}>${x.name}</option>`)
    .join('');
  $('#editor').innerHTML = `<form class="panel"><select name="unit">${options}</select>
    <input name="title" placeholder="العنوان" required><textarea name="body" placeholder="نص المقال" rows="6"></textarea>
    <input name="image" dir="ltr" placeholder="رابط صورة من Drive (اختياري)">
    <button class="btn">نشر</button><p role="status"></p></form>`;
  const form = $('#editor form');
  const status = form.querySelector('[role=status]');
  let editing = null;

  form.onsubmit = async (e) => {
    e.preventDefault();
    const button = form.querySelector('.btn');
    button.disabled = true;
    status.textContent = 'جاري النشر...';
    try {
      const link = form.elements.image.value.trim();
      const image = link ? Media.imageFromLink(link) : editing?.image;
      const post = {
        id: editing?.id || String(Date.now()),
        date: editing?.date || new Date().toISOString().slice(0, 10),
        unit: form.elements.unit.value,
        title: form.elements.title.value.trim(),
        body: form.elements.body.value,
        image,
      };
      await GH.savePosts((all) => (editing ? all.map((p) => (p.id === post.id ? post : p)) : [post, ...all]), 'نشر مقال');
      status.textContent = 'تم الحفظ. يظهر للزوار بعد دقيقة أو دقيقتين.';
      form.reset();
      editing = null;
    } catch (err) {
      status.textContent = err.message;
    }
    button.disabled = false;
  };

  $('#news').addEventListener('click', async (e) => {
    const { edit, del } = e.target.dataset;
    if (edit) {
      editing = posts.find((p) => p.id === edit);
      form.elements.unit.value = editing.unit;
      form.elements.title.value = editing.title;
      form.elements.body.value = editing.body;
      form.scrollIntoView();
    }
    if (del && confirm('حذف المقال؟')) {
      try {
        await GH.savePosts((all) => all.filter((p) => p.id !== del), 'حذف مقال');
        e.target.closest('.post').remove();
      } catch (err) {
        alert(err.message);
      }
    }
  });
}
start();
