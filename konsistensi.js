import { $, $$, copy, esc, icon, norm, number, pressed, toast } from './common.js'
import { hunian, kondisi } from './acuan-bl.js'

const shapes = {
  car: '<path d="M4 9l2-5h12l2 5M4 18v2m16-2v2M6 13h2m8 0h2"/><rect x="2" y="9" width="20" height="9" rx="3"/>',
  man: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2M9 13l3 4 3-4"/>',
  woman: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0M4 14c2-3 0-12 8-12s6 9 8 12"/>',
  baby: '<circle cx="12" cy="12" r="9"/><path d="M10 3c6 2 3 6 1 4m-2 5h.1m5.9 0h.1M10 16q2 2 4 0"/>',
}
function symbol(key) {
  return shapes[key] ? `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">${shapes[key]}</svg>` : icon(key)
}
const codeButton = (k, q = '') =>
  `<button type="button" class="codebtn" data-copy="${k + q}" aria-label="Salin kode ${k + q}" title="Salin kode"><span class="code">${k}${q ? `<b>${q}</b>` : ''}</span>${icon('Copy')}</button>`
const clean = (s) =>
  s
    .replace(/[\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const keyText = (s) => norm(s).replace(/[^a-z0-9]/g, '')
const aliases = {
  '0311001': 'biaya kontrak rumah',
  '0311002': 'biaya sewa rumah',
  '0313001': 'imputasi sewa rumah milik sendiri',
  '0341001': 'pemakaian listrik pln token',
  '0331001': 'pemakaian pam pdam air ledeng',
  '0342002': 'gas 3 kg gas 5 kg gas 5,5 kg gas 12 kg lpg minyak tanah',
  '0322001': 'upah tukang bukan mandor perbaikan ringan rumah',
  '0334001': 'iuran rt',
  '0332001': 'iuran sampah',
  '0322002': 'iuran keamanan',
  '0724001': 'tv berbayar televisi berlangganan',
  '0729001': 'tv berbayar',
  '0722001': 'pulsa telepon hp',
  '0452027': 'kabel listrik',
  '0321014': 'triplek tripleks',
  '0321003': 'bata merah',
  '0624011': 'perpanjangan stnk',
  '0623001': 'servis kendaraan',
  '0623004': 'cuci motor cuci mobil',
  1191001: 'fotokopi fotocopy',
  '0715001': 'flashdisk',
  '0523001': 'dokter anak',
  '0511044': 'minyak telon',
  '0462002': 'pengasuh anak',
  1113002: 'gunting rambut pria',
  1113003: 'gunting rambut wanita',
  1113004: 'gunting rambut anak',
}
const displayName = (s) =>
  clean(s).replace(/\b(?:Pam|Pdam|Pln|Tl|Led|Tv|Ac|Rt|Sim|Stnk|Sd|Smp|Sma|Paud|Tk|Krl|Hvs|Dvd)\b/g, (x) =>
    x.toUpperCase(),
  )
const groupName = (i) => kondisi[i].nama
const heading = (i) => `<h2>${groupName(i)}</h2><small>Buku 4 · Hlm. ${kondisi[i].halaman}</small>`
function layout() {
  return `<div class="blLayout">
  <aside class="blSide" aria-label="Pilih kondisi rumah tangga">
    <div class="blMenu">
      <h2>Kondisi rumah tangga</h2>
      <div class="blChoices" role="group" aria-label="Kondisi rumah tangga">
      ${kondisi.map((x, i) => `<button data-condition="${i}">${symbol(x.simbol)}<span>${x.nama}</span>${icon('ChevronRight')}</button>`).join('')}
      </div>
      <div class="blSelect blMobile">
        <select id="blCondition" aria-label="Kondisi rumah tangga">${kondisi.map((x, i) => `<option value="${i}">${x.nama}</option>`).join('')}</select>
        ${icon('ChevronDown')}
      </div>
    </div>
    <div class="blGuide">${icon('Info')}<div><b>Pemeriksaan BL dan BLp</b>
      <p>Konfirmasikan pengeluaran pada periode pencatatan. Pilih hanya kualitas yang sesuai dengan jawaban responden.</p>
      <p>Ketuk kode 7 digit untuk menyalin kode komoditas. Pilih kualitas untuk memperoleh kode lengkap 10 digit.</p>
    </div></div>
  </aside>
  <div class="blMain">
    <div class="blTools">
      <div class="search">${icon('Search')}<input id="blFind" type="search" aria-label="Cari dalam kondisi ini" placeholder="Cari komoditas, kualitas atau kode…" autocomplete="off"><button class="clear" id="blClear" aria-label="Hapus pencarian BL">${icon('X')}</button></div>
      <button id="blPicked" class="primary" aria-controls="blReview" aria-expanded="false">${icon('CheckCheck')}Pilihan <span>0</span></button>
    </div>
    <div id="blReview" hidden></div>
    <div id="blMainHeading" class="blHeading"></div>
    <p class="blInfo">Pilih hanya kualitas yang dikonfirmasi responden. Ketuk kode untuk menyalinnya.</p>
    <div id="blHome" class="blBox">
      <div class="blStatus" role="group" aria-label="Status hunian">${hunian.map(([name], i) => `<button data-tenure="${i}">${name}</button>`).join('')}</div>
      <div id="blRent"></div>
    </div>
    <div class="blSummary"><span id="blCount" role="status"></span><button id="blExpand">Buka semua</button></div>
    <div id="blResults"></div>
    <div class="calSource">${icon('BookOpen')}<div>
      <b>Buku 4 · Pemeriksaan Dokumen SPKRT 2027</b>
      <p>Kondisi dan topik mengacu pada tiga halaman materi VPKRT-BL/BLp. Padanan kode dan kualitas berasal dari daftar BL di aplikasi. Untuk komoditas lain, buka <a href="#bl">Non Makanan (BL)</a>.</p>
    </div></div>
  </div>
 </div>`
}
export function initConsistency(panel, byCode) {
  if (panel.firstElementChild) return
  let active = 0,
    tenure = 0,
    reviewing = false
  const selected = new Map()
  const cache = new Map()
  const opened = kondisi.map(() => new Set([0]))
  panel.innerHTML = layout()
  const find = $('#blFind', panel)
  const area = $('#blResults', panel)
  const review = $('#blReview', panel)
  const choose = $('#blPicked', panel)
  const home = $('#blHome', panel)
  const more = $('#blExpand', panel)
  function get(k) {
    if (!cache.has(k)) {
      const record = byCode.get(k)
      if (!record || record.group !== 'bl') throw Error('Kode BL tidak tersedia ' + k)
      const name = displayName(record.name)
      const options = record.values.map(([q, v]) => ({ q, label: clean(v), search: keyText(k + q + ' ' + v) }))
      cache.set(k, { k, name, options, search: keyText(name + ' ' + k + ' ' + (aliases[k] || '')) })
    }
    return cache.get(k)
  }
  const picks = (k) => [...selected.values()].filter((row) => row.k === k)
  function pickedLine({ k, q, label }) {
    return `<div class="blPickedLine"><span class="blPickedName">${icon('Check')}${esc(label)}</span>${codeButton(k, q)}
   <button class="blRemove" data-unpick="${k + q}" aria-label="Hapus kualitas ${esc(label)} dari ${esc(get(k).name)}">${icon('X')}</button></div>`
  }
  function row(k, filtered) {
    const { name, options } = get(k)
    const list = filtered || options
    const saved = picks(k)
    const remaining = list.some((v) => !selected.has(k + v.q))
    const placeholder = !remaining ? 'Sudah dipilih' : saved.length ? 'Tambah kualitas' : 'Pilih kualitas'
    return `<div class="blRow" data-bl-key="${k}">
      <div class="blName"><b>${esc(name)}</b>${codeButton(k)}</div>
      <div class="blSelect">
        <select aria-label="Kualitas ${esc(name)}" data-bl-quality="${k}" ${remaining ? '' : 'disabled'}>
          <option value="">${placeholder} (${number(list.length)})</option>
          ${list.map(({ q, label }) => `<option value="${q}" ${selected.has(k + q) ? 'disabled' : ''}>${q} · ${esc(label)}</option>`).join('')}
        </select>${icon('ChevronDown')}
      </div>
      ${saved.map(pickedLine).join('')}
   </div>`
  }
  function rent(terms) {
    home.hidden = active !== 0
    if (home.hidden) return 0
    const [, k, note] = hunian[tenure]
    const hits = hunian.map(([, code]) => matchRow(code, terms))
    const names = hunian.flatMap(([title, code], i) => (hits[i] ? [`${title} (${code})`] : []))
    home.hidden = !names.length
    if (home.hidden) return 0
    $$('[data-tenure]', home).forEach((b, i) => pressed(b, i === tenure))
    $('#blRent').innerHTML = hits[tenure]
      ? `<p>${note}</p>${row(k, hits[tenure].filtered)}`
      : `<p>Hasil pencarian sesuai dengan <b>${names.join(' atau ')}</b>. Pilih status tersebut jika sesuai dengan jawaban responden.</p>`
    return names.length
  }
  function matchRow(k, terms) {
    const c = get(k)
    const missing = terms.filter((t) => !c.search.includes(t))
    if (!missing.length) return { k }
    const filtered = c.options.filter((opt) => missing.every((t) => opt.search.includes(t)))
    if (filtered.length) return { k, filtered }
  }
  function matches(section, terms) {
    const context = keyText(section.judul + ' ' + section.contoh)
    const matched = section.kode.map((k) => matchRow(k, terms)).filter(Boolean)
    if (!matched.length && terms.every((t) => context.includes(t))) return section.kode.map((k) => ({ k }))
    return matched
  }
  function result(section, i, terms) {
    const rows = matches(section, terms)
    if (!rows.length) return null
    const open = terms.length || opened[active].has(i)
    const html = `<details class="blBox blGroup" data-bl-group="${i}" ${open ? 'open' : ''}>
     <summary><span><strong>${section.judul}</strong><small>${section.contoh}</small></span><span class="blTotal">${rows.length}</span>${icon('ChevronDown')}</summary>
     ${section.catatan ? `<p class="blNote">${icon('Info')}${section.catatan}</p>` : ''}
     <div class="blRows"></div>
   </details>`
    return { html, rows }
  }
  function syncExpand() {
    const groups = $$('.blGroup', area)
    more.hidden = !groups.length
    more.textContent = groups.every((g) => g.open) ? 'Tutup semua' : 'Buka semua'
  }
  function results() {
    const terms = norm(find.value).split(/\s+/).map(keyText).filter(Boolean)
    const rents = rent(terms)
    const groups = kondisi[active].kelompok.map((s, i) => result(s, i, terms)).filter(Boolean)
    const count = groups.reduce((total, g) => total + g.rows.length, 0)
    $('#blCount').textContent = terms.length
      ? [rents && `${rents} status hunian`, (count || !rents) && `${count} komoditas cocok`]
          .filter(Boolean)
          .join(' · ')
      : `${groups.length} kelompok · ${count} komoditas${active === 0 ? ' lain' : ''}`
    area.innerHTML =
      groups.map((g) => g.html).join('') ||
      (rents
        ? ''
        : `<div class="blBox blEmpty">Tidak ada komoditas yang cocok untuk kondisi ini.<button id="blResetSearch">Hapus pencarian</button></div>`)
    $$('.blGroup', area).forEach((el, index) => {
      const fill = () => {
        const box = $('.blRows', el)
        if (!box.childElementCount)
          box.innerHTML = groups[index].rows.map(({ k, filtered }) => row(k, filtered)).join('')
      }
      if (el.open) fill()
      el.ontoggle = () => {
        if (!el.isConnected) return
        if (el.open) fill()
        const id = Number(el.dataset.blGroup)
        if (!terms.length) el.open ? opened[active].add(id) : opened[active].delete(id)
        syncExpand()
      }
    })
    syncExpand()
  }
  function updateReview() {
    $('span', choose).textContent = selected.size
    choose.setAttribute('aria-expanded', String(reviewing))
    review.hidden = !reviewing
    if (!reviewing) return
    review.innerHTML = `<div class="blBox"><div class="blHeading"><h3>Pilihan rumah tangga</h3><button id="blClose" aria-label="Tutup pilihan">${icon('X')}</button></div>
      <p>Pilihan dari semua kondisi hanya berlaku sampai halaman dimuat ulang. Kosongkan sebelum beralih rumah tangga.</p>
      ${
        selected.size
          ? `<div class="blReviewList">${[...selected.values()].map((x) => `<div><b>${esc(get(x.k).name)}</b>${pickedLine(x)}</div>`).join('')}</div>
        <div class="blActions"><button id="blReset">${icon('RotateCcw')}Kosongkan</button><button class="primary" id="blCopy">${icon('Copy')}Salin pilihan</button></div>`
          : '<p>Belum ada pilihan. Pilih kualitas dari daftar komoditas di bawah.</p>'
      }
      </div>`
  }
  function switchCondition(i) {
    active = i
    reviewing = false
    $('#blCondition').value = String(active)
    $$('[data-condition]', panel).forEach((b, j) => pressed(b, j === active))
    $('#blMainHeading').innerHTML = heading(i)
    find.value = ''
    results()
    updateReview()
  }
  function refreshRow(k) {
    const el = $(`[data-bl-key="${k}"]`, panel)
    if (el) {
      const codes = new Set($$('option', el).map((opt) => opt.value))
      el.outerHTML = row(
        k,
        get(k).options.filter((opt) => codes.has(opt.q)),
      )
    }
    updateReview()
  }
  find.oninput = results
  panel.onchange = (e) => {
    const el = e.target
    if (el.id === 'blCondition') return switchCondition(Number(el.value))
    const k = el.dataset.blQuality
    if (!k || !el.value) return
    const entry = get(k).options.find((v) => v.q === el.value)
    if (!entry) return
    selected.set(k + entry.q, { k, ...entry })
    refreshRow(k)
    const current = $(`[data-bl-key="${k}"]`, panel)
    const added = $(`[data-copy="${k + entry.q}"]`, current)
    const nextFocus = $('select:enabled', current) || added
    nextFocus.focus({ preventScroll: true })
    added.closest('.blPickedLine').scrollIntoView({ block: 'nearest' })
    toast(`Kode ${k + entry.q} ditambahkan`)
  }
  panel.onclick = (e) => {
    const btn = e.target.closest('button')
    if (!btn) return
    const { condition, tenure: status, unpick } = btn.dataset
    if (condition != null) return switchCondition(Number(condition))
    if (status != null && Number(status) !== tenure) {
      const old = picks(hunian[tenure][1])
      for (const entry of old) selected.delete(entry.k + entry.q)
      if (old.length) toast('Pilihan sewa sebelumnya dihapus karena status hunian berubah')
      tenure = Number(status)
      results()
      updateReview()
    }
    if (unpick) {
      const inReview = review.contains(btn)
      selected.delete(unpick)
      const k = unpick.slice(0, 7)
      refreshRow(k)
      $(inReview ? '#blClose' : `[data-bl-quality="${k}"]`, panel)?.focus({ preventScroll: true })
    }
    if (btn === more) {
      const groups = $$('.blGroup', area)
      const expand = groups.some((g) => !g.open)
      groups.forEach((g) => (g.open = expand))
    }
    if (btn.id === 'blClear' || btn.id === 'blResetSearch') {
      find.value = ''
      results()
      find.focus()
    }
    if (btn === choose || btn.id === 'blClose') {
      reviewing = !reviewing
      updateReview()
      if (!reviewing) choose.focus({ preventScroll: true })
    }
    if (btn.id === 'blCopy') {
      const lines = [...selected.values()].map(({ k, q, label }) => `${k + q} · ${get(k).name} · ${label}`)
      copy(['Konsistensi BL · SPKRT 2027', ...lines].join('\n'), 'Pilihan BL disalin')
    }
    if (btn.id === 'blReset' && window.confirm('Kosongkan seluruh pilihan kualitas BL untuk rumah tangga ini?')) {
      selected.clear()
      tenure = 0
      switchCondition(0)
      choose.focus({ preventScroll: true })
    }
  }
  switchCondition(0)
}
