import { useMemo, useState, useEffect, useRef } from 'react';
import { GARDEN_STAGES, plantGarden, getGardenProgress } from './readingGarden.js';
import './readingGarden.css';

function PumpkinArt({ stage, name, badge, small, hat }) {
  const size = stage === 3 ? .68 : stage === 4 ? .86 : 1;
  return <svg className="garden-art" viewBox="0 0 320 230" role="img" aria-label={`${name}: ${GARDEN_STAGES[stage].title}`}>
    <defs>
      <radialGradient id="garden-lamp"><stop stopColor="#f9d99c" stopOpacity=".55"/><stop offset="1" stopColor="#f9d99c" stopOpacity="0"/></radialGradient>
      <linearGradient id="garden-skin" x2=".2" y2="1"><stop stopColor="#f0ad58"/><stop offset="1" stopColor="#b9572f"/></linearGradient>
    </defs>
    <circle className="keeper-light" cx="160" cy="118" r="105" fill="url(#garden-lamp)"/>
    {!small && <path d="M33 198H287" stroke="#ad8e6a" strokeWidth="3" strokeLinecap="round"/>}
    <ellipse cx="160" cy="199" rx="103" ry="11" fill="#4f382b" opacity=".12"/>
    <g fill="#c4a577"><path d="M50 57l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M258 93l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="239" cy="47" r="2"/><circle cx="75" cy="110" r="2"/></g>
    <g className="keeper-breathe">
      {stage === 0 && <><path d="M117 151H203L193 194H127Z" fill="#ad7859"/><path d="M111 147Q160 134 209 147V157H111Z" fill="#d09a71"/><ellipse cx="160" cy="146" rx="43" ry="7" fill="#5b4030"/><path d="M151 143Q152 128 169 132Q174 145 151 143" fill="#e9c18b"/></>}
      {(stage === 1 || stage === 2) && <><path d="M117 151H203L193 194H127Z" fill="#ad7859"/><path d="M111 147Q160 134 209 147V157H111Z" fill="#d09a71"/><ellipse cx="160" cy="146" rx="43" ry="7" fill="#5b4030"/><path d="M160 147Q153 112 163 87" fill="none" stroke="#527653" strokeWidth="6" strokeLinecap="round"/><path d="M159 121Q118 128 123 92Q153 91 159 121M161 109Q200 116 202 80Q174 76 161 109" fill="#7d9c68"/><path d="M128 97L154 116M196 85L167 104" fill="none" stroke="#a8bd89" strokeWidth="2"/>{stage === 2 && <g transform="translate(164 70)"><g fill="#efbc60"><ellipse cy="-13" rx="10" ry="18"/><ellipse cx="14" cy="-3" rx="18" ry="10" transform="rotate(30)"/><ellipse cx="-14" cy="-3" rx="18" ry="10" transform="rotate(-30)"/><ellipse cy="13" rx="13" ry="18"/></g><circle r="10" fill="#ac773c"/></g>}</>}
      {stage >= 3 && <g transform={`translate(160 190) scale(${size}) translate(-160 -190)`}>
        <path d="M160 92Q155 64 175 57" fill="none" stroke="#5b7047" strokeWidth="11" strokeLinecap="round"/>
        <path className="keeper-wave" d="M167 79Q191 39 218 60Q209 91 167 79" fill="#819460"/>
        <path d="M158 87Q121 72 100 103Q71 120 85 157Q87 196 127 197Q159 211 189 196Q229 197 234 158Q249 120 218 101Q195 74 158 87" fill="url(#garden-skin)" stroke="#a95b32" strokeWidth="2"/>
        <path d="M133 91Q103 142 131 195M157 90Q143 143 158 202M183 90Q207 142 186 196M213 106Q230 147 211 185" fill="none" stroke="#a84e2d" strokeWidth="3" opacity=".45"/>
        <path d="M109 110Q97 122 98 135" fill="none" stroke="#ffd290" strokeWidth="5" strokeLinecap="round" opacity=".7"/>
        {stage >= 4 && <><g className="keeper-blink"><ellipse cx="130" cy="140" rx="7" ry="10" fill={stage === 5 ? '#ffe1a1' : '#47372e'}/><ellipse cx="190" cy="140" rx="7" ry="10" fill={stage === 5 ? '#ffe1a1' : '#47372e'}/></g><path d="M148 163Q160 175 173 162" fill="none" stroke={stage === 5 ? '#ffe1a1' : '#6d3d2a'} strokeWidth="4" strokeLinecap="round"/><ellipse cx="116" cy="156" rx="10" ry="5" fill="#ed9b75" opacity=".65"/><ellipse cx="204" cy="156" rx="10" ry="5" fill="#ed9b75" opacity=".65"/></>}
        {stage === 5 && <><path d="M111 191Q136 183 160 193Q184 183 209 191V210Q184 202 160 212Q136 202 111 210Z" fill="#f8edd5" stroke="#806047" strokeWidth="2"/><path d="M160 193V211" stroke="#806047" strokeWidth="2"/></>}
      </g>}
      {badge && <Medal/>}{hat}
    </g>
    {!small && <><g transform="translate(37 174) rotate(-8)"><rect width="35" height="17" rx="3" fill="#7b8871"/><path d="M4 4H32M4 9H32" stroke="#d9dfca" strokeWidth="2"/></g>
    <g transform="translate(252 166) rotate(7)"><rect width="28" height="25" rx="3" fill="#a18175"/><path d="M7 2V23" stroke="#d7b69c" strokeWidth="2"/></g>
    </>}
  </svg>;
}

function Medal(){
 return <path className="keeper-light" fill="#ffe194" stroke="#bf802b" strokeWidth="2" d="M206 120l4 9 10 1-8 7 2 10-8-5-9 5 2-10-8-7 11-1Z"/>
}
function Art({id,stage,name,badge,small=false,crown}){
 const s=stage;
 const hat=crown&&<g transform={'translate(160 '+(id==='pumpkin'?62:id==='fly'?86:id==='dragon'?46:21)+')'}><path fill="#f3bf59" stroke="#a5682b" strokeWidth="2" d="M-19 6l-6-24 15 10L0-24 10-8 25-18 19 6Z"/><circle r="4" fill="#ad514a"/></g>;
 if(id==='pumpkin')return <PumpkinArt stage={s} name={name} badge={badge} small={small} hat={hat}/>;
 const snow=id==='snow', fly=id==='fly';
 return <svg viewBox="0 0 320 230" role="img" aria-label={name} className="garden-art">
 <defs>
 <radialGradient id="ice" cx=".35" cy=".24" r=".78"><stop stopColor="#fff"/><stop offset=".64" stopColor="#e9f8ff"/><stop offset="1" stopColor="#9cc5db"/></radialGradient>
 <radialGradient id="honey"><stop stopColor="#fffcbd"/><stop offset="1" stopColor="#ffbf50" stopOpacity="0"/></radialGradient>
 </defs>
 {!small && <>
 <path d="M0 16Q160 92 320 16" stroke="#718681" strokeWidth="1.6" fill="none"/>
 {Array.from({length:10},(_,i)=><g key={i} style={{animationDelay:-i*.71+'s'}} className="keeper-light"><circle cx={16+i*32} cy={54-38*((i-4.5)/5)**2} r="14" fill="url(#honey)"/><circle cx={16+i*32} cy={54-38*((i-4.5)/5)**2} r="3" fill="#fff3b7"/></g>)}
 {snow && Array.from({length:26},(_,i)=><circle key={i} className="keeper-flake" cx={10+i*83%300} cy="-5" r={1+i%3*.55} fill="white" style={{animationDelay:-i*1.3+'s',animationDuration:5+i%5+'s'}}/>)}
 <path d="M0 195Q70 168 160 193T320 182V230H0Z" fill={snow?'#d1e8f4':'#81a88e'}/>
 <g transform="translate(48 160)" stroke="#624739" strokeWidth="3"><circle cy="-9" r="7" fill="none"/><rect x="-13" width="26" height="32" fill="#ffbe63" rx="4"/><path d="M-17 1L0-12 17 1ZM-17 32h34v4h-34" fill="#4a3733"/><circle className="keeper-light" cy="15" r="37" fill="url(#honey)" stroke="none"/></g>
 </>}
 <ellipse cx="160" cy="202" rx="73" ry="9" fill="#213248" opacity=".22"/>
 {snow?<g strokeLinejoin="round" strokeLinecap="round">
 <ellipse cx="160" cy={s?168:185} rx={s?54:21} ry={s?36:19} fill="url(#ice)"/>
 {s>=2&&<g className="keeper-breathe">
 {s>=3&&<g fill="none" stroke="#795544" strokeWidth="5"><path d="M130 131L83 105M98 113L96 98"/><path className="keeper-wave" d="M190 131L231 98M219 108L239 110"/></g>}
 <ellipse cx="160" cy="126" rx="43" ry="34" fill="url(#ice)"/>
 {[128,144,169].map(y=><circle key={y} cx="160" cy={y} r="4" fill="#34485d"/>)}
 {s>=3&&<g className={s===6?'keeper-nod':''}><circle cx="160" cy="78" r="35" fill="url(#ice)"/>
 {s>=4&&<>
 <path d="M133 102Q160 112 188 101L191 114Q160 127 129 114ZM178 113l10 36 14-4-13-37" fill="#bb4247" stroke="#993641" strokeWidth="2"/>
 <g className="keeper-blink" fill="#273949"><ellipse cx="146" cy="75" rx="3.6" ry="5"/><ellipse cx="174" cy="75" rx="3.6" ry="5"/></g>
 <path d="M158 79l-21 7 23 1Z" fill="#ee883b"/><path d="M154 93q8 6 16-2" stroke="#425064" strokeWidth="2" fill="none"/>
 <ellipse cx="181" cy="85" rx="6" ry="3" fill="#f3a293"/>
 </>}
 {s>=5&&<><path d="M125 58Q138 3 182 26L197 62Z" fill="#286562"/><rect x="122" y="52" width="76" height="13" rx="6" fill="#448982"/><circle cx="185" cy="22" r="10" fill="#ffe7bc"/></>}
 </g>}
 </g>}
 </g>:fly?<g>
 <rect x="105" y="59" width="110" height="142" rx="27" stroke="#bce6d6" fill="#a7eada" fillOpacity=".15" strokeWidth="3"/><rect x="113" y="49" width="94" height="17" rx="6" fill="#946845"/>
 <g className="keeper-float"><circle className="keeper-light" cx="160" cy="136" r={14+s*10} fill="url(#honey)"/><circle cx="160" cy="136" r={5+2*s} fill="#ffde58"/>
 {s>1&&<g fill="#e1fff6"><ellipse cx="139" cy="113" rx="18" ry="9"/><ellipse cx="181" cy="113" rx="18" ry="9"/></g>}
 {s>3&&<><circle cx="160" cy="110" r="15" fill="#394352"/><path d="M154 108h2m8 0h2" stroke="#fff" strokeWidth="4"/></>}</g>
 </g>:<g className="keeper-breathe">
 {s>2&&<path d="M122 165Q65 174 76 117L110 132 93 98Q146 109 142 154M193 158Q211 95 241 100L228 130 253 116Q260 172 193 158" fill="#79ac93"/>}
 <ellipse cx="160" cy="157" rx={31+s*3} ry="45" fill={s?'#92c694':'#ffecd3'}/>
 {s>1&&<><path d="M123 95l-7-40 29 27M175 83l30-28-9 43" fill="#ffbd79"/><ellipse cx="160" cy="103" rx="48" ry="38" fill="#b3d891"/>
 <path className="keeper-blink" d="M137 99v6m45-6v6" stroke="#283e37" strokeWidth="8" strokeLinecap="round"/><path d="M151 115q10 9 18 0" fill="none" stroke="#475345" strokeWidth="3"/></>}
 {s>3&&Array.from({length:s},(_,i)=><circle key={i} cx={127+i*12} cy={66-Math.sin(i*.65)*8} r="8" fill={i%2?'#ffcd81':'#f59999'}/>)}</g>}
 {s>=5&&<g className="keeper-read"><path d="M116 149Q139 146 160 158Q183 146 204 149V182Q182 180 160 192Q136 180 116 182Z" stroke="#843d38" strokeWidth="5" fill="#fff1d2"/><path d="M160 158V191" stroke="#ae8462" strokeWidth="2"/><path d="M124 159l25 6m-25 2 25 6m22-8 24-6m-24 14 24-6" stroke="#caaf89" strokeWidth="2"/></g>}
 {badge&&<Medal/>}{hat}
 </svg>
}

function chapters(lines){
 return lines.map(([title,story],i)=>({title,story,message:story,pages:[0,30,100,200,350,500,700][i],days:0}))
}
const family={
 snow:['Снежик','Зима',chapters([
 ['Первый снежок','За окном тихо. На подоконник упал комочек снега и попросил почитать вслух.'],
 ['Большой ком','Пока ты читал, снежок прокатился по двору. Теперь его едва можно обхватить руками.'],
 ['Второй этаж','Сверху устроился ком поменьше. Откуда-то взялись три пуговицы.'],
 ['Руки из веток','Ветер принёс две веточки. Одна уже тянется к полке.'],
 ['Тёплый шарф','Над морковкой блестят глаза. «А что стало с тем кораблём?» Оказывается, он всё слышал.'],
 ['Книга и шапочка','В кармане шапочки нашлась крошечная книга. Страницы пахнут хвоей.'],
 ['Хранитель зимних сказок','Снежик сам прочёл последнюю строчку и помахал тебе веточкой. Теперь его очередь читать на ночь.']])],
 dragon:['Листик','Весна',chapters([
 ['Яйцо','Под первой примулой нашлось тёплое яйцо.'],['Зелёная скорлупа','При каждом шорохе страниц яйцо качается.'],['Первый взгляд','Из скорлупы показались два рожка.'],['Крылья','Дракончик долетел до первой закладки.'],['Венок','Вместо огня он выдохнул горсть цветов.'],['Букварь','За вечер он выучил слово «ещё».'],['Хранитель весны','В каждом прочитанном томе остался засушенный цветок.']])],
 fly:['Искорка','Лето',chapters([
 ['Искра','В баночке мерцает летняя звезда.'],['Свет','Огонёк откликнулся на первую главу.'],['Крылышки','В тишине зашуршали два серебристых крыла.'],['Полёт','Огонёк научился летать вдоль строк.'],['Знакомство','Маленький светлячок подмигнул тебе.'],['Ночник','С его светом можно читать под одеялом.'],['Хранитель лета','Теперь даже зимой на полке будет светить июльский вечер.']])],
 pumpkin:['Тыквик','Осень',GARDEN_STAGES]
};
const record=(g,id)=>id==='pumpkin'?(g?.dormant?null:g):g?.friends?.[id];
const patch=(g,id,data)=>id==='pumpkin'?{...g,...data}:{...g,friends:{...g.friends,[id]:{...record(g,id),...data}}};
function Memory({m}){
 return <div className="keeper-memory"><strong>Вырос {m.day.split('-').reverse().join('.')} · {m.pages} стр. за {m.days} дн.</strong>
 <p>{m.titles.join(' · ')}</p></div>
}
function seats(garden){return garden?.residents??(garden?.resident?[garden.resident]:[])}
export function KeeperShelf({garden}){
 const ids=seats(garden);
 return <div className={ids.length>1?'keeper-ledge':'keeper-single'}>{ids.map(id=><Seat key={id} {...{garden,id}}/>)}</div>
}
function Seat({garden,id}){
 const ref=useRef(null),r=record(garden,id);
 if(!r?.memory)return null;
 return <><button type="button" className="keeper-seat" aria-label={'История — '+r.name} onClick={()=>ref.current.showModal()}>
 <Art id={id} stage={family[id][2].length-1} name={r.name} badge={r.badge} crown={r.crown} small/></button>
 <dialog ref={ref} className="shelf-dialog"><h2>{r.name}</h2><Memory m={r.memory}/><button className="shelf-btn" onClick={()=>ref.current.close()}>Закрыть</button></dialog></>
}
export default function ReadingGarden({garden,books,today,save,openShelf}){
 const season=Object.keys(family)[Math.floor(Number(today.slice(5,7))%12/3)];
 const [choice,choose]=useState(null);
 const id=choice||garden?.current||(garden?'pumpkin':season);
 const residents=seats(garden);
 const toggle=()=>{
   const removing=residents.includes(id);
   const next=removing?residents.filter(k=>k!==id):[...residents,id];
   save({...patch(garden,id,{memory:r.memory||progress[id].memory}),residents:next,resident:next[0]??null});
   if(!removing)openShelf();
 };
 const progress=useMemo(()=>Object.fromEntries(Object.entries(family).map(([k,[,,stages]])=>{
   const r=record(garden,k);
   return [k,r && getGardenProgress(r,books,today,stages)]
 })),[garden,books,today]);
 useEffect(()=>{
   let updated=garden;
   for(const [k,p] of Object.entries(progress)){
     if(p?.memory&&!record(garden,k).memory)updated=patch(updated,k,{memory:p.memory});
   }
   if(updated!==garden)save(updated);
 },[progress,garden,save]);
 const r=record(garden,id);
 const start=()=>{
   const fresh={...plantGarden(books,today),character:id,name:family[id][0]};
   const base=garden||{...plantGarden(books,today),dormant:true};
   save({...patch(base,id,fresh),current:id,...(id==='pumpkin'?{dormant:false}:{})});
 };
 return <section className="reading-garden" aria-labelledby="garden-title">
 <div className="keeper-home"><h3>Домик хранителей</h3><div>{Object.entries(family).map(([k,[label,time]])=>{
 const member=record(garden,k);
 return <button key={k} aria-pressed={id===k} onClick={()=>{choose(k);if(member)save({...garden,current:k})}}>
 <small>{time}{season===k?' ✦':''}</small>{member?.name||label}<small>{residents.includes(k)?'На полке':member?.memory?'Вырос':member?'Растёт':k===season?'Начать':({snow:'С декабря',dragon:'С марта',fly:'С июня',pumpkin:'С сентября'})[k]}</small></button>
 })}</div></div>
 <Profile key={id+(r?.plantedAt||'')} {...{id,r,openShelf,start}} p={progress[id]} available={season===id} seated={residents.includes(id)}
 update={data=>save(patch(garden,id,data))} seat={toggle}/>
 </section>
}
function Profile({available,id,r,p,update,seat,seated,start,openShelf}){
 const [expanded,setExpanded]=useState(false);
 const [label,time,stages]=family[id];
 const name=r?.name||label;
 const [draftName,setDraftName]=useState(name);
 const onRename=name=>update({name});
 const memory=r?.memory||p?.memory;
 const stage=memory?stages.length-1:p?.stageIndex||0;
 const next=stages[stage+1];
 return <>
 <div className="garden-main">
 <div className={'garden-picture keeper-'+id}><Art {...{id,stage,name}} badge={r?.badge} crown={r?.crown}/><span className="garden-revision">{time} · {stages[stage].title}</span></div>
 <div className="garden-content"><p className="garden-eyebrow">Сад историй · {stage+1} / {stages.length}</p>
 <h2 id="garden-title">{name}</h2><p className="garden-description">{stages[stage].message}</p>
 {!r&&!available?<p className="garden-note">Начало истории — {({snow:'1 декабря',dragon:'1 марта',fly:'1 июня',pumpkin:'1 сентября'})[id]}. Начатую историю можно продолжить в любое время.</p>:!r?<><button className="garden-primary" onClick={start}>{id==='pumpkin'?'Посадить семечко':id==='snow'?'Слепить Снежика':'Начать историю'}</button>
 <p className="garden-note">Новые страницы помогут всем начатым хранителям. Можно закончить в любом сезоне.</p></>:<>
 <div className="garden-counters"><span><strong>{p.pages}</strong> страниц</span><span><strong>{p.days}</strong> дней чтения</span></div>
 {next?<><progress aria-label="Рост хранителя" max="100" value={p.percent}/><p className="garden-next">Дальше — {next.title}. Осталось {Math.max(0,next.pages-p.pages)} стр.{next.days?' и '+Math.max(0,next.days-p.days)+' дн.':''}</p></>:<>
 <button className="garden-primary" onClick={seat}>{seated?'Вернуть в домик':'Поселить на книжной полке'}</button>
 {seated&&<button className="garden-secondary" onClick={openShelf}>Моя полка</button>}
 <p className="garden-note">Можно поселить всех четверых вместе. Места для книг останутся свободными.</p></>}
 <button type="button" className="garden-secondary" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?'Свернуть историю ↑':'История и стадии роста ↓'}</button>
 </>}
 </div></div>
 {r&&expanded&&<div className="garden-details">
 {memory&&<Memory m={memory}/>}
 {p.days>=10||r.badge?<button className="garden-secondary" onClick={()=>update({badge:!r.badge})}>{r.badge?'Снять золотую звезду':'Надеть золотую звезду'}</button>:<p className="garden-note">Золотая звезда откроется за 10 дней чтения.</p>}
 {memory&&p.pages>=1000||r.crown?<button className="garden-secondary" onClick={()=>update({crown:!r.crown})}>{r.crown?'Снять корону':'Надеть корону'}</button>:<p className="garden-note">Корона откроется взрослому хранителю за 1 000 страниц.</p>}
      <form className="garden-name" onSubmit={event => { event.preventDefault(); const nextName = draftName.trim(); if (nextName) onRename(nextName); }}>
        <label htmlFor="garden-name-input">Имя хранителя</label>
        <div><input id="garden-name-input" value={draftName} maxLength={24} onChange={event => setDraftName(event.target.value)} required/><button type="submit" className="garden-secondary">Сохранить имя</button></div>
      </form>
      <p className="garden-note">Считаются новые записи в дневнике с момента старта. Перерывы и смена сезона не прерывают рост. Домик входит в резервную копию.</p>
      <ol className="garden-chapters">{stages.map((item, index) => <li key={item.title} className={index <= stage ? 'is-open' : ''} aria-current={index === stage ? 'step' : undefined}>
        <div className="garden-chapter-top"><span className="garden-chapter-number">{index <= stage ? '✦' : index + 1}</span><div><h3>{item.title}</h3><p>{item.pages} стр.{item.days ? ' · '+item.days+' дн. чтения' : ''}</p></div><span className="garden-chapter-state">{index <= stage ? 'Открыто' : 'Впереди'}</span></div>
        {index <= stage && <p className="garden-story">{item.story}</p>}
      </li>)}</ol>
    </div>}
  </>;
}