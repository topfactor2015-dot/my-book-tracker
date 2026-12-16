import './welcome.css';
export default function Welcome({items,onOpen,onAll,onClear,compact=false}){
 if(!items.length)return null;
 return <section className={'welcome-books'+(compact?' compact':'')} aria-label="Стартовая подборка">
 <div className="welcome-top">
 <h2>{compact?'Стартовая подборка':'С чего начнём?'}</h2>
 {!compact&&<button onClick={onAll}>Все книги →</button>}
 </div>
 {!compact&&<>
 <p>Выберите книгу, чтобы начать читать или отметить её прочитанной.</p>
 <div className="welcome-strip">
 {items.slice(0,12).map(b=><button key={b.id} onClick={()=>onOpen(b)} aria-label={'Открыть — '+b.title}>
 <img src={b.coverUrl} alt={b.title} width="120" height="180"/></button>)}
 </div></>}
 <div className="welcome-bottom"><span>В подборке · {items.length}</span><button onClick={onClear}>Убрать подборку</button></div>
 </section>
}
