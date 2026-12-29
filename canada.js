/* The publisher has one full passage per page. Related cards are only previews. */
window.EmmausCanada = (()=>{
  'use strict'
  const origin='https://readings.livingwithchrist.ca'
  const labels={reading:'First reading',psalm:'Psalm',reading2:'Second reading',gospel:'Gospel'}
  const address=(day,kind='reading')=>origin+'/daily-texts/'+kind+'/'+day
  const tidy=s=>String(s||'').replace(/[\s\u00a0]+/g,' ').trim()
  const validText=s=>typeof s==='string' && s.trim().length>=40 && s.length<70000 &&
    !/(?:please select another text|there is no .{1,30} for this date|no_text_content|404_message|read more$)/i.test(s.trim())
  function check(condition){if(!condition)throw Error('No complete Canadian reading set for this date')}
  function dateStamp(day){
    const d=new Date(day+'T12:00:00Z')
    return d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).replace(',','')
  }
  function validOrder(kinds){
    return ['reading,psalm,gospel','reading,psalm,reading2,gospel'].includes(kinds.join(','))
  }
  function parsePage(html,day,kind){
    check(typeof html==='string'&&html.length<2500000)
    const doc=new DOMParser().parseFromString(html,'text/html')
    const main=doc.querySelector('main .content-page')
    const title=tidy(main?.querySelector('h1.title-b')?.textContent)
       .replace(/(\bof [a-z]+), /i,'$1 ').replace(/ 0([1-9]), (\d{4})$/,' $1, $2')
    const label=tidy(main?.querySelector('h2.title-g')?.textContent)
    const stamp=' of '+dateStamp(day)
    check(title.endsWith(stamp)&&label.toLowerCase()===labels[kind].toLowerCase())
    const ref=title.slice(0,-stamp.length).trim()
    check(ref.length>1&&ref.length<250)
    const kinds=[...main.querySelectorAll('.texts-categories-side-bloc a[href]')].map(a=>{
      const link=new URL(a.getAttribute('href'),origin)
      const k=link.pathname.split('/')[2]
      check(Object.hasOwn(labels,k)&&link.origin+link.pathname===address(day,k))
      return k
    })
    check(validOrder(kinds)&&kinds.includes(kind))
    const nodes=main.querySelectorAll('.content-sizing-section')
    check(nodes.length===1)
    const body=nodes[0]
    body.querySelectorAll('script,style,noscript,iframe,svg,object,form').forEach(n=>n.remove())
    body.querySelectorAll('br').forEach(n=>n.replaceWith('\n'))
    body.querySelectorAll('p,div,li').forEach(n=>n.append('\n\n'))
    const text=body.textContent.split(/\r?\n/).map(tidy).join('\n').replace(/\n{3,}/g,'\n\n').trim()
    check(validText(text))
    return {kinds,row:{kind,ref,text}}
  }
  function validate(data,day){
    check(data?.date===day&&Array.isArray(data.rows)&&validOrder(data.rows.map(r=>r.kind)))
    for(const r of data.rows)check(validText(r.text)&&typeof r.ref==='string'&&r.ref.trim()&&r.ref.length<250)
    return data.rows
  }
  async function online(day,signal){
    const read=async kind=>{
      const url=address(day,kind)
      const resp=await fetch(url,{signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
      check(resp.ok)
      return parsePage(await resp.text(),day,kind)
    }
    const first=await read('reading')
    const pages=[first,...await Promise.all(first.kinds.slice(1).map(read))]
    check(pages.every(p=>p.kinds.join()===first.kinds.join()))
    return validate({date:day,rows:pages.map(p=>p.row)},day)
  }
  // Recheck our own static file on retry. Parse as data without executing it.
  async function published(day,signal){
    const response=await fetch('./canadian-days.js',{signal,cache:'no-store',credentials:'same-origin'})
    if(!response.ok)return
    const file=await response.text()
    const match=file.match(/^\s*window\.EMMAUS_CA\s*=\s*(\{[\s\S]*\});\s*$/)
    if(!match)return
    const record=JSON.parse(match[1])[day]
    if(record)return validate(record,day)
  }
  return {address,parsePage,validate,online,published}
})()
