/* Emmaus · Lectio Divina. Mount the returned element after the readings.
   Both optional responses live only in this instance of the widget. */
window.createLectioFCF = function createLectioFCF() {
  'use strict'
  const box = document.createElement('details')
  box.id = 'lectio-fcf-widget'
  const find = selector => box.querySelector(selector)
  const steps = ['Read', 'Reflect', 'Pray', 'Rest']
  const numerals = ['I', 'II', 'III', 'IV']
  const arrow = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 3l7 7-7 7"/></svg>'
  box.innerHTML = `
    <summary>
      <svg class="lf-mark" aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <path d="M16 2v11M12 6h8M16 17Q11 13 2.5 13v12Q10 25 16 29q6-4 13.5-4V13Q21 13 16 17v12M6 17l6 1.8M6 21l6 1.8M20 18.8l6-1.8M20 22.8l6-1.8"/>
      </svg>
      <span>Lectio Divina</span>
      <svg class="lf-down" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6l7 7 7-7"/></svg>
    </summary>
    <div class="lf-body">
      <ol class="lf-track" aria-label="Prayer steps">
        ${steps.map((name,i)=>'<li><span aria-hidden="true">'+numerals[i]+'</span>'+name+'</li>').join('')}
      </ol>
      <section aria-labelledby="lf-lectio" class="lf-page">
        <p class="lf-stage">I. Lectio — Read</p>
        <h3 id="lf-lectio" tabindex="-1">Which word or phrase stays with you?</h3>
        <p>Read the passage slowly and attentively. Notice what stirs your heart, challenges you or draws you closer to God.</p>
        <label class="lf-label" for="lf-phrase">Optional text field — A word or phrase</label>
        <input id="lf-phrase" type="text" maxlength="300" aria-describedby="lf-lectio" autocomplete="off" spellcheck="false">
      </section>
      <section aria-labelledby="lf-meditatio" class="lf-page" hidden>
        <p class="lf-stage">II. Meditatio — Reflect</p>
        <h3 id="lf-meditatio" tabindex="-1">Where do you recognize your own need for God's grace in this passage?</h3>
        <p id="lf-anchor" hidden></p>
        <p>What do you share with the people in this reading? Perhaps a fear, a longing, a temptation, a sorrow or a calling beyond your own strength.</p>
        <p>What does this passage reveal about how God meets that need through Christ?</p>
        <label class="lf-label" for="lf-response">Optional text field — What’s on my heart</label>
        <textarea id="lf-response" rows="2" maxlength="1000" aria-describedby="lf-meditatio" autocomplete="off" spellcheck="false"></textarea>
      </section>
      <section aria-labelledby="lf-oratio" class="lf-page" hidden>
        <p class="lf-stage">III. Oratio — Pray</p>
        <h3 id="lf-oratio" tabindex="-1">What would you like to say to the Lord?</h3>
        <p>God has spoken to you through his Word. Now respond to him in your own words.</p>
        <p>Perhaps you wish to give thanks, seek forgiveness, express a longing, surrender a burden or ask for the grace to live what you have heard.</p>
        <p class="lf-invitation"><em>Speak freely and honestly. He already knows your heart.</em></p>
      </section>
      <section aria-labelledby="lf-contemplatio" class="lf-page" hidden>
        <p class="lf-stage">IV. Contemplatio — Rest</p>
        <h3 id="lf-contemplatio" tabindex="-1">Rest in the presence of God.</h3>
        <p>Set aside your words and reflections for a moment. Rest quietly in the presence of the One who loves you.</p>
        <p>If your mind wanders, gently return to the word or phrase that first stirred your heart.</p>
        <p class="lf-label" id="lf-timer-label">Silent prayer timer — 1, 3 or 5 minutes.</p>
        <div class="lf-presets" role="group" aria-labelledby="lf-timer-label">
          ${[1,3,5].map(m=>'<button type="button" data-min="'+m+'" aria-label="'+m+' minute'+(m>1?'s':'')+'">'+m+'m</button>').join('')}
        </div>
        <div id="lf-time" role="timer" aria-label="Time remaining">01:00</div>
        <div class="lf-controls">
          <button type="button" class="lf-solid" id="lf-start">Start</button>
          <button type="button" class="lf-border" id="lf-reset">Reset</button>
        </div>
        <small id="lf-bell" role="status"></small>
      </section>
      <div class="lf-move">
        <button type="button" class="lf-back" hidden>${arrow} Back</button>
        <button type="button" class="lf-next lf-solid"><span>Continue</span> ${arrow}</button>
      </div>
    </div>`

  const phrase = find('#lf-phrase'), anchor = find('#lf-anchor')
  const response = find('#lf-response')

  // Work from a deadline so a delayed browser update does not add time.
  const timer = find('#lf-time'), start = find('#lf-start'), bell = find('#lf-bell')
  const presets = [...box.querySelectorAll('[data-min]')]
  let duration = 60000, left = duration, ends = 0, interval = 0
  let audio = null, sound = null
  function cancelBell() {
    if (sound) {
      for (const tone of sound) {
        try { tone.stop() } catch {}
      }
      sound = null
    }
  }
  // One softly struck bell with fading, slightly inharmonic partials.
  function scheduleBell(at) {
    cancelBell()
    sound = []
    for (const [hz,volume,decay] of [[523.25,.064,3.1],[1049,.019,2.1],[1438,.008,1.35],[2198,.003,.7]]) {
      const osc = audio.createOscillator(), gain = audio.createGain()
      osc.type = 'sine'
      osc.frequency.value = hz
      gain.gain.setValueAtTime(0,at)
      gain.gain.linearRampToValueAtTime(volume,at+.023)
      gain.gain.exponentialRampToValueAtTime(.00001,at+decay)
      osc.connect(gain).connect(audio.destination)
      osc.start(at)
      osc.stop(at+decay+.05)
      sound.push(osc)
    }
  }
  function paintTimer() {
    const seconds = Math.ceil(left/1000)
    timer.textContent = String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
    start.textContent = ends ? 'Pause' : left && left<duration ? 'Resume' : 'Start'
    for (const button of presets) button.setAttribute('aria-pressed',String(+button.dataset.min*60000===duration))
  }
  function tick() {
    if (!ends) return
    left = Math.max(0,ends-Date.now())
    if (left===0) {
      clearInterval(interval)
      ends = 0
      bell.textContent = 'Your time of silence is complete.'
    }
    paintTimer()
  }
  function pause() {
    if (!ends) return
    tick()
    if (!ends) return
    clearInterval(interval)
    ends = 0
    cancelBell()
    bell.textContent = 'Paused'
    paintTimer()
  }
  function reset() {
    clearInterval(interval)
    ends = 0
    left = duration
    cancelBell()
    bell.textContent = ''
    paintTimer()
  }
  start.onclick = ()=>{
    if (ends) return pause()
    if (!left) reset()
    ends = Date.now()+left
    const deadline = ends
    bell.textContent = ''
    const silent = ()=>{if (ends===deadline) bell.textContent = 'The timer is running without sound.'}
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!audio || audio.state==='closed') audio = new Audio()
      const ready = audio.state==='running' ? Promise.resolve() : audio.resume()
      ready.then(()=>{
        if (deadline!==ends || !ends) return
        const seconds = (ends-Date.now())/1000
        if (seconds>0) scheduleBell(audio.currentTime+seconds)
      }).catch(silent)
    } catch { silent() }
    paintTimer()
    interval = setInterval(tick,200)
  }
  find('#lf-reset').onclick = reset
  for (const button of presets) button.onclick = ()=>{
    duration = Number(button.dataset.min)*60000
    reset()
  }

  // Progress is informational. Moving forward always takes one step.
  const pages = [...box.querySelectorAll('.lf-page')], progress = [...box.querySelectorAll('li')]
  const back = find('.lf-back'), next = find('.lf-next')
  let index = 0
  function display(step, focus = true) {
    if (index===3 && step!==3) pause()
    index = step
    pages.forEach((page,i)=>{
      page.hidden = i!==index
      if (i===index) progress[i].setAttribute('aria-current','step')
      else progress[i].removeAttribute('aria-current')
    })
    anchor.hidden = index!==1 || !phrase.value.trim()
    anchor.textContent = anchor.hidden ? '' : '“'+phrase.value.trim()+'”'
    back.hidden = !index
    next.classList.toggle('lf-done',index===3)
    next.querySelector('span').textContent = index===3 ? 'Finish' : 'Continue'
    if (focus) {
      pages[index].querySelector('h3').focus({preventScroll:true})
      box.scrollIntoView({block:'start'})
    }
  }
  function clearDraft() {
    reset()
    phrase.value = response.value = ''
    display(0,false)
    box.open = false
  }
  back.onclick = ()=>{ if (index>0) display(index-1) }
  next.onclick = ()=>{
    if (index<3) return display(index+1)
    if (ends && !window.confirm('End this time of silence?')) return
    clearDraft()
    find('summary').focus({preventScroll:true})
    box.scrollIntoView({block:'nearest'})
  }
  box.addEventListener('toggle',()=>{if (box.open) tick()})
  function detach() {
    pause()
    box.remove()
  }
  function destroy() {
    detach()
    clearDraft()
    if (audio && audio.state!=='closed') audio.close().catch(()=>{})
  }
  display(0,false)
  paintTimer()
  return {element:box,detach,destroy}
}
