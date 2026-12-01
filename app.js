let all = [], cat = 'الكل';

const categories = [
  'الكل', 'أدوات', 'ألعاب', 'تعليم',
  'اجتماعي', 'تصميم', 'موسيقى', 'أخرى'
];

async function load() {
  try {
    all = await fetch('/api/apps').then(r => r.json());
  } catch {
    all = [];
  }

  document.getElementById('appCount').textContent = all.length;
  renderCats();
  render();
}

function renderCats() {
  document.getElementById('cats').innerHTML = categories.map(c =>
    `<button class="${cat === c ? 'active' : ''}"
    onclick="cat='${c}';renderCats();render()">${c}</button>`
  ).join('');
}

function render() {
  let q = (document.getElementById('search').value || '').toLowerCase();

  let filtered = all.filter(a =>
    (cat === 'الكل' || a.category === cat) &&
    (`${a.name} ${a.category} ${a.description}`).toLowerCase().includes(q)
  );

  document.getElementById('resultCount').textContent = filtered.length + ' نتيجة';

  document.getElementById('apps').innerHTML = filtered.length
    ? filtered.map(a => `
      <article class="card">
        ${a.icon
          ? `<img src="${a.icon}" alt="">`
          : `<div class="appPlaceholder">▶</div>`}

        <h3>${esc(a.name)}</h3>

        <div class="meta">
          ${esc(a.category)} · ${esc(a.version || '1.0')}
          · ${a.downloads || 0} تنزيل
        </div>

        <p>${esc(a.description)}</p>

        <div class="actions">
          <button class="secondary" onclick="details('${a.id}')">
            التفاصيل
          </button>

          ${a.apk || a.downloadUrl
            ? `<button onclick="downloadApp('${a.id}')">تحميل</button>`
            : `<button disabled>قريبًا</button>`}
        </div>
      </article>
    `).join('')
    : '<p>لا توجد نتائج. جرّب بحثًا آخر أو أضف التطبيقات من لوحة الإدارة.</p>';

  renderManage();
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function details(id) {
  let a = all.find(x => x.id === id);
  if (!a) return;

  document.getElementById('modalContent').innerHTML = `
    ${a.icon
      ? `<img src="${a.icon}">`
      : `<div class="appPlaceholder">▶</div>`}

    <h2>${esc(a.name)}</h2>

    <div class="meta">
      ${esc(a.category)} · إصدار ${esc(a.version || '1.0')}
      · ${a.downloads || 0} تنزيل
    </div>

    <p>${esc(a.description)}</p>

    ${a.apk || a.downloadUrl
      ? `<button onclick="downloadApp('${a.id}')">تحميل التطبيق</button>`
      : `<button disabled>لا يوجد ملف تحميل</button>`}

    <p class="notice">
      حمّل التطبيقات فقط من مصادر تثق بها.
      تأكد من مصدر التطبيق قبل التثبيت.
    </p>
  `;

  document.getElementById('modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
}

function openAbout() {
  document.getElementById('modalContent').innerHTML = `
    <h2>عن Appora</h2>
    <p>Appora منصة لاكتشاف التطبيقات والألعاب والأدوات وتنزيلها.</p>
    <p class="notice">تأكد من مصدر التطبيق وصلاحياته قبل التثبيت.</p>
  `;

  document.getElementById('modal').classList.remove('hidden');
}

function downloadApp(id) {
  location.href = '/api/apps/' + encodeURIComponent(id) + '/download';
}

function toggleAdmin() {
  document.getElementById('admin').classList.toggle('hidden');
}

async function addApp() {
  let f = new FormData();

  for (let id of ['name', 'category', 'version', 'desc']) {
    f.append(id === 'desc' ? 'description' : id,
      document.getElementById(id).value);
  }

  const apk = document.getElementById('apk').files[0];
  const icon = document.getElementById('icon').files[0];
  const urlField = document.getElementById('downloadUrl');

  if (urlField) {
    f.append('downloadUrl', urlField.value.trim());
  }

  if (apk) f.append('apk', apk);
  if (icon) f.append('icon', icon);

  let r;

  try {
    r = await fetch('/api/apps', {
      method: 'POST',
      headers: {
        'x-admin-key': document.getElementById('key').value
      },
      body: f
    });

    let d = await r.json();

    document.getElementById('msg').textContent = r.ok
      ? 'تمت إضافة التطبيق بنجاح'
      : (d.error || 'حدث خطأ');

    if (r.ok) {
      load();

      ['name', 'version', 'desc', 'apk', 'icon'].forEach(id => {
        document.getElementById(id).value = '';
      });

      if (urlField) urlField.value = '';
    }

  } catch {
    document.getElementById('msg').textContent =
      'تعذر الاتصال بالخادم، حاول مرة أخرى.';
  }
}

function renderManage() {
  let el = document.getElementById('manageList');
  if (!el) return;

  el.innerHTML = all.length
    ? all.map(a => `
      <div class="manageItem">
        <span>${esc(a.name)} · ${a.downloads || 0} تنزيل</span>
        <button onclick="deleteApp('${a.id}')">حذف</button>
      </div>
    `).join('')
    : '<p>لا توجد تطبيقات منشورة.</p>';
}

async function deleteApp(id) {
  if (!confirm('هل تريد حذف التطبيق؟')) return;

  let r = await fetch('/api/apps/' + encodeURIComponent(id), {
    method: 'DELETE',
    headers: {
      'x-admin-key': document.getElementById('key').value
    }
  });

  if (r.ok) {
    load();
  } else {
    alert('تعذر الحذف. تأكد من مفتاح الإدارة.');
  }
}

load();
