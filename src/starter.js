export const catalog = [
  ["Дюна","Фрэнк Герберт","Фантастика",700],
  ["Мастер и Маргарита","Михаил Булгаков","Фэнтези",480],
  ["Маленький принц","Антуан де Сент-Экзюпери","Фэнтези",120],
  ["1984","Джордж Оруэлл","Фантастика",320],
  ["Сто лет одиночества","Габриэль Гарсиа Маркес","Магический реализм",500],
  ["Задача трех тел","Лю Цысинь","Фантастика",464],
  ["Джейн Эйр","Шарлотта Бронте","Роман",300],
  ["Преступление и наказание","Фёдор Достоевский","Проза",600],
  ["Проект Аве Мария","Энди Вейер","Фантастика",""],
  ["Бойцовский клуб","Чак Паланик","Триллер",168],
  ["Шантарам","Грегори Дэвид Робертс","Роман",850],
  ["Темный лес","Лю Цысинь","Фантастика",500],
  ["Тёмная Башня: Стрелок","Стивен Кинг","Фэнтези",300],
  ["Властелин Колец: Братство Кольца","Джон Рональд Руэл Толкин","Фэнтези",500],
  ["Шерлок Холмс: Этюд в багровых тонах","Артур Конан Дойл","Детектив",200],
  ["Убийство в Восточном экспрессе","Агата Кристи","Детектив",250],
  ["Алиса в Стране чудес","Льюис Кэрролл","Фэнтези",160],
  ["Гарри Поттер и философский камень","Джоан Роулинг","Фэнтези",399],
  ["Черный Обелиск","Эрих Мария Ремарк","Роман",479],
  ["Белые ночи","Фёдор Достоевский","Классическая литература",57],
  ["Противостояние","Стивен Кинг","Роман",300],
  ["Гиперион","Дэн Симмонс","Фантастика",521],
  ["Пикник на обочине","Аркадий и Борис Стругацкие","Научная фантастика",171],
  ["Поселок","Кир Булычев","Фантастика",""],
  ["Нетопырь","Ю Несбё","Детектив",""],
  ["Ведьмак \"Последнее желание\"","Анджей Сапковский","Фэнтези",""],
  ["Кричащая лестница","Джонатан Страуд","Фэнтези",""],
  ["Маленький свободный народец","Терри Пратчетт","Фэнтези",""],
  ["Стража! Стража!","Терри Пратчетт","Фэнтези",""],
  ["Сияние","Стивен Кинг","Фантастика",510],
  ["К Востоку от Эдема","Джон Стейнбек","Роман",""],
  ["Трудно быть Богом","Аркадий и Борис Стругацкие","Фантастика",""],
  ["Обитаемый остров","Аркадий и Борис Стругацкие","Фантастика",""],
  ["О мышах и людях","Джон Стейнбек","Проза",""],
  ["Скорбь Сатаны","Мария Корелли","Роман",""],
  ["Тысячу сияющих солнц","Халед Хоссейни","Современная проза",""],
  ["Географ глобус пропил","Алексей Иванов","Проза",""],
  ["Пока не остыл кофе","Тосикадзу Кавагути","Роман",""],
  ["Игрок","Фёдор Достоевский","Роман",""],
  ["Безмолвный пациент","Алекс Михаэлидес","Триллер",""],
  ["11/22/63","Стивен Кинг","Научная фантастика",976],
  ["Тень ветра","Карлос Руис Сафон","Детектив",""],
  ["Превращение","Франц Кафка","Классическая литература",""],
  ["Бедные люди","Фёдор Достоевский","Роман",149],
  ["Игра в Бисер","Герман Гессе","Роман",511],
  ["Собор Парижской Богоматери","Виктор Гюго","Роман",604],
  ["Иметь и не иметь","Эрнест Хэмингуэй","Роман",285],
  ["Лавр","Евгений Водолазкин","Роман",""],
  ["Зеленая миля","Стивен Кинг","Проза",""],
  ["История твоей жизни","Тед Чан","Фантастика",""]
];
const palette = [
 ['83351d','f3964a','fff0b4'],['162342','5369a4','f9ce87'],['15525b','358990','ffdd84'],
 ['481f29','bb3938','ffe6ba'],['204b3a','539768','ffdf92'],['30203f','99567b','ffcdac'],
 ['69304a','cc7367','fff2d6'],['233446','5389a2','ebdfb0']
];
function jacket(title,author,i){
 const [bg,mid,sun]=palette[i%palette.length].map(v=>'#'+v);
 const lines=[''];
 for(const word of title.split(' ')){
   if(lines.at(-1)&&lines.at(-1).length+word.length>13)lines.push('');
   lines[lines.length-1]+=(lines.at(-1)?' ':'')+word;
 }
 const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
 const size=Math.min(title.length<8?61:43,455/Math.max(...lines.map(s=>s.length)),128/lines.length);
 const stars=Array.from({length:21},(_,j)=>'<circle cx="'+(23+(j*97+i*37)%274)+'" cy="'+(206+(j*59+i*17)%182)+'" r="'+(1+j%3*.55)+'"/>').join('');
 const art=[
 '<circle cx="160" cy="301" r="73"/><path fill="'+mid+'" d="M0 315 Q99 298 320 410V480H0Z"/><path fill="'+bg+'" d="M0 409 Q220 309 320 346V480H0Z"/><path fill="none" stroke="'+sun+'" d="M0 415 Q190 327 320 353"/>',
 '<circle cx="190" cy="292" r="72"/><path fill="'+mid+'" d="M0 408V363H53V316L69 247 83 316V360H128V315L142 283 155 315V368H220V328L239 235 260 328V376H320V440Z"/><path fill="'+bg+'" d="M0 365L88 333 138 392 212 345 320 385V480H0Z"/>',
 '<g transform="rotate(-23 160 311)"><circle cx="160" cy="311" r="63" fill="'+mid+'" stroke="'+sun+'" stroke-width="3"/><ellipse cx="160" cy="311" rx="131" ry="17" stroke="'+sun+'" stroke-width="4" fill="none"/></g><path d="M210 216l6 17 17 6-17 5-6 18-6-18-17-5 17-6Z"/>',
 '<circle cx="160" cy="310" r="99" fill="'+mid+'"/><path d="M25 310Q160 174 295 310Q160 446 25 310"/><circle cx="160" cy="310" r="49" fill="'+bg+'"/><circle cx="145" cy="294" r="13"/>',
 '<g transform="translate(160 312)">'+Array.from({length:12},(_,j)=>'<ellipse transform="rotate('+j*30+')" cy="51" rx="18" ry="53" fill="'+mid+'" stroke="'+sun+'"/>').join('')+'<circle r="30"/></g>',
 '<circle cx="161" cy="309" r="81" fill="none" stroke="'+sun+'"/><circle cx="162" cy="309" r="42"/><circle cx="78" cy="259" r="25" fill="'+mid+'"/><circle cx="225" cy="374" r="29" fill="'+mid+'"/><path stroke="'+sun+'" d="M38 401L284 201"/>'
 ][i%6];
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="480" viewBox="0 0 320 480"><path fill="'+bg+'" d="M0 0H320V480H0Z"/><g fill="'+sun+'">'+stars+art+'</g><rect x="11" y="11" width="298" height="458" fill="none" stroke="'+sun+'" opacity=".65"/><g text-anchor="middle" fill="#fff5da" font-family="Georgia,serif"><text x="160" y="51" font-size="'+Math.min(22,454/author.length)+'">'+safe(author)+'</text>'+lines.map((s,j)=>'<text x="160" y="'+(141+size*.3+(j-(lines.length-1)/2)*size*1.04)+'" font-weight="bold" font-size="'+size+'">'+safe(s)+'</text>').join('')+'<text x="160" y="446" letter-spacing="4" font-size="12">LIBRIMORI</text></g></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
const originals=catalog.map(([title,author,genre,totalPages],i)=>({
 id:900000000000+i,starter:1,title,author,genre,totalPages,format:'paper',status:'wishlist',
 readPages:0,rating:0,log:[],tags:[],annotation:'',summary:'',quotes:'',seriesName:'',seriesIndex:'',seriesTotal:'',
 dateStarted:'',dateFinished:'',sketchnoteUrl:'',coverUrl:jacket(title,author,i)
}));
export const starterBooks=()=>originals.map(b=>({...b,log:[],tags:[]}));
export function removableBooks(books,shelfIds,plans){
 const keep=new Set(shelfIds.map(String));
 for(const plan of Object.values(plans||{}))for(const e of plan.entries)keep.add(String(e.bookId));
 return books.filter(b=>{
   const original=originals[b.id-900000000000];
   return b.starter===1 && original && !keep.has(String(b.id)) &&
     Object.keys(b).length===Object.keys(original).length &&
     Object.keys(original).every(key=>b[key]===original[key]||(['tags','log'].includes(key)&&Array.isArray(b[key])&&!b[key].length));
 });
}

export function createBookCover(title, author) {
 const name = String(title ?? '').trim().replace(/\s+/g, ' ');
 if (!name) return '';
 const byline = String(author ?? '').trim().replace(/\s+/g, ' ');
 const hash = Array.from(name + '|' + byline).reduce((n, ch) => (Math.imul(n, 31) + ch.codePointAt(0)) >>> 0, 0);
 const shorten = (value, max) => Array.from(value).length > max ? Array.from(value).slice(0, max - 1).join('') + '…' : value;
 return jacket(shorten(name, 104), shorten(byline, 53), hash % 48);
}
