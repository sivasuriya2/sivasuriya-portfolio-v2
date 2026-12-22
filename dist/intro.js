(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches || (location.hash && location.hash !== '#home')) return

  const panel = document.querySelector('#curtain')
  const get = selector => panel.querySelector(selector)
  const count = get('#count'), meter = get('#meter'), comet = get('#comet')
  const dial = get('.instrument'), beam = get('.beam'), skip = get('#skipIntro')
  const top = get('.shutter'), bottom = get('.lower')
  const content = document.querySelectorAll('header, main')
  const root = document.documentElement
  const clamp = x => Math.min(1, Math.max(0, x))
  let frame, start, timeout

  function finish() {
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
    root.classList.remove('loading')
    content.forEach(element => { element.inert = false })
    panel.hidden = true
    removeEventListener('keydown', onKey)
    removeEventListener('hashchange', finish)
    motion.removeEventListener('change', finish)
  }

  function onKey(event) {
    if (event.key === 'Escape') finish()
  }

  function tick(now) {
    start ??= now
    const elapsed = now - start
    if (elapsed >= 4200) return finish()

    // Count for three seconds, then hold 100% before opening the shutters.
    const progress = clamp(elapsed / 3000)
    const value = String(Math.floor(progress * 100))
    if (count.textContent !== value) count.textContent = value
    meter.style.strokeDashoffset = 100 - progress * 100
    comet.setAttribute('transform', 'rotate(' + progress * 360 + ')')

    const fade = clamp((elapsed - 3150) / 350)
    dial.style.transform = 'scale(' + (1 - .12 * (1 - clamp(elapsed / 550)) ** 3 + fade ** 2 * .33) + ')'
    dial.style.opacity = skip.style.opacity = 1 - fade
    beam.style.opacity = Math.sin(Math.PI * clamp((elapsed - 3170) / 440))
    beam.style.transform = 'scaleX(' + clamp((elapsed - 3170) / 220) + ')'
    if (elapsed >= 3150) root.classList.remove('loading')
    const offset = 100 * (1 - (1 - clamp((elapsed - 3350) / 850)) ** 4)
    top.style.translate = '0 -' + offset + '%'
    bottom.style.translate = '0 ' + offset + '%'
    frame = requestAnimationFrame(tick)
  }

  skip.addEventListener('click', finish, { once: true })
  addEventListener('keydown', onKey)
  addEventListener('hashchange', finish)
  motion.addEventListener('change', finish)
  timeout = setTimeout(finish, 5500)
  root.classList.add('loading')
  content.forEach(element => { element.inert = true })
  meter.style.strokeDashoffset = 100
  panel.hidden = false
  frame = requestAnimationFrame(tick)
})()
