// release.json을 읽어 내려받기, 파일 확인, 확인한 환경을 그린다. 값이 비었거나 꼴이 틀리면 「준비 중」으로 둔다.
const $ = s => document.querySelector(s)
const BASE = 'https://github.com/jkf87/herdr-canvas/releases/download/'
const ready = f => /^[\w.-]+\.(dmg|exe)$/.test(f?.name ?? '') && f.bytes > 0 && /^[0-9a-f]{64}$/i.test(f.sha256 ?? '') && Boolean(f.os)
const size = b => `${(b / 1e6).toFixed(1)}MB`

function list(el, items) {
  if (!Array.isArray(items) || !items.length) return
  el.replaceChildren(...items.map(t => { const li = document.createElement('li'); li.textContent = String(t); return li }))
}

function draw(r) {
  for (const os of ['mac', 'win']) {
    const f = r.files?.[os]
    if (!ready(f) || !String(r.base).startsWith(BASE)) continue
    const url = r.base + f.name
    const a = $(`#dl-${os}`)
    a.href = url
    a.removeAttribute('aria-disabled')
    a.querySelector('span').textContent = `${f.os} · ${size(f.bytes)}`
    $(`#need-${os}`).textContent = f.os
    $(`#name-${os}`).textContent = f.name
    $(`#sum-${os}`).textContent = f.sha256.toLowerCase()
    $(`#size-${os}`).textContent = size(f.bytes)
    $(`#cmd-${os}`).textContent = f.name
  }
  const day = /^(\d{4})-0?(\d+)-0?(\d+)$/.exec(r.date ?? '')
  $('#ver').textContent = [r.version, r.stage].filter(Boolean).join(' ') + (day ? ` · ${day[1]}년 ${day[2]}월 ${day[3]}일` : '')
  list($('#tested'), r.tested)
  list($('#untested'), r.untested)
}

fetch('release.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(r => { if (r) draw(r) }).catch(() => {})
