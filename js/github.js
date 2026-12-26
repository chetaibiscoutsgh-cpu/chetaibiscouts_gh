// الاتصال بمستودع GitHub (القراءة والنشر)
const GH = {
  // يُستنتج من رابط GitHub Pages: username.github.io/repo
  repo() {
    const owner = location.hostname.split('.')[0];
    const first = location.pathname.split('/')[1];
    const name = first && !first.endsWith('.html') ? first : location.hostname;
    return sessionStorage.getItem('repo') || (location.hostname.endsWith('github.io') ? `${owner}/${name}` : '');
  },
  token: () => sessionStorage.getItem('token'),
  async call(path, options = {}) {
    const r = await fetch(`https://api.github.com/repos/${GH.repo()}${path}`, {
      cache: 'no-store',
      ...options,
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${GH.token()}` },
    });
    if (!r.ok) throw new Error(`خطأ من GitHub (${r.status}). تحقق من المفتاح واسم المستودع، ثم أعد تحميل الصفحة.`);
    return r.json();
  },
  async readJson(path) {
    const f = await GH.call('/contents/' + path);
    const bytes = Uint8Array.from(atob(f.content.replace(/\n/g, '')), (c) => c.charCodeAt(0));
    return { data: JSON.parse(new TextDecoder().decode(bytes)), sha: f.sha };
  },
  readPosts: async () => ({ posts: (await GH.readJson('data/posts.json')).data }),
  put: (path, content, message, sha) =>
    GH.call('/contents/' + path, { method: 'PUT', body: JSON.stringify({ message, content, sha }) }),
  // change: دالة تعدل محتوى الملف
  async saveJson(path, change, message) {
    const { data, sha } = await GH.readJson(path);
    const bytes = new TextEncoder().encode(JSON.stringify(change(data), null, 2));
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    await GH.put(path, btoa(bin), message, sha);
  },
  savePosts: (change, message) => GH.saveJson('data/posts.json', change, message),
};
