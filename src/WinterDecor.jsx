import './winter.css';

const bulbs = ['gold', 'ice', 'rose', 'gold', 'ice'];
const crystals = ['❄︎', '❅', '❆', '❅', '❄︎', '❆'];

export function WinterGarland() {
  return <div className="winter-garland" aria-hidden="true">
    {[0, 1, 2, 3].map(group => <div key={group} className="winter-garland-loop">
      {bulbs.map((color, i) => <span key={i} className={`winter-bulb winter-bulb-${color}`} style={{ '--drop': `${[2, 7, 9, 7, 2][i]}px`, '--tilt': `${(i - 2) * -12}deg` }} />)}
    </div>)}
  </div>;
}

export function WinterBanner() {
  return <section className="winter-banner" aria-labelledby="winter-title">
    <div className="winter-window" aria-hidden="true">
      {crystals.map((flake, index) => <span key={index}>{flake}</span>)}
    </div>
    <div className="winter-banner-copy">
      <h2 id="winter-title">Зимняя библиотека</h2>
      <p>За окном снег. Самое время открыть книгу.</p>
    </div>
  </section>;
}
