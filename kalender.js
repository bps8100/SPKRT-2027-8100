import { $, $$, copy, esc, icon } from './common.js'
import { initAlur } from './alur.js'

const months = 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ')
const weekdays = 'Senin Selasa Rabu Kamis Jumat Sabtu Minggu'.split(' ')
const kinds = {
  BL: 'Kunjungan BL',
  HR: 'Kunjungan HR',
  sampel: 'Pemutakhiran',
  kecil: 'Tim kecil',
  besar: 'Tim besar',
}
const root = $('#kalender')
const pad = (n) => String(n).padStart(2, '0')
const key = (mo, day) => `2027-${pad(mo)}-${pad(day)}`
const monthOf = (date) => Number(date.slice(5, 7))
const dayOf = (date) => Number(date.slice(-2))
const monthLength = (mo) => new Date(Date.UTC(2027, mo, 0)).getUTCDate()
const dow = (date) => (new Date(date + 'T00:00:00Z').getUTCDay() + 6) % 7
const dateName = (date) =>
  `${weekdays[dow(date)]}, ${dayOf(date)} ${months[monthOf(date) - 1]} ${date.slice(0, 4)}`
const daySpan = (e) => (e.start === e.end ? String(dayOf(e.start)) : `${dayOf(e.start)}–${dayOf(e.end)}`)
const span = (e) => `${daySpan(e)} ${months[monthOf(e.start) - 1]} ${e.start.slice(0, 4)}`
const label = (e) => e.title + ' · ' + e.group
const dayEvents = (date) => events.filter((e) => e.start <= date && e.end >= date)
const monthEvents = () => events.filter((e) => e.start.startsWith('2027-' + pad(month) + '-'))
let events, loading, showFlow
let month = 1,
  selected = '',
  mode = 'month'

// Tanggal dalam jadwal adalah tanggal setempat. WIT digunakan hanya untuk penanda hari ini.
function today() {
  const now = new Date()
  return new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10)
}
function valid(date) {
  if (!date) return false
  if (date.startsWith('2028-')) return events.some((e) => e.start === date)
  return /^2027-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date) && dayOf(date) <= monthLength(monthOf(date))
}
function firstDate(m) {
  const now = today()
  if (now.startsWith('2027-' + pad(m) + '-')) return now
  return events.find((e) => e.start.startsWith('2027-' + pad(m) + '-'))?.start || key(m, 1)
}
function layout() {
  root.innerHTML = `
 <div class="calSwitch" role="tablist" aria-label="Tampilan kalender">
   <button role="tab" id="calMonthTab" aria-controls="calSchedule" data-mode="month">${icon('CalendarDays')}Kalender</button>
   <button role="tab" id="calListTab" aria-controls="calSchedule" data-mode="list">${icon('List')}Agenda <span id="calCount"></span></button>
   <button role="tab" id="calFlowTab" aria-controls="calFlow" data-mode="alur">${icon('ClipboardList')}Alur Kunjungan</button>
 </div>
 <div id="calFlow" role="tabpanel" aria-labelledby="calFlowTab" hidden></div>
 <div id="calSchedule" role="tabpanel">
 <div class="calendarLayout">
  <div class="calPane" id="calPane">
   <div class="calToolbar">
     <div class="calMonth">
      <select aria-label="Pilih bulan pendataan" id="calMonth">
       ${months.map((s, i) => `<option value="${i + 1}">${s} 2027</option>`).join('')}
      </select>${icon('ChevronDown')}
     </div>
     <div class="calArrows">
      <button aria-label="Bulan sebelumnya" id="calPrev">${icon('ChevronLeft')}</button>
      <button aria-label="Bulan berikutnya" id="calNext">${icon('ChevronRight')}</button>
     </div>
   </div>
   <div id="calDays"></div>
   <div id="calAgenda" hidden></div>
   <div id="calTail" hidden></div>
  </div>
  <div id="calDetail" tabindex="-1" aria-labelledby="calDate"></div>
 </div>
 <div class="calSource">${icon('BookOpen')}<div><b>Kalender Kegiatan Pencacahan Lapangan SPKRT 2027</b>
 <p>Petugas Pendataan Lapangan (PPL) dan Petugas Pemeriksaan Lapangan (PML). Nomor halaman merujuk pada PDF sumber.</p></div></div>
 </div>`
  showFlow = initAlur($('#calFlow'), dateName, (date) => {
    mode = 'month'
    choose(date, true)
  })
  $('#calMonth').onchange = (e) => choose(firstDate(Number(e.target.value)))
  $('#calPrev').onclick = () => choose(firstDate(month - 1))
  $('#calNext').onclick = () => choose(firstDate(month + 1))
  root.onclick = (e) => {
    const btn = e.target.closest('button')
    if (!btn) return
    if (btn.dataset.date) choose(btn.dataset.date, true)
    if (btn.dataset.mode) {
      mode = btn.dataset.mode
      history.replaceState(null, '', '#kalender/' + (mode === 'alur' ? 'alur' : selected))
      render()
      $('#calAgenda').scrollTop = 0
    }
    if (btn.hasAttribute('data-to-month')) {
      $('#calMonth').focus({ preventScroll: true })
      $('#calPane').scrollIntoView({ block: 'start' })
    }
    if (btn.id === 'calCopy') {
      const text = [dateName(selected)]
      for (const e of dayEvents(selected)) {
        text.push('', label(e))
        if (e.start !== e.end) text.push('Periode ' + span(e))
        text.push(...e.steps.map((s) => '• ' + s))
        if (e.note) text.push('Catatan · ' + e.note)
        text.push('Kalender SPKRT 2027, hlm. ' + e.page)
        if (e.warning) text.push('Pengingat aplikasi · ' + e.warning)
      }
      copy(text.join('\n'), 'Jadwal disalin')
    }
  }
  $('#calDays').onkeydown = (e) => {
    const from = e.target.dataset.date
    if (!from) return
    const offset = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -dow(from),
      End: 6 - dow(from),
    }[e.key]
    if (offset == null) return
    e.preventDefault()
    const next = new Date(Date.parse(from + 'T00:00:00Z') + offset * 86400000).toISOString().slice(0, 10)
    if (!next.startsWith('2027')) return
    choose(next)
    $('#calDays [aria-pressed=true]').focus()
  }
}
function calendar() {
  const n = monthLength(month)
  const start = dow(key(month, 1))
  const now = today()
  const names = weekdays
    .map((s, k) => `<span class="${k === 6 ? 'sunday' : ''}" aria-hidden="true">${s.slice(0, 3)}</span>`)
    .join('')
  const buttons = Array.from({ length: n }, (_, i) => {
    const date = key(month, i + 1)
    const day = dayEvents(date)
    const title = day.length ? day.map(label).join(' • ') : 'Tidak ada kegiatan tercantum'
    const dots = day.map((e) => `<i class="calDot ${e.kind}"></i>`).join('')
    return `<button data-date="${date}" aria-pressed="${selected === date}" ${now === date ? 'aria-current="date"' : ''}
       class="calDay${day.length ? ' scheduled' : ''}${(start + i) % 7 === 6 ? ' sunday' : ''}" title="${esc(title)}"
       aria-label="${dateName(date)}. ${esc(title)}">
       <span>${i + 1}</span><span class="calDots" aria-hidden="true">${dots}</span>
    </button>`
  }).join('')
  return `<div class="calGrid" role="group" aria-label="${months[month - 1]} 2027">${names}${'<span aria-hidden="true"></span>'.repeat(start)}${buttons}</div>
 <div class="calLegend">${Object.entries(kinds)
   .map(([kind, name]) => `<span><i class="calDot ${kind}"></i>${name}</span>`)
   .join('')}</div>`
}
function agenda(entries) {
  return entries
    .map(
      (
        e,
      ) => `<button class="calEntry ${e.kind}" data-date="${e.start}" aria-pressed="${e.start <= selected && e.end >= selected}">
 <strong>${daySpan(e)}</strong>
 <span><b>${esc(e.title)}</b><small>${esc(e.group)}</small></span>
 ${icon('ChevronRight')}</button>`,
    )
    .join('')
}
function card(e) {
  return `<article class="calCard ${e.kind}">
   <div class="calCat"><span><i class="calDot ${e.kind}"></i>${kinds[e.kind]}</span><small>Hlm. ${e.page}</small></div>
   <h3>${esc(e.title)}</h3>
   <p class="calScope">${esc(e.group)}</p>
   ${e.start === e.end ? '' : `<p class="calPeriod">${icon('CalendarDays')}Periode ${span(e)}</p>`}
   ${e.steps.length ? `<ul>${e.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
   ${e.note ? `<div class="calNote">${icon('Info')}<p>${esc(e.note)}</p></div>` : ''}
   ${e.warning ? `<div class="calNote calWarning">${icon('Info')}<p><b>Pengingat aplikasi</b> ${esc(e.warning)}</p></div>` : ''}
 </article>`
}
function details() {
  const rows = dayEvents(selected)
  const next = events.find((e) => e.start > selected)
  const previous = events
    .slice()
    .reverse()
    .find((e) => e.end < selected)
  const nearby = next || previous
  const jump = nearby ? (next ? nearby.start : nearby.end) : ''
  return `<div class="calDetailHead">
 <div aria-live="polite"><h2 id="calDate">${dateName(selected)}</h2><p>${rows.length ? rows.length + ' kegiatan' : 'Tidak ada jadwal'}</p></div>
 ${rows.length ? `<button id="calCopy" class="mutedbtn" aria-label="Salin jadwal tanggal ini">${icon('Copy')}Salin</button>` : ''}
 </div>
 ${
   rows.length
     ? rows.map(card).join('')
     : `<div class="noEvents">
 ${icon('CalendarDays')}
 <p>Tidak ada kegiatan yang tercantum di kalender pada tanggal ini.</p>
 ${jump ? `<button data-date="${jump}">${next ? 'Jadwal berikutnya' : 'Jadwal sebelumnya'} · ${dayOf(jump)} ${months[monthOf(jump) - 1]} ${jump.slice(0, 4)} ${icon('ChevronRight')}</button>` : ''}
 </div>`
 }
 <button class="calReturn" data-to-month>${icon('ArrowUp')}Kembali ke ${mode === 'list' ? 'agenda' : 'kalender'}</button>`
}
function render() {
  const rows = monthEvents()
  const list = mode === 'list'
  const flow = mode === 'alur'
  $('#calCount').textContent = rows.length
  $('#calCount').hidden = flow
  $$('[data-mode]', root).forEach((tab) => {
    const active = tab.dataset.mode === mode
    tab.setAttribute('aria-selected', String(active))
    tab.tabIndex = active ? 0 : -1
    if (active && !flow) $('#calSchedule').setAttribute('aria-labelledby', tab.id)
  })
  $('#calSchedule').hidden = flow
  $('#calFlow').hidden = !flow
  if (flow) {
    showFlow(selected)
    return
  }
  $('#calMonth').value = month
  $('#calPrev').disabled = month === 1
  $('#calNext').disabled = month === 12
  $('#calDays').hidden = list
  $('#calAgenda').hidden = !list
  $('#calDays').innerHTML = list ? '' : calendar()
  $('#calAgenda').innerHTML = list ? agenda(rows) : ''
  $('#calTail').hidden = month !== 12
  $('#calTail').innerHTML =
    month === 12
      ? `<h2>Lanjutan Januari 2028</h2><div>${events
          .filter((e) => e.start.startsWith('2028'))
          .map(
            (e) =>
              `<button data-date="${e.start}" aria-pressed="${e.start === selected}">${dayOf(e.start)} Jan · ${e.kind}${icon('ChevronRight')}</button>`,
          )
          .join('')}</div>`
      : ''
  $('#calDetail').innerHTML = details()
}
function choose(date, reveal = false) {
  if (!valid(date)) return
  const oldMonth = month
  selected = date
  month = date.startsWith('2028') ? 12 : monthOf(date)
  const scroll = $('#calAgenda').scrollTop
  const origin = document.activeElement?.dataset.date
  render()
  $('#calAgenda').scrollTop = oldMonth === month ? scroll : 0
  history.replaceState(null, '', '#kalender/' + date)
  if (!reveal) return
  const narrow = window.matchMedia('(max-width: 850px)').matches
  const detail = $('#calDetail')
  if (narrow || origin !== date || detail.getBoundingClientRect().top < 76) {
    detail.focus({ preventScroll: true })
    if (narrow || detail.getBoundingClientRect().top < 80) detail.scrollIntoView({ block: 'start' })
  } else {
    $('[data-date="' + date + '"]', root)?.focus({ preventScroll: true })
  }
}
export async function showCalendar(date) {
  if (!events) {
    root.innerHTML = '<p class="empty">Memuat kalender pendataan…</p>'
    try {
      loading ??= fetch('data/kalender.json').then((res) => {
        if (!res.ok) throw Error('Kalender ' + res.status)
        return res.json()
      })
      events = await loading
      layout()
    } catch {
      loading = null
      root.innerHTML =
        '<div class="empty">Kalender belum dapat dimuat. Periksa koneksi.<button class="mutedbtn">Coba lagi</button></div>'
      $('button', root).onclick = () => showCalendar(date)
      return
    }
  }
  if (root.hidden) return
  if (date === 'alur') mode = 'alur'
  else if (mode === 'alur' && valid(date)) mode = 'month'
  const now = today()
  const target = valid(date) ? date : selected || (valid(now) ? now : firstDate(1))
  month = target.startsWith('2028') ? 12 : monthOf(target)
  selected = target
  render()
}
