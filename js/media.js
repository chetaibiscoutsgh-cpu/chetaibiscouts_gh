// الصور (Google Drive) والفيديوهات (YouTube) بلصق الروابط
const Media = {
  driveId: (link) => (/drive\.google\.com\/(?:file\/d\/|(?:open|uc)\?(?:[^#]*&)?id=)([\w-]{20,})/.exec(link) || [])[1],
  youtubeId: (link) => (/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/.exec(link) || [])[1],
  image: (id) => `https://lh3.googleusercontent.com/d/${id}=w1600`,
  imageFromLink(link) {
    const id = Media.driveId(link);
    if (!id) throw new Error('رابط Google Drive غير صحيح: ' + link);
    return Media.image(id);
  },
  async load(admin) {
    try {
      if (admin) return (await GH.readJson('data/media.json')).data;
      return await (await fetch('data/media.json', { cache: 'no-store' })).json();
    } catch (e) {
      console.warn(e);
      return { group: '', photos: [], videos: [] };
    }
  },
  apply(m) {
    S.photos = m.photos.map((p) => ({ ...p, url: Media.image(p.driveId) }));
    S.videos = m.videos;
    if (m.group && !u) $('.hero').style.backgroundImage = `linear-gradient(#0006,#0006),url("${Media.image(m.group)}")`;
  },
  // لوحة المدير
  panel(m) {
    const options = [{ id: 'home', name: 'عام (الفوج)' }, ...S.units]
      .map((x) => `<option value="${x.id}" ${x.id === page ? 'selected' : ''}>${x.name}</option>`)
      .join('');
    const rows = [
      ...m.photos.filter((p) => !u || p.unit === page).map((p) => ['photos', p.id, 'صورة: ' + p.title]),
      ...(u ? [] : m.videos.map((v) => ['videos', v.id, 'فيديو: ' + v.title])),
    ];
    $('#news').insertAdjacentHTML('beforebegin', `<section id="media"><h2>إدارة الصور والفيديو</h2>
      <form class="panel" data-type="photos"><h3>إضافة صور من Drive</h3><select name="unit">${options}</select>
        <input name="title" placeholder="عنوان الصور" required><textarea name="links" rows="4" dir="ltr" placeholder="رابط مشاركة في كل سطر" required></textarea><button class="btn">إضافة الصور</button></form>
      ${u ? '' : `<form class="panel" data-type="videos"><h3>إضافة فيديو من YouTube</h3><input name="title" placeholder="عنوان الفيديو" required><input name="links" dir="ltr" placeholder="رابط الفيديو" required><button class="btn">إضافة الفيديو</button></form>
      <form class="panel" data-type="group"><h3>الصورة الجماعية</h3><input name="links" dir="ltr" placeholder="رابط Drive" required><button class="btn">تغيير الصورة</button></form>`}
      <p role="status"></p>${rows.map(([t, id, name]) => `<p>${esc(name)} <button data-type="${t}" data-id="${esc(id)}">حذف</button></p>`).join('')}</section>`);

    const status = $('#media [role=status]');
    const save = async (change) => {
      status.textContent = 'جاري الحفظ...';
      await GH.saveJson('data/media.json', (all) => (change(all), all), 'تحديث الوسائط');
      status.textContent = 'تم الحفظ، جاري تحديث الصفحة...';
      location.reload();
    };
    $('#media').onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target.elements;
      const type = e.target.dataset.type;
      const links = f.links.value.split('\n').map((x) => x.trim()).filter(Boolean);
      try {
        const ids = links.map((link) => {
          const id = type === 'videos' ? Media.youtubeId(link) : Media.driveId(link);
          if (!id) throw new Error('رابط غير صحيح: ' + link);
          return id;
        });
        await save((all) => {
          if (type === 'group') all.group = ids[0];
          else {
            const items = ids.map((id, i) => type === 'videos'
              ? { id: `${Date.now()}-${i}`, title: f.title.value.trim(), youtubeId: id }
              : { id: `${Date.now()}-${i}`, title: f.title.value.trim(), unit: f.unit.value, driveId: id });
            all[type].unshift(...items);
          }
        });
      } catch (err) {
        status.textContent = err.message;
      }
    };
    $('#media').onclick = async (e) => {
      const { id, type } = e.target.dataset;
      if (!id || !confirm('حذف من الموقع؟')) return;
      try {
        await save((all) => (all[type] = all[type].filter((x) => x.id !== id)));
      } catch (err) {
        status.textContent = err.message;
      }
    };
  },
};
