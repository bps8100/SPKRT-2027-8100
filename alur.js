import { $, $$, copy, icon, pressed } from './common.js'

// Alur Jadwal Kunjungan Petugas SPKRT 2027, hlm. 1–2 dan 4.
// Satu baris BL memuat K1–K6. Setiap baris HR memuat K1–K3 untuk satu minggu.
// Tanggal dalam rentang ditulis MM-DD/DD, tahun ditulis eksplisit jika bukan 2027.
const quarters = [
  {
    bl: ['01-02', '01-15', '02-01', '02-15', '03-01', '04-01/02'],
    hr: [
      ['02-21', '02-25', '03-01/02'],
      ['03-14', '03-18', '03-22'],
      // Koreksi pengelola untuk K2 minggu III, sesuai kalender pendataan.
      ['03-21', '03-25', '03-29'],
      ['03-28', '03-31', '04-05'],
    ],
  },
  {
    bl: ['04-01', '04-15', '05-01', '05-15', '06-01', '07-01/02'],
    hr: [
      ['06-06', '06-10', '06-14'],
      ['06-13', '06-17', '06-21'],
      ['06-20', '06-24', '06-28'],
      ['06-27', '06-30', '07-05'],
    ],
  },
  {
    bl: ['07-01', '07-15', '08-01', '08-15', '09-01', '10-01/02'],
    hr: [
      ['09-05', '09-09', '09-13'],
      ['09-12', '09-16', '09-20'],
      ['09-19', '09-23', '09-27'],
      ['09-26', '09-30', '10-04'],
    ],
  },
  {
    bl: ['10-01', '10-15', '11-01', '11-15', '12-01', '2028-01-01'],
    hr: [
      ['12-05', '12-09', '12-13'],
      ['12-12', '12-16', '12-20'],
      ['12-19', '12-23', '12-27'],
      ['12-26', '12-30', '2028-01-03'],
    ],
  },
]
const roman = ['I', 'II', 'III', 'IV']
const groups = (q) => (q === 0 ? ['1–2', '3–4', '5–7', '8–10'] : ['1–2', '3–5', '6–8', '9–10'])
const shortMonths = 'Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des'.split(' ')
function dates(code) {
  const [start, end] = code.split('/')
  const first = start.length === 5 ? '2027-' + start : start
  return end ? [first, first.slice(0, 8) + end] : [first]
}
function shortDate(code) {
  const days = dates(code)
  const first = days[0]
  const day = days.map((d) => Number(d.slice(8))).join('–')
  return day + ' ' + shortMonths[Number(first.slice(5, 7)) - 1] + (first.startsWith('2028') ? ' 2028' : '')
}

const overview = [
  ['Pemutakhiran', 'Identifikasi rumah tangga (ruta).'],
  ['Penarikan sampel', 'Pilih 10 ruta utama per SLS.'],
  ['Pendataan bulanan', '6 kunjungan ke 10 ruta. BL1, BL2, BL3 dan BLp.'],
  ['Pendataan mingguan', '3 kunjungan ke 10 ruta. HR, HRp, LK dan S.'],
  ['Pemeriksaan', 'PPL menyerahkan dokumen kepada PML.'],
  ['Pengolahan', 'PJK meneruskan dokumen ke admin atau pengolah kabupaten/kota.'],
]
const draft = 'Simpan sementara dengan memilih Kirim Ke Server (Draft).'
const submit = 'Submit assignment Ruta.'
const blVisits = [
  {
    title: 'Serahkan BL1',
    task: 'PPL menjelaskan survei, memberi panduan, menyerahkan kuesioner, dan menjelaskan cara mengisinya.',
    start: 'Open',
    capi: ['Tambah dokumen BL1 dan tambahkan kegiatan Penyerahan Dokumen.', draft],
  },
  {
    title: 'Periksa BL1',
    task: 'PPL memeriksa isian kuesioner BL1.',
    start: 'Draft',
    capi: ['Pilih dokumen BL1 dan tambahkan kegiatan Pemeriksaan Dokumen.', draft],
  },
  {
    title: 'Ambil BL1 dan serahkan BL2',
    task: 'Ambil dan periksa BL1, serahkan kuesioner baru, lalu salin isian BLp ke BL. PML memeriksa dan memberi kode komoditas.',
    start: 'Draft',
    capi: [
      'Pilih dokumen BL1 dan tambahkan kegiatan Pengambilan Dokumen.',
      'Tambah dokumen BL2 dan tambahkan kegiatan Penyerahan Dokumen.',
      submit,
    ],
  },
  {
    title: 'Periksa BL2',
    task: 'PPL memeriksa isian kuesioner BL2.',
    start: 'Rejected',
    capi: ['Pilih dokumen BL2 dan tambahkan kegiatan Pemeriksaan Dokumen.', draft],
  },
  {
    title: 'Ambil BL2 dan serahkan BL3',
    task: 'Ambil dan periksa BL2, serahkan kuesioner baru, lalu salin isian BLp ke BL.',
    start: 'Draft',
    capi: [
      'Pilih dokumen BL2 dan tambahkan kegiatan Pengambilan Dokumen.',
      'Tambah dokumen BL3 dan tambahkan kegiatan Penyerahan Dokumen.',
      submit,
    ],
  },
  {
    title: 'Ambil BL3',
    task: 'Ambil dan periksa BL3, lalu salin isian BLp ke BL. Lakukan wawancara pendapatan pada Blok VI dokumen S dan berikan suvenir.',
    start: 'Rejected',
    capi: ['Pilih dokumen BL3 dan tambahkan kegiatan Pemeriksaan Dokumen serta Pengambilan Dokumen.', submit],
  },
]
const preparation =
  'PPL mengisi Blok I dan III pada dokumen S. Tandai komoditas di Blok VI–VII berdasarkan rekap BL bulan pertama dan kedua.'
const hrVisits = [
  {
    title: 'Serahkan HR dan HRp',
    tasks: [
      ['HR dan HRp', 'Jelaskan cara pengisian dan serahkan dokumen untuk hari ke-1 sampai ke-7.'],
      ['S', 'Wawancarai responden untuk Blok IV dan V. Isi Blok II di luar rumah responden.'],
    ],
    start: ['Draft', 'Rejected', 'Rejected', 'Rejected'],
    capi: [
      'Tambah dokumen HR (LK) dan tambahkan kegiatan Penyerahan Dokumen.',
      'Tambah dokumen S dan tambahkan kegiatan Kunjungan 1.',
      draft,
    ],
  },
  {
    title: 'Periksa hari ke-1 hingga ke-3',
    tasks: [
      ['HR dan HRp', 'Ambil, periksa, dan lengkapi isian hari ke-1 sampai ke-3.'],
      ['LK', 'PPL merekap hari ke-1 sampai ke-3 di luar rumah responden.'],
      ['S', 'Lakukan wawancara Blok VI–VII untuk komoditas tanpa tanda cek.'],
    ],
    start: ['Draft', 'Draft', 'Draft', 'Draft'],
    capi: [
      'Pilih dokumen HR (LK) dan tambahkan kegiatan Pemeriksaan Dokumen.',
      'Pilih dokumen S dan tambahkan kegiatan Kunjungan 2 (opsional).',
      draft,
    ],
  },
  {
    title: 'Lengkapi hari ke-4 hingga ke-7',
    tasks: [
      ['HR dan HRp', 'Ambil, periksa, dan lengkapi isian hari ke-4 sampai ke-7.'],
      ['LK', 'PPL merekap hari ke-4 sampai ke-7 di luar rumah responden.'],
      ['S', 'Lakukan wawancara Blok VIII. Uraian kegiatan juga menyebut lanjutan wawancara Blok VI–VII.'],
    ],
    start: ['Draft', 'Draft', 'Draft', 'Rejected'],
    capi: [
      'Pilih dokumen HR (LK) dan tambahkan kegiatan Pengambilan Dokumen.',
      'Pilih dokumen S dan tambahkan kegiatan Kunjungan 3 (opsional).',
      submit,
    ],
  },
]

// Hlm. 6, poin 4. Jika kedua kegiatan sama, tampilkan satu sel untuk kedua jenis dokumen.
const capiRows = [
  [
    'PPL',
    'Serahkan dokumen kepada responden.',
    'Kunjungan 1. Wawancarai responden.',
    'Simpan sementara · Kirim Ke Server (Draft)',
  ],
  [
    'PPL',
    'Periksa dokumen di rumah responden.',
    'Kunjungan 2 (opsional). Lanjutkan wawancara.',
    'Simpan sementara · Kirim Ke Server (Draft)',
  ],
  [
    'PPL',
    'Ambil dokumen dan periksa kelengkapannya.',
    'Kunjungan 3 (opsional). Lanjutkan wawancara sampai selesai.',
    'Submit',
  ],
  [
    'PML',
    'Periksa dokumen, termasuk pemberian kode jenis barang, lalu serahkan kepada PJK kabupaten/kota.',
    null,
    'Approve',
  ],
  ['PJK Kab/Kota', 'Terima dan kelompokkan dokumen dari PML (receiving batching).', null, '–'],
  ['Admin Kab/Kota', 'Terima dokumen dari PJK. Dokumen siap dientri.', null, 'Approve / Completed by Admin Kab'],
]

const caret = icon('ChevronDown')
function stages() {
  return `<details class="flowOverview flowPanel" ${window.matchMedia('(min-width: 880px)').matches ? 'open' : ''}>
    <summary><h2>Alur per triwulan</h2><span>6 tahap</span>${caret}</summary>
    <ol>${overview.map(([title, text], i) => `<li><span>${i + 1}</span><b>${title}</b><p>${text}</p></li>`).join('')}</ol>
  </details>`
}
function capiTable() {
  return `<section class="flowPanel flowCapi">
    <div class="flowHead">${icon('Smartphone')}<h2>Alur CAPI</h2><small>Hlm. 6</small></div>
    <table aria-label="Alur CAPI menurut tahap dan peran">
    <thead><tr><th scope="col">Tahap</th><th scope="col">Peran</th><th scope="col">BL dan HR (LK)</th><th scope="col">Dokumen S</th><th scope="col">Status assignment</th></tr></thead>
    <tbody>${capiRows
      .map(
        ([role, task, s, status], i) => `<tr>
      <th scope="row"><span>${i + 1}</span></th><td class="flowRole">${role}</td>
      <td ${s ? '' : 'colspan="2"'}><b>${s ? 'BL dan HR (LK)' : 'BL, HR (LK) dan S'}</b>${task}</td>
      ${s ? `<td><b>Dokumen S</b>${s}</td>` : ''}
      <td class="flowStatus"><b>Status</b>${status}</td>
    </tr>`,
      )
      .join('')}</tbody></table>
  </section>`
}
function weeks(q, week) {
  const names = groups(q)
  return `<div class="flowWeeks" role="group" aria-label="Pilih minggu pendataan HR">
    <div class="flowColumns" aria-hidden="true"><span>Minggu</span><span>RT</span><span>K1</span><span>K2</span><span>K3</span></div>
    ${quarters[q].hr
      .map((codes, i) => {
        return `<button class="flowColumns" data-week="${i}" aria-pressed="${i === week}">
        <b><span class="flowSR">Minggu </span>${roman[i]}</b>
        <span><span class="flowSR">RT </span>${names[i]}</span>
        ${codes.map((d, k) => `<span><span class="flowSR">K${k + 1} </span>${shortDate(d)}</span>`).join('')}
      </button>`
      })
      .join('')}
  </div>`
}

function visit(kind, i, code, q, week, dateName) {
  const hr = kind === 'HR'
  const row = (hr ? hrVisits : blVisits)[i]
  const group = `Triwulan ${roman[q]}` + (hr ? ` · Minggu ${roman[week]} · RT ${groups(q)[week]}` : '')
  const days = dates(code)
  const opening = hr ? row.start[week] : row.start
  const tasks = hr ? row.tasks.map(([doc, text]) => `<p><b>${doc}</b> ${text}</p>`).join('') : `<p>${row.task}</p>`
  return `<details class="flowVisit">
    <summary>
      <span class="flowKey">K${i + 1}</span>
      <strong>${row.title}</strong>
      <span class="flowWhen">${shortDate(code)}</span>${caret}
    </summary>
    <div class="flowBody">
      <div class="flowCopyLine"><b>${kind} · K${i + 1} · ${group}</b>
        <button class="flowCopy" aria-label="Salin alur ${kind} K${i + 1}">${icon('Copy')}Salin</button></div>
      <div class="flowDates">${days.map((day) => `<button data-open-day="${day}" aria-label="Buka kalender untuk ${dateName(day)}">${icon('CalendarDays')}${dateName(day)}${icon('ChevronRight')}</button>`).join('')}</div>
      <div class="flowTasks">${tasks}</div>
      <h4>Langkah CAPI untuk PPL</h4>
      <ol><li>Buka assignment Ruta dengan status <b>${opening}</b>.</li>${row.capi.map((t) => `<li>${t}</li>`).join('')}</ol>
    </div>
  </details>`
}
function copyVisit(container) {
  const lines = (selector) => $$(selector, container).map((el) => el.textContent.trim())
  const text = [
    $('.flowCopyLine b', container).textContent,
    ...lines('.flowDates button'),
    '',
    ...lines('.flowTasks p'),
    '',
    'Langkah CAPI untuk PPL',
    ...lines('li').map((t, i) => `${i + 1}. ${t}`),
  ]
  copy(text.join('\n'), 'Alur kunjungan disalin')
}
function documentHeader(kind, title, subtitle, page) {
  return `<div class="flowHead"><span class="flowBadge">${kind}</span><div><h3>${title}</h3><p>${subtitle}</p></div><small>Hlm. ${page}</small></div>`
}
export function initAlur(panel, dateName, openDay) {
  let q = 0,
    week = 0,
    lastDate
  function showHR() {
    const hr = $('#flowHR', panel)
    $$('[data-week]', panel).forEach((btn) => pressed(btn, Number(btn.dataset.week) === week))
    hr.innerHTML = `<h4>Minggu ${roman[week]} · RT ${groups(q)[week]}</h4>
      <details class="flowVisit flowPrep"><summary>${icon('NotebookText')}<strong>Sebelum K1</strong>${caret}</summary>
      <div class="flowBody"><p>${preparation}</p></div></details>
      ${quarters[q].hr[week].map((code, i) => visit('HR', i, code, q, week, dateName)).join('')}`
  }
  function showQuarter() {
    $('#flowQuarter', panel).value = q + 1
    $('#flowDocuments', panel).innerHTML = `
      <section class="flowPanel BL">
        ${documentHeader('BL', 'Pendataan bulanan', 'VPKRT27-BL dan BLp', '1–2')}
        <p class="flowHint">Pilih kunjungan untuk melihat tugas dan langkah CAPI.</p>
        ${quarters[q].bl.map((code, i) => visit('BL', i, code, q, week, dateName)).join('')}
      </section>
      <section class="flowPanel HR">
        ${documentHeader('HR', 'Pendataan mingguan', 'HR dan HRp, LK, dan S', '4')}
        <p class="flowHint">Pilih minggu, lalu buka rincian kunjungan.</p>
        ${weeks(q, week)}
        <div id="flowHR" aria-live="polite"></div>
      </section>`
    showHR()
  }
  function mount() {
    panel.innerHTML = `${stages()}
      <div class="flowToolbar">
        <h2>Jadwal per dokumen</h2>
        <div class="flowSelect"><select id="flowQuarter" aria-label="Pilih triwulan">
          ${roman.map((r, i) => `<option value="${i + 1}">Triwulan ${r}</option>`).join('')}
        </select>${caret}</div>
      </div>
      <div id="flowDocuments"></div>
      ${capiTable()}
      <div class="calSource">${icon('BookOpen')}<div><b>Alur Jadwal Kunjungan Petugas SPKRT 2027</b>
      <p>Alur per triwulan dan BL di halaman 1–2, HR di halaman 4, serta Alur CAPI di halaman 6.</p></div></div>`
    $('#flowQuarter', panel).onchange = (e) => {
      q = Number(e.target.value) - 1
      week = 0
      showQuarter()
    }
    panel.onclick = (e) => {
      const button = e.target.closest('button')
      if (!button) return
      if (button.dataset.openDay) {
        // Kembali dari tanggal yang sama mempertahankan triwulan dan rincian terbuka.
        lastDate = button.dataset.openDay
        openDay(lastDate)
      }
      if (button.classList.contains('flowCopy')) copyVisit(button.closest('.flowBody'))
      if (button.dataset.week != null && week !== Number(button.dataset.week)) {
        week = Number(button.dataset.week)
        showHR()
      }
    }
  }
  return (date) => {
    if (lastDate === date) return
    if (!lastDate) mount()
    lastDate = date
    q = date.startsWith('2028') ? 3 : Math.floor((Number(date.slice(5, 7)) - 1) / 3)
    // K3 HR dan K6 BL bisa jatuh pada awal triwulan berikutnya.
    const matches = (t) => [...t.bl, ...t.hr.flat()].some((code) => dates(code).includes(date))
    if (!matches(quarters[q])) {
      const previous = quarters.findIndex(matches)
      if (previous >= 0) q = previous
    }
    week = Math.max(
      0,
      quarters[q].hr.findIndex((row) => row.some((code) => dates(code).includes(date))),
    )
    showQuarter()
  }
}
