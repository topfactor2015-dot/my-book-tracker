import { memo } from 'react';
import './winter.css';

const bulbs = ['gold', 'ice', 'rose', 'gold', 'ice'];
export const WinterSnow = memo(function WinterSnow() {
  return <div className="winter-snow" aria-hidden="true">
    {Array.from({ length: 42 }, (_, i) => {
      const speed = 13 + (i * 7 % 15);
      const side = i % 2 ? 1 : -1;
      const edge = i % 3 === 0;
      return <span key={i} style={{
        left: (edge ? 50 + side * (41 + i % 8) : (i * 38.2) % 100) + '%',
        '--wind': (edge ? 12 : 26) * -side + 'px',
        '--size': (edge ? 14 + i % 9 : 8 + i % 6) + 'px',
        '--strength': edge ? .64 : .28,
        animationDuration: speed + 's',
        animationDelay: -(i * .618 % 1) * speed + 's',
      }}>
        {i % 3 === 1 ? <i/> : <svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          {[0,60,120,180,240,300].map(angle => <path key={angle} transform={'rotate(' + angle + ')'} d="M0 0V-11 M-3 -8L0 -5L3 -8"/>)}
        </svg>}
      </span>;
    })}
  </div>;
});

export function WinterGarland() {
  return <div className="winter-garland" aria-hidden="true">
    {[0, 1, 2, 3].map(group => <div key={group} className="winter-garland-loop">
      {bulbs.map((color, i) => <span key={i} className={`winter-bulb winter-bulb-${color}`} style={{ animationDelay: -(group + i * 1.7) + 's', '--drop': `${[2, 7, 9, 7, 2][i]}px`, '--tilt': `${(i - 2) * -12}deg` }} />)}
    </div>)}
  </div>;
}

export function WinterBanner() {
  return <section className="winter-banner" aria-labelledby="winter-title">
    <svg className="winter-forest" aria-hidden="true" viewBox="0 0 360 150">
      <circle cx="236" cy="36" r="32" fill="#ffefc818"/>
      <circle cx="236" cy="36" r="19" fill="#fff1ce"/>
      {Array.from({length:42},(_,i)=><circle key={i} cx={(i*137)%360} cy={(i*53)%110} r={i%3*.42+.6} fill="#e2f5ff"/>)}
      <path d="M0 130Q98 62 205 110T360 87V150H0" fill="#8bb1ce"/>
      {[[70,133,.48],[115,135,.67],[172,136,1],[212,138,.58],[287,138,1.12],[334,138,.71]].map(([x,y,s])=>
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          {[0,1,2].map(n=><g key={n} transform={`translate(0 ${-5-26*n}) scale(${1-n*.19})`}>
            <path d="M0 -63L-34 0Q0 -12 34 0Z" fill="#183955"/>
            <path d="M0 -63L-23 -20L-6 -30L3 -25L10 -31L22 -22Z" fill="#d2e7fa"/>
          </g>)}
          {x===287 && <g fill="#ffdc84">
            <path d="M0 -111L3 -102L12 -102L5 -96L8 -87L0 -92L-8 -87L-5 -96L-12 -102L-3 -102Z"/>
            {[-6,7,-12,1,13,-19,-4,18].map((cx,i)=><circle key={i} cx={cx} cy={-69+i*7.7} r="2.4"/>)}
          </g>}
        </g>)}
      <path d="M0 133Q72 114 153 130T360 119V150H0" fill="#dbeeff"/>
    </svg>
    <div className="winter-banner-copy">
      <h2 id="winter-title">Зимняя библиотека</h2>
      <p>За окном снег. Самое время открыть книгу.</p>
    </div>
  </section>;
}
