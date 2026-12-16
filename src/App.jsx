import { generateCover } from './generatedCover.js';
import Welcome from './Welcome.jsx';
import { createBookCover, removableBooks } from './starter.js';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import IsbnLookup from './IsbnLookup.jsx';
import SnapshotPanel, { useLibrarySnapshots } from './SnapshotPanel.jsx';
import { downloadLibrary, libraryFilename, saveSnapshot, validateLibrary } from './snapshots.js';
import { pagesToLog, recordReadingProgress, getMonthlyReadingStats } from './readingProgress.js';
import { Library, Moon, Sun } from 'lucide-react';
import PersonalShelf from './PersonalShelf.jsx';
import { DEFAULT_SHELF, SHELF_LIMIT, shelfPages, collectPages, blankPage } from './personalShelf.js';
import './theme.css';
import AppearancePicker from './AppearancePicker.jsx';
import { WinterBanner, WinterGarland } from './WinterDecor.jsx';
import { useInteractionFeedback } from './InteractionFeedback.jsx';
import { playFeedback } from './feedback.js';
import useLibraryStorage from './useLibraryStorage.js';
import { prepareImage } from './imageUpload.js';
import LiveLibTop from './LiveLibTop.jsx';
import { createTopBook, findTopBook } from './liveLibTop.js';
import ReadingGarden from './ReadingGarden.jsx';
import MonthlyPlans from './MonthlyPlans.jsx';
import BookCalendar from './BookCalendar.jsx';
import { PageWheel, ReadingCelebration } from './ReadingDialogs.jsx';
import StarRating from './StarRating.jsx';
import DiaryBookCard from './DiaryBookCard.jsx';
import { returnBookToWishlist } from './returnToWishlist.js';
import { KeeperShelf } from './ReadingGarden.jsx';

const PlusIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const SearchIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
const XIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const CheckIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="20 6 9 17 4 12"></polyline></svg>;
const ChevronRightIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="9 18 15 12 9 6"></polyline></svg>;
const ChevronLeftIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="15 18 9 12 15 6"></polyline></svg>;
const BookOpenIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>;
const SmartphoneIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>;
const HeadphonesIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>;
const LayersIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 12 12 17 22 12"></polyline><polyline points="2 17 12 22 22 17"></polyline></svg>;
const TrophyIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 22} height={props.size || 22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>;
const TrashIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const TagIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 14} height={props.size || 14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>;
const ClockIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const CameraIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>;
const TargetIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>;
const PlayIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>;
const SquareIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>;
const Edit3Icon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 15} height={props.size || 15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>;
const ShuffleIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="16 3 21 3 21 8"></polyline><line x1="4" y1="20" x2="21" y2="3"></line><polyline points="21 16 21 21 16 21"></polyline><line x1="15" y1="15" x2="21" y2="21"></line><line x1="4" y1="4" x2="9" y2="9"></line></svg>;
const GridIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
const LayersBoxIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;
const DownloadIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>;
const UploadIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>;
const BarChart2Icon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 18} height={props.size || 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>;
const EyeIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 16} height={props.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>;
const FlameIcon = (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 20} height={props.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3z"></path></svg>;

const PREDEFINED_GENRES = [
  "Антиутопия", "Баллады", "Бизнес и экономика", "Биография и мемуары",
  "Детектив", "Детская литература", "Драма", "Здоровье и спорт",
  "Искусство и культура", "Исторический роман", "История", "Киберпанк",
  "Классическая литература", "Комиксы и графические романы", "Кулинария",
  "Любовный роман", "Магический реализм", "Мистика", "Наука и научпоп",
  "Научная фантастика", "Нон-фикшн", "Подростковая литература (YA)", "Поэма",
  "Поэзия", "Приключения", "Проза", "Психология", "Публицистика",
  "Путешествия", "Религия и духовность", "Роман", "Саморазвитие",
  "Сатира", "Современная проза", "Стихи", "Триллер", "Ужасы",
  "Фантастика", "Философия", "Фэнтези", "Эротика", "Эссе", "Юмор", "Другое"
];

const FORMATS = [
  { id: 'paper', label: 'Бумажная', icon: BookOpenIcon },
  { id: 'ebook', label: 'Электронная', icon: SmartphoneIcon },
  { id: 'audio', label: 'Аудио', icon: HeadphonesIcon },
  { id: 'combo', label: 'Комбо', icon: LayersIcon }
];

const STATUSES = [
  { id: 'wishlist', label: 'Виш-лист' },
  { id: 'reading', label: 'Читаю сейчас' },
  { id: 'rereading', label: 'Перечитываю' },
  { id: 'read', label: 'Прочитано' },
  { id: 'dropped', label: 'Брошено' }
];

const MOTIVATIONAL_STREAK = [
  "Каждая прочитанная страница меняет мышление. Вы на верном пути!",
  "Отличный темп чтения! Дисциплина творит настоящие чудеса.",
  "Чтение сегодня — это мудрость и сила завтра.",
  "Вы держите серию без единого пропуска — великолепный результат!",
  "Книги открывают нам миры, которые иначе невозможно увидеть.",
  "Еще один шаг к вашей годовой цели! Так держать.",
  "Привычка читать каждый день делает вас непобедимым."
];

const MOTIVATIONAL_NO_STREAK = [
  "Сделайте паузу и прочитайте хотя бы 5 страниц сегодня!",
  "Сегодня отличный день, чтобы открыть любимую книгу.",
  "Даже одна глава в день меняет всё. Начните прямо сейчас!",
  "Ваши книги ждут вас на полке!"
];

const formatDateKey = (dInput) => {
  if (!dInput) return '';
  if (typeof dInput === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dInput)) {
    return dInput.slice(0, 10);
  }
  const d = new Date(dInput);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getMoscowDate = () => {
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const moscowTime = new Date(utc + (3 * 3600000));
  moscowTime.setHours(0, 0, 0, 0);
  return moscowTime;
};

const getMoscowDateString = (daysAgo = 0) => {
  const d = getMoscowDate();
  d.setDate(d.getDate() - daysAgo);
  return formatDateKey(d);
};

const getPluralDays = (n) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return 'дней';
  if (mod10 === 1) return 'день';
  if (mod10 >= 2 && mod10 <= 4) return 'дня';
  return 'дней';
};

// Общие правила для поиска и сравнения авторов.
const cleanText = (value) => String(value ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
const normalizeSearchText = (value) => cleanText(value).toLocaleLowerCase('ru-RU').replace(/ё/g, 'е');
const AUTHOR_NAMES = new Map([
  ['федор достоевский', 'Фёдор Достоевский'],
  ['алексей сальников', 'Алексей Сальников'],
]);
const canonicalAuthor = (value) => AUTHOR_NAMES.get(normalizeSearchText(value)) || cleanText(value);
const normalizeBookAuthors = (items) => items.map(book => ({ ...book, author: canonicalAuthor(book.author) }));
const getUniqueAuthors = (items) => {
  const names = new Map();
  items.forEach(book => {
    const label = canonicalAuthor(book.author);
    const key = normalizeSearchText(label);
    if (key && !names.has(key)) names.set(key, label);
  });
  return [...names.values()].sort((a, b) => a.localeCompare(b, 'ru'));
};

export default function App() {
  useInteractionFeedback();
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('librimori_theme', theme);
    } catch {
      // The switch still works when browser storage is unavailable.
    }
  }, [theme]);

  const [activeTab, setActiveTab] = useState('diary'); // 'diary' | 'library' | 'analytics' | 'roulette' | 'tournament' | 'livelib'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'shelf' | 'personal'
  useEffect(() => { window.scrollTo(0, 0); }, [activeTab, viewMode]);
  const [statViewType, setStatViewType] = useState('months'); // 'months' | 'genres' | 'formats' | 'activity'
  
  const { data: storedLibrary, update: updateLibrary, status: storageStatus, retry: retryStorage } = useLibraryStorage(normalizeBookAuthors);
  const { books, goals, manualStreakBonus, garden = null, monthlyPlans = {}, personalShelf = null } = storedLibrary;
  const shelf = personalShelf ?? DEFAULT_SHELF;
  const setShelf = value => updateLibrary('personalShelf', value);
  const pages = useMemo(()=>shelfPages(shelf,books),[shelf,books]);
  const shelfIds = pages.flatMap(item=>item.ids);
  const [pageNo,goPage]=useState(0);
  const page=Math.min(pageNo,pages.length-1);
  const createPage=()=>{
    setShelf(collectPages([...pages,blankPage(pages)]));
    goPage(pages.length);
  };
  const showPersonalShelf = () => { setViewMode('personal'); setActiveTab('library'); };
  const [arrivingId, setArrivingId] = useState(null);
  const clearArrival = React.useCallback(() => setArrivingId(null), []);
  const putOnShelf = id => {
    if(shelfIds.includes(id))return;
    const updated=pages.slice();
    let dest=pages[page].ids.length<SHELF_LIMIT?page:pages.findIndex(item=>item.ids.length<SHELF_LIMIT);
    if(dest<0){dest=pages.length;updated.push(blankPage(pages))}
    updated[dest]={...updated[dest],ids:[id,...updated[dest].ids]};
    setShelf(collectPages(updated));
    goPage(dest);
    setArrivingId(id);
  };
  const setBooks = value => updateLibrary('books', value);
  const suggestions=useMemo(()=>removableBooks(books,shelfIds,monthlyPlans),[books,pages,monthlyPlans]);
  const clearSuggestions=()=>setCustomModal({
    type:'confirm',title:'Убрать книги из стартовой подборки ('+suggestions.length+')? Ваши книги, изменения, планы и книги на полках сохранятся.',
    onSubmit:()=>{
      const remove=new Set(suggestions.map(b=>b.id));
      setBooks(prev=>prev.filter(b=>!remove.has(b.id)));
      setCustomModal(null);
    }
  });
  const welcome=<Welcome items={suggestions} onClear={clearSuggestions}
    onOpen={book=>{setCurrentBook({...book,status:'reading'});setIsModalOpen(true)}}
    onAll={()=>{setFilter('all');setGenreFilter('all');setAuthorFilter('all');setSeriesFilter('all');setSearchQuery('');setViewMode('grid');setActiveTab('library')}}/>;
  const setMonthlyPlans = value => updateLibrary('monthlyPlans', previous => typeof value === 'function' ? value(previous || {}) : value);
  const setGoals = value => updateLibrary('goals', value);
  const setManualStreakBonus = value => updateLibrary('manualStreakBonus', value);
  const setGarden = value => updateLibrary('garden', value);

  const snapshotData = useMemo(() => ({ books, goals, manualStreakBonus, garden, monthlyPlans, personalShelf }), [books, goals, manualStreakBonus, garden, monthlyPlans, personalShelf]);
  const libraryRef = useRef(snapshotData);
  libraryRef.current = snapshotData;
  const snapshotError = useLibrarySnapshots(snapshotData, storageStatus.ready);
  const [isSnapshotsOpen, setIsSnapshotsOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [sketchnoteModalUrl, setSketchnoteModalUrl] = useState(null);
  const [currentBook, setCurrentBook] = useState(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState('');
  const imageRequest = useRef(0);
  const currentBookRef = useRef(currentBook);
  currentBookRef.current = currentBook;
  const [customModal, setCustomModal] = useState(null);
  const [returnedBook, setReturnedBook] = useState(null); 
  
  const [filter, setFilter] = useState('all'); 
  const [genreFilter, setGenreFilter] = useState('all');
  const [authorFilter, setAuthorFilter] = useState('all');
  const [seriesFilter, setSeriesFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [pageWheelBookId, setPageWheelBookId] = useState(null);
  const [celebratedBook, setCelebratedBook] = useState(null);
  const pageWheelBook = books.find(book => book.id === pageWheelBookId);
  const [logPagesInput, setLogPagesInput] = useState({});
  const [logPageMode, setLogPageMode] = useState({});
  const [logProgressErrors, setLogProgressErrors] = useState({});
  const [logMinutesInput, setLogMinutesInput] = useState({});
  const [selectedDate, setSelectedDate] = useState(() => getMoscowDate());
  const [currentMonth, setCurrentMonth] = useState(() => getMoscowDate());

  const [tournamentPhase, setTournamentPhase] = useState('setup');
  const [selectedForTournament, setSelectedForTournament] = useState([]);
  const [bracketSize, setBracketSize] = useState(4);
  const [currentRound, setCurrentRound] = useState([]);
  const [nextRound, setNextRound] = useState([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [tournamentWinner, setTournamentWinner] = useState(null);

  const [rouletteGenre, setRouletteGenre] = useState('all');
  const [rouletteBook, setRouletteBook] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const [activeTimer, setActiveTimer] = useState(null);
  const [timerDisplay, setTimerDisplay] = useState(0);

  const fileInputRef = useRef(null);

  useEffect(() => {
    let interval;
    if (activeTimer) {
      interval = setInterval(() => {
        setTimerDisplay(Math.floor((Date.now() - activeTimer.start) / 1000) + activeTimer.elapsed);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTimer]);

  const toggleTimer = (bookId) => {
    if (activeTimer && activeTimer.bookId === bookId) {
      const mins = Math.ceil(timerDisplay / 60);
      const currentInput = parseInt(logMinutesInput[bookId] || 0, 10);
      setLogMinutesInput(prev => ({ ...prev, [bookId]: currentInput + mins }));
      setActiveTimer(null);
      setTimerDisplay(0);
    } else {
      if (activeTimer) {
        const mins = Math.ceil(timerDisplay / 60);
        const currentInput = parseInt(logMinutesInput[activeTimer.bookId] || 0, 10);
        setLogMinutesInput(prev => ({ ...prev, [activeTimer.bookId]: currentInput + mins }));
      }
      setActiveTimer({ bookId, start: Date.now(), elapsed: 0 });
      setTimerDisplay(0);
    }
  };

  const formatTimer = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const readBooksList = useMemo(() => books.filter(b => b.status === 'read'), [books]);
  const activeBooks = useMemo(() => books.filter(b => b.status === 'reading' || b.status === 'rereading'), [books]);
  const wishlistBooks = useMemo(() => books.filter(b => b.status === 'wishlist'), [books]);
  const droppedBooks = useMemo(() => books.filter(b => b.status === 'dropped'), [books]);

  const uniqueAuthors = useMemo(() => getUniqueAuthors(books), [books]);
  const uniqueSeries = useMemo(() => Array.from(new Set(books.map(b => b.seriesName).filter(Boolean))).sort(), [books]);

  const readingDatesSet = useMemo(() => {
    const set = new Set();
    books.forEach(b => {
      if (b.log && Array.isArray(b.log)) {
        b.log.forEach(entry => {
          if ((entry.pages > 0 || entry.minutes > 0) && entry.date) {
            const key = formatDateKey(entry.date);
            if (key) set.add(key);
          }
        });
      }
    });
    return set;
  }, [books]);

  const { calculatedStreak, maxStreak, hasReadToday, totalStreak } = useMemo(() => {
    const today = getMoscowDate();
    const todayStr = formatDateKey(today);
    const isTodayRead = readingDatesSet.has(todayStr);

    let streak = 0;
    const checkDate = new Date(today);

    // If today hasn't been read yet, start checking from yesterday
    if (!isTodayRead) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Step day by day backwards regardless of month borders
    while (true) {
      const dStr = formatDateKey(checkDate);
      if (readingDatesSet.has(dStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Calculating all-time maximum streak
    const sortedDates = Array.from(readingDatesSet).sort();
    let maxS = 0;
    let currentRun = 0;
    let prevDate = null;

    sortedDates.forEach(dStr => {
      const parts = dStr.split('-').map(Number);
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      if (!prevDate) {
        currentRun = 1;
      } else {
        const diffDays = Math.round((d.getTime() - prevDate.getTime()) / (1000 * 3600 * 24));
        if (diffDays === 1) {
          currentRun++;
        } else if (diffDays > 1) {
          currentRun = 1;
        }
      }
      prevDate = d;
      if (currentRun > maxS) maxS = currentRun;
    });

    const finalStreak = Math.max(0, streak + manualStreakBonus);

    return {
      calculatedStreak: streak,
      totalStreak: finalStreak,
      currentStreak: finalStreak,
      maxStreak: Math.max(maxS, finalStreak),
      hasReadToday: isTodayRead
    };
  }, [readingDatesSet, manualStreakBonus]);

  const filteredBooks = useMemo(() => {
    const query = normalizeSearchText(searchQuery);
    return books.filter(book => {
      const statusMatch = filter === 'all' || 
        book.status === filter || 
        (filter === 'reading' && (book.status === 'reading' || book.status === 'rereading'));
      const genreMatch = genreFilter === 'all' || book.genre === genreFilter;
      const authorMatch = authorFilter === 'all' || normalizeSearchText(book.author) === normalizeSearchText(authorFilter);
      const seriesMatch = seriesFilter === 'all' || book.seriesName === seriesFilter;
      const tagMatch = tagFilter === 'all' || (book.tags && book.tags.includes(tagFilter));
      const searchMatch = !query || [book.title, book.author, book.seriesName]
        .some(value => normalizeSearchText(value).includes(query));
        
      return statusMatch && genreMatch && authorMatch && seriesMatch && tagMatch && searchMatch;
    });
  }, [books, filter, genreFilter, authorFilter, seriesFilter, tagFilter, searchQuery]);

  const todayMoscow = getMoscowDate();

  const monthlyStats = useMemo(() => getMonthlyReadingStats(books), [books]);

  const genreStats = useMemo(() => {
    const stats = {};
    readBooksList.forEach(b => {
      const g = b.genre || 'Другое';
      stats[g] = (stats[g] || 0) + 1;
    });
    return Object.entries(stats).sort((a, b) => b[1] - a[1]);
  }, [readBooksList]);

  const formatStats = useMemo(() => {
    const stats = { paper: 0, ebook: 0, audio: 0, combo: 0 };
    readBooksList.forEach(b => {
      if (stats[b.format] !== undefined) stats[b.format]++;
      else stats.paper++;
    });
    return stats;
  }, [readBooksList]);

  const weekdayStats = useMemo(() => {
    const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const fullDays = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
    const sums = [0, 0, 0, 0, 0, 0, 0];
    books.forEach(b => {
      if (b.log) {
        b.log.forEach(entry => {
          const d = new Date(entry.date);
          let dayIdx = d.getDay() - 1;
          if (dayIdx === -1) dayIdx = 6;
          sums[dayIdx] += (entry.pages || 0);
        });
      }
    });
    return days.map((day, idx) => ({ day, fullName: fullDays[idx], pages: sums[idx] }));
  }, [books]);

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; 
  };

  const daysInMonth = getDaysInMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  const firstDay = getFirstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  
  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i);
    d.setHours(0, 0, 0, 0);
    
    let pagesOnDate = 0;
    let minutesOnDate = 0;
    books.forEach(b => {
      if (b.log) {
        b.log.forEach(entry => {
          const entryDate = new Date(entry.date);
          entryDate.setHours(0, 0, 0, 0);
          if (entryDate.getTime() === d.getTime()) {
            pagesOnDate += entry.pages || 0;
            minutesOnDate += entry.minutes || 0;
          }
        });
      }
    });
    
    calendarDays.push({ date: d, pages: pagesOnDate, minutes: minutesOnDate });
  }

  let avgDivisor = daysInMonth;
  if (currentMonth.getFullYear() === todayMoscow.getFullYear() && currentMonth.getMonth() === todayMoscow.getMonth()) {
    avgDivisor = todayMoscow.getDate() || 1;
  }
  
  const totalPagesThisMonth = calendarDays.reduce((acc, day) => day ? acc + day.pages : acc, 0);
  const totalMinutesThisMonth = calendarDays.reduce((acc, day) => day ? acc + day.minutes : acc, 0);
  const avgPagesPerDay = Math.round(totalPagesThisMonth / avgDivisor);
  
  const totalReadBooks = readBooksList.length;
  const totalReadPages = books.reduce((sum, b) => sum + (b.readPages || 0), 0);
  const totalMinutesAllTime = books.reduce((sum, b) => {
    return sum + (b.log ? b.log.reduce((s, entry) => s + (entry.minutes || 0), 0) : 0);
  }, 0);

  const currentYear = todayMoscow.getFullYear();
  const readThisYear = readBooksList.filter(b => b.dateFinished && new Date(b.dateFinished).getFullYear() === currentYear).length;
  
  const targetMonthNum = currentMonth.getMonth();
  const targetYearNum = currentMonth.getFullYear();
  const readThisTargetMonth = readBooksList.filter(b => b.dateFinished && new Date(b.dateFinished).getMonth() === targetMonthNum && new Date(b.dateFinished).getFullYear() === targetYearNum);

  const selectedDateKey = formatDateKey(selectedDate);

  const pagesOnSelectedDateAllBooks = useMemo(() => {
    return books.reduce((sum, b) => {
      if (!b.log || !Array.isArray(b.log)) return sum;
      return sum + b.log.reduce((acc, entry) => {
        return formatDateKey(entry.date) === selectedDateKey ? acc + (Number(entry.pages) || 0) : acc;
      }, 0);
    }, 0);
  }, [books, selectedDateKey]);

  const minsOnSelectedDateAllBooks = useMemo(() => {
    return books.reduce((sum, b) => {
      if (!b.log || !Array.isArray(b.log)) return sum;
      return sum + b.log.reduce((acc, entry) => {
        return formatDateKey(entry.date) === selectedDateKey ? acc + (Number(entry.minutes) || 0) : acc;
      }, 0);
    }, 0);
  }, [books, selectedDateKey]);

  const todayDayNumber = todayMoscow.getDate();
  const dailyMotivation = totalStreak > 0 
    ? MOTIVATIONAL_STREAK[todayDayNumber % MOTIVATIONAL_STREAK.length]
    : MOTIVATIONAL_NO_STREAK[todayDayNumber % MOTIVATIONAL_NO_STREAK.length];

  const handleDateClick = (date) => {
    if (date <= todayMoscow) setSelectedDate(date);
  };

  const openNewBookModal = () => {
    imageRequest.current++;
    setImageBusy(false);
    setImageError('');
    setCurrentBook({
      id: Date.now(),
      title: '', author: '', genre: 'Проза', seriesName: '', seriesIndex: '', seriesTotal: '',
      status: 'wishlist', format: 'paper',
      totalPages: '', readPages: 0, rating: 0, annotation: '', summary: '', quotes: '', 
      coverUrl: '', sketchnoteUrl: '',
      tags: [], dateStarted: '', dateFinished: '', log: []
    });
    setIsModalOpen(true);
  };

  const shelfAction = (book, entry = null) => {
    const placed = book && shelfIds.includes(book.id);
    const label = placed ? '✓ На полке' : '+ На полку';
    const title = book?.title || entry?.title;
    const add = event => {
      event.stopPropagation();
      if(placed){goPage(pages.findIndex(item=>item.ids.includes(book.id)));return showPersonalShelf()}
      const target = book || createTopBook(entry);
      if (!book) {
        while (books.some(item => item.id === target.id)) target.id++;
        setBooks(previous => [...previous, target]);
      }
      putOnShelf(target.id);
    };
    return <button type="button" onClick={add}
      aria-label={(placed ? 'Открыть мою полку — ' : 'На полку — ') + title}
      title={placed ? 'Открыть мою полку' : 'Поставить на мою полку'}
      className={'min-h-10 rounded-xl px-1 text-[11px] font-bold border border-[var(--border-strong)] ' +
        (entry ? 'px-3 ' : 'w-full mt-1 ') +
        (placed ? 'bg-[var(--success-soft)] text-[var(--success-ink)]' : 'bg-[var(--inset)] text-[var(--accent)] hover:bg-[var(--border)]')}>
      {label}
    </button>;
  };

  const openTopBook = (entry, status = 'wishlist') => {
    imageRequest.current++;
    setImageBusy(false);
    setImageError('');
    setCurrentBook(findTopBook(entry, books) || createTopBook(entry, status));
    setIsModalOpen(true);
  };

  const handleImageUpload = async (event, field, kind) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const bookId = currentBook.id;
    const request = ++imageRequest.current;
    setImageBusy(true);
    setImageError('');
    try {
      const value = await prepareImage(file, kind);
      if (request === imageRequest.current) {
        setCurrentBook(prev => prev?.id === bookId ? { ...prev, [field]: value } : prev);
      }
    } catch (error) {
      if (request === imageRequest.current && currentBookRef.current?.id === bookId) setImageError(error.message);
    } finally {
      if (request === imageRequest.current) setImageBusy(false);
    }
  };

  const handleGenerateCover = async () => {
    const { id, title, author, annotation } = currentBook;
    if (!title.trim()) return;
    const request = ++imageRequest.current;
    setImageBusy(true);
    setImageError('');
    try {
      const coverUrl = await generateCover(title, author, annotation);
      if (request === imageRequest.current) {
        setCurrentBook(book => book?.id === id && book.title === title && book.author === author && book.annotation === annotation
          ? { ...book, coverUrl } : book);
      }
    } catch (error) {
      if (request === imageRequest.current) setImageError(error.message);
    } finally {
      if (request === imageRequest.current) setImageBusy(false);
    }
  };

  const handleSaveBook = (e) => {
    e.preventDefault();
    if (!currentBook.title || imageBusy) return;
    
    let updatedBook = { ...currentBook, author: canonicalAuthor(currentBook.author) };
    delete updatedBook.starter;
    if (!updatedBook.coverUrl) updatedBook.coverUrl = createBookCover(updatedBook.title, updatedBook.author);
    const todayStr = getMoscowDateString(0);
    const existingBook = books.find(b => b.id === updatedBook.id);
    
    if (!existingBook && (updatedBook.status === 'reading' || updatedBook.status === 'rereading') && !updatedBook.dateStarted) {
      updatedBook.dateStarted = todayStr;
    } else if (existingBook) {
      const wasActive = existingBook.status === 'reading' || existingBook.status === 'rereading';
      const isNowActive = updatedBook.status === 'reading' || updatedBook.status === 'rereading';
      
      if (!wasActive && isNowActive && !updatedBook.dateStarted) {
        updatedBook.dateStarted = todayStr;
      }
    }
    if (existingBook?.status !== 'read' && updatedBook.status === 'read' && !updatedBook.dateFinished) {
      updatedBook.dateFinished = todayStr;
      if (updatedBook.totalPages) updatedBook.readPages = updatedBook.totalPages;
    }

    if (existingBook) {
      setBooks(prev => prev.map(b => b.id === updatedBook.id ? updatedBook : b));
    } else {
      setBooks(prev => [...prev, updatedBook]);
      if (activeTab === 'library' && viewMode === 'personal') putOnShelf(updatedBook.id);
    }
    setIsModalOpen(false);
    if (existingBook && existingBook.status !== 'read' && updatedBook.status === 'read') setCelebratedBook(updatedBook);
  };

  const handleReturnToWishlist = (id) => {
    const apply = () => {
      const original = libraryRef.current.books.find(book => book.id === id);
      if (!original || !['reading', 'rereading'].includes(original.status)) return;
      setBooks(prev => prev.map(book => book.id === id ? returnBookToWishlist(book) : book));
      setReturnedBook(original);
      if (activeTimer?.bookId === id) setActiveTimer(null);
      setLogPagesInput(prev => ({ ...prev, [id]: '' }));
      setLogMinutesInput(prev => ({ ...prev, [id]: '' }));
      setLogProgressErrors(prev => ({ ...prev, [id]: '' }));
      setCustomModal(null);
    };
    const book = libraryRef.current.books.find(item => item.id === id);
    if (!book) return;
    if (book.log?.length || book.readPages > 0) {
      setCustomModal({ title: 'Вернуть «' + book.title + '» в виш-лист? Страницы, минуты и записи чтения этой книги будут сброшены и исключены из статистики и роста сада.', type: 'confirm', onSubmit: apply });
    } else apply();
  };

  const handleDeleteBook = (id) => {
    setCustomModal({
      title: 'Удалить эту книгу из библиотеки?',
      type: 'confirm',
      onSubmit: () => {
        setBooks(books.filter(b => b.id !== id));
        if(shelfIds.includes(id))setShelf(collectPages(pages.map(item=>({...item,ids:item.ids.filter(key=>key!==id)}))));
        setIsModalOpen(false);
        setCustomModal(null);
      }
    });
  };

  const handleLogProgress = (bookId) => {
    const input = logPagesInput[bookId] ?? '';
    const mode = logPageMode[bookId] || 'page';
    const minutes = logMinutesInput[bookId] ?? '';
    const logDateKey = formatDateKey(selectedDate);
    const current = libraryRef.current.books.find(book => book.id === bookId);
    if (!current) return;
    try {
      const next = recordReadingProgress(current, input, mode, minutes, logDateKey);
      if (next === current) return;
      if (current.status !== 'read' && next.status === 'read') setCelebratedBook(next);
    } catch (error) {
      setLogProgressErrors(prev => ({ ...prev, [bookId]: error.message }));
      return;
    }
    setBooks(prev => prev.map(book => {
      if (book.id !== bookId) return book;
      // Recalculate against the latest progress, including a queued earlier click.
      try { return recordReadingProgress(book, input, mode, minutes, logDateKey); }
      catch { return book; }
    }));
    setLogProgressErrors(prev => ({ ...prev, [bookId]: '' }));
    setLogPagesInput(prev => ({ ...prev, [bookId]: '' }));
    setLogMinutesInput(prev => ({ ...prev, [bookId]: '' }));
  };

  const handleQuickFinish = (bookId) => {
    const logDateKey = formatDateKey(selectedDate);
    const current = libraryRef.current.books.find(book => book.id === bookId);
    if (!current || current.status === 'read') return;
    setCelebratedBook(current);
    setBooks(previous => previous.map(b => {
      if (b.id === bookId && b.status !== 'read') {
        const remaining = (b.totalPages || 0) - (b.readPages || 0);
        const newLog = [...(b.log || [])];
        if (remaining > 0) {
          newLog.push({ date: logDateKey, pages: remaining, minutes: Math.round(remaining * 1.5) });
        }
        return { 
          ...b, readPages: b.totalPages, status: 'read', 
          log: newLog, dateFinished: b.dateFinished || logDateKey 
        };
      }
      return b;
    }));
  };

  const roulettePool = useMemo(() => {
    if (rouletteGenre === 'all') return wishlistBooks;
    return wishlistBooks.filter(b => b.genre === rouletteGenre);
  }, [wishlistBooks, rouletteGenre]);

  const spinRoulette = () => {
    if (roulettePool.length === 0) return;
    setIsSpinning(true);
    setRouletteBook(null);
    let counter = 0;
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * roulettePool.length);
      setRouletteBook(roulettePool[randomIndex]);
      counter++;
      playFeedback('tick');
      if (counter > 14) {
        clearInterval(interval);
        setIsSpinning(false);
      }
    }, 110);
  };

  const exportBackup = async () => {
    try {
      const result = await downloadLibrary(snapshotData, libraryFilename());
      if (result?.verified) setCustomModal({ title: 'Бэкап сохранён и проверен: ' + result.bytes.toLocaleString('ru-RU') + ' байт. Этот JSON можно загрузить на сайте.', type: 'info', onSubmit: () => setCustomModal(null) });
    } catch (error) {
      setCustomModal({ title: error.message || 'Не удалось сохранить бэкап. Выберите другую папку и повторите попытку.', type: 'info', onSubmit: () => setCustomModal(null) });
    }
  };

  const applyLibrary = (data) => {
    validateLibrary(data);
    setBooks(normalizeBookAuthors(data.books));
    if (data.goals) setGoals(data.goals);
    if (data.manualStreakBonus != null) setManualStreakBonus(data.manualStreakBonus);
    setGarden(data.garden ?? null);
    setMonthlyPlans(data.monthlyPlans ?? {});
    setShelf(data.personalShelf ?? null); goPage(0);
  };

  const importBackup = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isImporting) return;
    setIsImporting(true);
    let validFile = false;
    try {
      const parsed = validateLibrary(JSON.parse((await file.text()).replace(/^\uFEFF/, '')));
      // Normalize before writing a safety copy or changing the current library.
      const data = { ...parsed, books: normalizeBookAuthors(parsed.books) };
      validFile = true;
      await saveSnapshot(libraryRef.current, 'import');
      applyLibrary(data);
      setCustomModal({ title: 'Библиотека восстановлена. Предыдущая версия сохранена в снимках.', type: 'info', onSubmit: () => setCustomModal(null) });
    } catch {
      setCustomModal({
        title: validFile
          ? 'Не удалось сохранить снимок перед импортом. Данные не заменены. Скачайте JSON-бэкап и попробуйте снова.'
          : 'Не удалось прочитать файл резервной копии. Данные не заменены.',
        type: 'info', onSubmit: () => setCustomModal(null)
      });
    } finally { setIsImporting(false); }
  };

  const toggleTournamentSelection = (id) => {
    if (selectedForTournament.includes(id)) {
      setSelectedForTournament(selectedForTournament.filter(bookId => bookId !== id));
    } else {
      if (selectedForTournament.length < bracketSize) {
        setSelectedForTournament([...selectedForTournament, id]);
      }
    }
  };

  const startTournament = () => {
    if (selectedForTournament.length !== bracketSize) return;
    const participants = selectedForTournament.map(id => books.find(b => b.id === id)).filter(Boolean);
    for (let i = participants.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [participants[i], participants[j]] = [participants[j], participants[i]];
    }
    const firstRound = [];
    for (let i = 0; i < participants.length; i += 2) {
      firstRound.push([participants[i], participants[i + 1]]);
    }
    setCurrentRound(firstRound);
    setNextRound([]);
    setCurrentMatchIndex(0);
    setTournamentPhase('bracket');
    setTournamentWinner(null);
  };

  const selectWinner = (winnerBook) => {
    const updatedNextRound = [...nextRound, winnerBook];
    if (currentMatchIndex + 1 < currentRound.length) {
      setNextRound(updatedNextRound);
      setCurrentMatchIndex(currentMatchIndex + 1);
    } else {
      if (updatedNextRound.length === 1) {
        setTournamentWinner(updatedNextRound[0]);
        setTournamentPhase('winner');
      } else {
        const newRound = [];
        for (let i = 0; i < updatedNextRound.length; i += 2) {
          newRound.push([updatedNextRound[i], updatedNextRound[i + 1]]);
        }
        setCurrentRound(newRound);
        setNextRound([]);
        setCurrentMatchIndex(0);
      }
    }
  };

  const bookshelfShelves = useMemo(() => {
    const shelves = [];
    for (let i = 0; i < filteredBooks.length; i += 6) {
      shelves.push(filteredBooks.slice(i, i + 6));
    }
    return shelves;
  }, [filteredBooks]);



  if (!storageStatus.ready) return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)] p-8 flex flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">LibriMori</h1>
      <p role={storageStatus.error ? 'alert' : 'status'}>{storageStatus.error || 'Открываем сохранённую библиотеку…'}</p>
      {storageStatus.error && <button onClick={() => window.location.reload()} className="rounded-xl bg-[var(--button)] text-white px-5 py-3">Попробовать снова</button>}
    </main>
  );

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] font-sans pb-24 lg:pb-16 selection:bg-[var(--selection)]">
      
      {/* Top Header */}
      <div className="bg-[var(--panel)] border-b border-[var(--border)] sticky top-0 z-30 shadow-sm backdrop-blur-md bg-opacity-95">
        <WinterGarland />
        <div className="max-w-6xl mx-auto px-3 sm:px-4 flex justify-between items-center h-16">
          <div className="font-black text-lg sm:text-xl md:text-2xl text-[var(--accent)] tracking-tight flex items-center gap-1 sm:gap-2 cursor-pointer" onClick={() => setActiveTab('diary')}>
            <BookOpenIcon size={26} className="text-[var(--accent)] w-5 h-5 sm:w-[26px] sm:h-[26px]" />
            LibriMori
          </div>
          
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex bg-[var(--inset)] rounded-2xl p-1 shadow-inner border border-[var(--border-strong)]">
              <button onClick={() => setActiveTab('diary')} className={`px-3 md:px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${activeTab === 'diary' ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm' : 'text-[var(--secondary)] hover:text-[var(--ink)]'}`}>Дневник</button>
              <button onClick={() => setActiveTab('library')} className={`px-3 md:px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${activeTab === 'library' ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm' : 'text-[var(--secondary)] hover:text-[var(--ink)]'}`}>Библиотека</button>
              <button onClick={() => setActiveTab('analytics')} className={`px-3 md:px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${activeTab === 'analytics' ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm' : 'text-[var(--secondary)] hover:text-[var(--ink)]'}`}>Аналитика</button>
              <button onClick={() => setActiveTab('roulette')} className={`px-3 md:px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${activeTab === 'roulette' ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm' : 'text-[var(--secondary)] hover:text-[var(--ink)]'}`}>Рулетка</button>
              <button onClick={() => setActiveTab('tournament')} className={`px-3 md:px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${activeTab === 'tournament' ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm' : 'text-[var(--secondary)] hover:text-[var(--ink)]'}`}>Турнир</button>
              <button onClick={() => setActiveTab('livelib')} className={`px-3 md:px-4 py-2 rounded-xl text-xs md:text-sm font-bold transition-all ${activeTab === 'livelib' ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm' : 'text-[var(--secondary)] hover:text-[var(--ink)]'}`}>Топ-100</button>
            </div>

            <div className="flex items-center gap-1.5">
              <AppearancePicker />
              <button
                type="button"
                onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')}
                aria-label="Тёмная тема"
                aria-pressed={theme === 'dark'}
                title={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
                className="theme-toggle bg-[var(--inset)] hover:bg-[var(--border)] text-[var(--accent)] p-2.5 rounded-2xl transition-colors flex items-center justify-center border border-[var(--border-strong)] shadow-sm"
              >
                {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              </button>
              <button onClick={() => setIsSnapshotsOpen(true)} disabled={isImporting} title="Снимки библиотеки" className="bg-[var(--inset)] hover:bg-[var(--border)] text-[var(--heading)] p-2.5 rounded-2xl transition-colors flex items-center gap-1 text-xs font-bold border border-[var(--border-strong)] shadow-sm disabled:opacity-50">
                <LayersIcon size={16} aria-hidden="true" /> <span className="hidden sm:inline">Снимки</span>
              </button>
              <button onClick={exportBackup} title="Резервная копия библиотеки" className="bg-[var(--inset)] hover:bg-[var(--border)] text-[var(--secondary)] p-2.5 rounded-2xl transition-colors flex items-center gap-1 text-xs font-bold border border-[var(--border-strong)] shadow-sm">
                <DownloadIcon size={16} /> <span className="hidden lg:inline">Бэкап</span>
              </button>
              <button disabled={isImporting} onClick={() => fileInputRef.current && fileInputRef.current.click()} title="Восстановить из файла" className="bg-[var(--inset)] hover:bg-[var(--border)] text-[var(--secondary)] p-2.5 rounded-2xl transition-colors flex items-center gap-1 text-xs font-bold border border-[var(--border-strong)] shadow-sm disabled:opacity-50">
                <UploadIcon size={16} /> <span className="hidden lg:inline">Загрузить</span>
              </button>
              <input type="file" ref={fileInputRef} onChange={importBackup} accept=".json" className="hidden" />
            </div>
          </div>
        </div>
      </div>

      <main key={activeTab} className="pt-4 md:pt-8 max-w-6xl mx-auto px-4">
        <div role="status" aria-live="polite" className="mb-3 text-xs text-[var(--secondary)]">
          {storageStatus.saving ? 'Сохраняем изменения…' : storageStatus.error ? 'Есть несохранённые изменения' : 'Библиотека сохранена на этом устройстве'}
        </div>
        {storageStatus.error && <div role="alert" className="sticky top-16 z-40 mb-4 rounded-2xl border border-[var(--danger-ink)] bg-[var(--paper)] p-4 text-sm text-[var(--danger-ink)]">
          <p>{storageStatus.error}</p>
          <div className="mt-2 flex flex-wrap gap-4">
            <button onClick={exportBackup} className="underline font-bold">Скачать бэкап изменений</button>
            <button onClick={retryStorage} className="underline font-bold">Повторить сохранение</button>
          </div>
        </div>}
        {returnedBook && <div role="status" className="mb-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--paper)] p-3 text-sm text-[var(--heading)]">
          «{returnedBook.title}» возвращена в виш-лист.
          <button type="button" onClick={() => {
            setBooks(prev => prev.map(book => book.id === returnedBook.id && JSON.stringify(book) === JSON.stringify(returnBookToWishlist(returnedBook)) ? returnedBook : book));
            setReturnedBook(null);
          }} className="ml-3 underline font-bold">Отменить возврат</button>
          <button type="button" aria-label="Закрыть уведомление о возврате" onClick={() => setReturnedBook(null)} className="ml-3 underline">Закрыть</button>
        </div>}
        {snapshotError && <div role="alert" className="mb-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--paper)] p-3 text-sm text-[var(--danger-ink)]">{snapshotError} <button onClick={exportBackup} className="underline font-bold">Скачать бэкап</button></div>}
        
        {activeTab === 'livelib' && <LiveLibTop books={books} onOpenBook={openTopBook} shelfAction={shelfAction} />}

        {activeTab === 'book-calendar' && <BookCalendar books={books} today={getMoscowDateString(0)} dateKey={formatDateKey} onBack={() => setActiveTab('diary')} onOpenBook={book => { setCurrentBook(book); setIsModalOpen(true); }} />}

        {/* ================= DIARY TAB ================= */}
        {activeTab === 'diary' && (
          <div className="space-y-5 md:space-y-6">
            {!books.some(b=>['reading','rereading'].includes(b.status)) && welcome}
            <WinterBanner />
            <button type="button" onClick={() => setActiveTab('book-calendar')} className="flex w-full items-center justify-between gap-3 rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-4 text-left hover:bg-[var(--inset)] md:p-5">
              <span><span className="block font-bold text-[var(--heading)]">Книжный календарь</span><span className="mt-1 block text-sm text-[var(--secondary)]">Обложки прочитанных книг по дням</span></span>
              <ChevronRightIcon className="shrink-0 text-[var(--accent)]" />
            </button>
            <MonthlyPlans books={books} plans={monthlyPlans} onChange={setMonthlyPlans} onOpenBook={book => { setCurrentBook(book); setIsModalOpen(true); }} />
            <ReadingGarden key={garden?.plantedAt || 'not-planted'} garden={garden} books={books} today={getMoscowDateString(0)} save={setGarden} openShelf={showPersonalShelf} />
            
            {/* Reading Streak & Motivation Banner */}
            <div className="bg-[var(--panel)] border border-[var(--border)] p-4 md:p-5 rounded-3xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${totalStreak > 0 ? 'bg-[var(--danger-soft)] text-[var(--danger-ink)]' : 'bg-[var(--inset)] text-[var(--muted)]'}`}>
                  <FlameIcon size={26} className={totalStreak > 0 ? 'animate-pulse' : ''} />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm md:text-base font-black text-[var(--heading)]">
                      {totalStreak > 0 ? `Серия: ${totalStreak} ${getPluralDays(totalStreak)} без пропуска!` : 'Серия чтения ещё не начата'}
                    </span>
                    {maxStreak > 0 && (
                      <span className="text-[10px] font-bold bg-[var(--inset)] text-[var(--accent)] px-2.5 py-0.5 rounded-full border border-[var(--border-strong)]">
                        Рекорд: {maxStreak} {getPluralDays(maxStreak)}
                      </span>
                    )}
                    <button 
                      onClick={() => {
                        setCustomModal({
                          title: 'Указать серию дней чтения (дней):',
                          type: 'prompt',
                          defaultValue: totalStreak,
                          onSubmit: (val) => {
                            if (val !== null && !isNaN(val)) {
                              const diff = Number(val) - calculatedStreak;
                              setManualStreakBonus(diff);
                              setCustomModal(null);
                            }
                          }
                        });
                      }}
                      title="Скорректировать счётчик серии"
                      className="p-1 hover:bg-[var(--border-strong)] rounded-lg text-[var(--accent)] transition-colors"
                    >
                      <Edit3Icon size={14} />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--muted)] italic mt-0.5">
                    «{dailyMotivation}»
                  </p>
                </div>
              </div>

              <div className="self-end sm:self-center">
                {hasReadToday ? (
                  <span className="inline-flex items-center gap-1.5 bg-[var(--success-soft)] text-[var(--success-ink)] px-3.5 py-1.5 rounded-2xl text-xs font-black uppercase tracking-wider shadow-sm">
                    <CheckIcon size={14} /> Сегодня прочитано!
                  </span>
                ) : (
                  <span className="inline-block bg-[var(--accent-soft)] text-[var(--accent)] px-3.5 py-1.5 rounded-2xl text-xs font-bold border border-[var(--border-strong)] shadow-sm">
                    Отметьте чтение за сегодня
                  </span>
                )}
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
              <div className="bg-[var(--panel)] p-3.5 md:p-4 rounded-3xl border border-[var(--border)] shadow-sm flex flex-col items-center justify-center text-center">
                <span className="text-2xl md:text-3xl font-black text-[var(--accent)] mb-1">{totalReadBooks}</span>
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">Прочитано</span>
              </div>
              <div className="bg-[var(--panel)] p-3.5 md:p-4 rounded-3xl border border-[var(--border)] shadow-sm flex flex-col items-center justify-center text-center">
                <span className="text-2xl md:text-3xl font-black text-[var(--green-ink)] mb-1">{totalReadPages}</span>
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">Всего страниц</span>
              </div>
              <div className="bg-[var(--panel)] p-3.5 md:p-4 rounded-3xl border border-[var(--border)] shadow-sm flex flex-col items-center justify-center text-center">
                <span className="text-2xl md:text-3xl font-black text-[var(--purple-ink)] mb-1">
                  {Math.floor(totalMinutesAllTime / 60)}<span className="text-sm">ч</span> {totalMinutesAllTime % 60}<span className="text-sm">м</span>
                </span>
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">Время за чтением</span>
              </div>
              <div className="bg-[var(--panel)] p-3.5 md:p-4 rounded-3xl border border-[var(--border)] shadow-sm flex flex-col items-center justify-center text-center">
                <span className="text-2xl md:text-3xl font-black text-[var(--orange-ink)] mb-1">{activeBooks.length}</span>
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">В процессе</span>
              </div>
              <div className="bg-[var(--panel)] p-3.5 md:p-4 rounded-3xl border border-[var(--border)] shadow-sm flex flex-col items-center justify-center text-center col-span-2 sm:col-span-1">
                <span className="text-2xl md:text-3xl font-black text-[var(--blue-ink)] mb-1">{avgPagesPerDay}</span>
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">Стр/день (мес)</span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3.5 md:gap-4">
              <div className="bg-[var(--goal-year)] rounded-3xl p-4 md:p-5 shadow-sm text-[var(--goal-ink)] flex items-center gap-4 relative overflow-hidden">
                <div className="absolute right-[-20px] opacity-15"><TargetIcon size={120} /></div>
                <div className="flex-1 relative z-10">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-[11px] md:text-xs font-bold uppercase tracking-wider text-[var(--goal-ink)]">Цель на {currentYear} год</span>
                    <button onClick={() => {
                      setCustomModal({
                        title: 'Изменить годовую цель (книг):', type: 'prompt', defaultValue: goals.yearly,
                        onSubmit: (val) => { if (val && !isNaN(val)) { setGoals({...goals, yearly: Number(val)}); setCustomModal(null); } }
                      });
                    }} className="flex items-center gap-2 text-xl md:text-2xl font-black hover:text-[var(--goal-ink-hover)] transition-colors bg-white/20 px-3 py-1 rounded-2xl shadow-sm">
                      {goals.yearly > 0 ? `${readThisYear} / ${goals.yearly}` : 'Задать цель'}
                      <Edit3Icon size={14} className="text-[var(--goal-ink)]" />
                    </button>
                  </div>
                  <div className="w-full bg-[var(--goal-year-track)]/50 rounded-full h-2.5">
                    <div className="bg-[var(--progress-light)] h-2.5 rounded-full transition-all" style={{ width: `${goals.yearly > 0 ? Math.min(100, (readThisYear / goals.yearly) * 100) : 0}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="bg-[var(--goal-month)] rounded-3xl p-4 md:p-5 shadow-sm text-[var(--goal-ink)] flex items-center gap-4 relative overflow-hidden">
                <div className="absolute right-[-20px] opacity-15"><BookOpenIcon size={120} /></div>
                <div className="flex-1 relative z-10">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-[11px] md:text-xs font-bold uppercase tracking-wider text-[var(--goal-ink)]">Цель на {currentMonth.toLocaleDateString('ru-RU', {month:'long'})}</span>
                    <button onClick={() => {
                      setCustomModal({
                        title: 'Изменить месячную цель (книг):', type: 'prompt', defaultValue: goals.monthly,
                        onSubmit: (val) => { if (val && !isNaN(val)) { setGoals({...goals, monthly: Number(val)}); setCustomModal(null); } }
                      });
                    }} className="flex items-center gap-2 text-xl md:text-2xl font-black hover:text-[var(--goal-ink-hover)] transition-colors bg-white/20 px-3 py-1 rounded-2xl shadow-sm">
                      {goals.monthly > 0 ? `${readThisTargetMonth.length} / ${goals.monthly}` : 'Задать цель'}
                      <Edit3Icon size={14} className="text-[var(--goal-ink)]" />
                    </button>
                  </div>
                  <div className="w-full bg-[var(--goal-month-track)]/50 rounded-full h-2.5">
                    <div className="bg-[var(--progress-light)] h-2.5 rounded-full transition-all" style={{ width: `${goals.monthly > 0 ? Math.min(100, (readThisTargetMonth.length / goals.monthly) * 100) : 0}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Diary & Calendar Section */}
            <div className="grid lg:grid-cols-3 gap-5 md:gap-6 items-start">
              
              {/* Tracker / Log Column */}
              <div className="lg:col-span-2 space-y-4 md:space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[var(--panel)] p-4 md:p-5 rounded-3xl border border-[var(--border)] shadow-sm gap-3">
                  <div>
                    <h2 className="text-base md:text-xl font-bold text-[var(--heading)] flex items-center gap-2">
                      <span className="bg-[var(--inset)] text-[var(--accent)] p-2 rounded-2xl"><ClockIcon size={18}/></span>
                      Записи за: {selectedDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {selectedDate.toDateString() === todayMoscow.toDateString() && (
                        <span className="inline-block bg-[var(--success-soft)] text-[var(--success-ink)] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">Сегодня</span>
                      )}
                      <span className="inline-block bg-[var(--inset)] text-[var(--accent)] text-[11px] font-bold px-3 py-1 rounded-full border border-[var(--border-strong)] shadow-sm">
                        Итог дня: {pagesOnSelectedDateAllBooks} стр. / {Math.floor(minsOnSelectedDateAllBooks / 60)}ч {minsOnSelectedDateAllBooks % 60}м
                      </span>
                    </div>
                  </div>
                  <button onClick={openNewBookModal} className="bg-[var(--button)] hover:bg-[var(--button-hover)] text-white w-full sm:w-auto px-4 py-2.5 rounded-2xl font-bold text-xs md:text-sm transition-colors flex items-center justify-center gap-2 shadow-sm">
                    <PlusIcon size={16}/> Добавить книгу
                  </button>
                </div>

                {activeBooks.length === 0 ? (
                  <div className="bg-[var(--panel)] border-2 border-dashed border-[var(--hover)] rounded-3xl p-8 text-center">
                    <div className="text-[var(--placeholder)] mb-3 flex justify-center"><BookOpenIcon size={42} /></div>
                    <h3 className="text-base font-bold text-[var(--empty-heading)] mb-1">Вы сейчас ничего не читаете</h3>
                    <p className="text-[var(--muted)] text-xs mb-4">Нажмите кнопку добавления книги, чтобы начать трекать чтение.</p>
                  </div>
                ) : (
                  <div className="space-y-3.5 md:space-y-4">
                    {activeBooks.map(book => {
                      const pagesOnSelectedDate = book.log?.reduce((acc, entry) => formatDateKey(entry.date) === selectedDateKey ? acc + (Number(entry.pages) || 0) : acc, 0) || 0;
                      const minsOnSelectedDate = book.log?.reduce((acc, entry) => formatDateKey(entry.date) === selectedDateKey ? acc + (Number(entry.minutes) || 0) : acc, 0) || 0;
                      const pageMode = logPageMode[book.id] || 'page';
                      let pagesPreview = 0;
                      let pageInputError = '';
                      try { pagesPreview = pagesToLog(book, logPagesInput[book.id] ?? '', pageMode); }
                      catch (error) { pageInputError = error.message; }

                      return (
                        <DiaryBookCard key={book.id} book={book} onReturn={() => handleReturnToWishlist(book.id)}>
                          <div className="flex gap-3.5 md:gap-4 items-start">
                            
                            {/* Unstretched Cover */}
                            <div 
                              onClick={() => { setCurrentBook(book); setIsModalOpen(true); }}
                              className="w-20 sm:w-24 aspect-[2/3] bg-[var(--inset)] rounded-2xl shrink-0 overflow-hidden shadow-sm border border-[var(--border-strong)] relative cursor-pointer group"
                            >
                              {book.coverUrl ? (
                                <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-[var(--cover)] text-[var(--accent)] p-1.5 text-center text-[10px] font-bold leading-tight">
                                  {book.title}
                                </div>
                              )}
                              {book.sketchnoteUrl && (
                                <button 
                                  onClick={(e) => { e.stopPropagation(); setSketchnoteModalUrl(book.sketchnoteUrl); }} 
                                  title="Открыть конспект / скетч"
                                  className="absolute bottom-1 right-1 bg-[var(--surface)]/90 text-[var(--accent)] p-1 rounded-lg shadow-sm backdrop-blur-sm"
                                >
                                  <EyeIcon size={12} />
                                </button>
                              )}
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start gap-1">
                                  <h3 onClick={() => { setCurrentBook(book); setIsModalOpen(true); }} className="font-bold text-sm sm:text-base md:text-lg text-[var(--ink)] line-clamp-1 cursor-pointer hover:underline">
                                    {book.title}
                                  </h3>
                                  {book.status === 'rereading' && <span className="text-[9px] bg-[var(--rereading-soft)] text-[var(--gold-ink)] px-2 py-0.5 rounded-full font-bold shrink-0">Перечитываю</span>}
                                </div>
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <p className="text-xs text-[var(--muted)]">{book.author}</p>
                                  {book.seriesName && (
                                    <span className="text-[9px] bg-[var(--border-strong)] text-[var(--tag-ink)] px-2 py-0.5 rounded-full font-bold">
                                      📚 {book.seriesName} {book.seriesIndex ? `(№${book.seriesIndex})` : ''}
                                    </span>
                                  )}
                                </div>
                                
                                <div className="flex justify-between text-[10px] font-bold text-[var(--secondary)] mb-1">
                                  <span>Прогресс</span>
                                  <span>{book.readPages || 0} / {book.totalPages || '?'} стр.{Number(book.totalPages) > 0 && ' · ' + Math.min(100, Math.round((Number(book.readPages) || 0) / Number(book.totalPages) * 100)) + '%'}</span>
                                </div>
                                <div className="w-full bg-[var(--border)] rounded-full h-2 shadow-inner overflow-hidden">
                                  <div className="bg-[var(--progress-green)] h-2 rounded-full transition-all duration-500" style={{ width: `${book.totalPages ? Math.min(100, Math.round(((book.readPages || 0) / book.totalPages) * 100)) : 0}%` }}></div>
                                </div>
                              </div>
                              
                              {/* Quick increment buttons */}
                              <div className="mt-3 flex flex-wrap gap-1.5" aria-label={`Способ ввода страниц — ${book.title}`}>
                                {[['page', 'До страницы'], ['delta', '+ Страницы']].map(([mode, label]) => (
                                  <button key={mode} type="button" aria-pressed={pageMode === mode} onClick={() => {
                                    setLogPageMode(prev => ({ ...prev, [book.id]: mode }));
                                    setLogPagesInput(prev => ({ ...prev, [book.id]: '' }));
                                    setLogMinutesInput(prev => ({ ...prev, [book.id]: '' }));
                                    setLogProgressErrors(prev => ({ ...prev, [book.id]: '' }));
                                  }} className={`px-3 py-1.5 rounded-xl text-xs font-bold border border-[var(--border-strong)] ${pageMode === mode ? 'bg-[var(--button)] text-white' : 'bg-[var(--inset)] text-[var(--heading)]'}`}>{label}</button>
                                ))}
                              </div>
                              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1">
                                <span className="text-[9px] font-bold text-[var(--muted)] uppercase shrink-0">Быстро:</span>
                                {[10, 25].map(p => (
                                  <button key={p} onClick={() => {
                                    const currentPages = pageMode === 'delta' ? Number(logPagesInput[book.id]) || 0 : 0;
                                    const newPages = currentPages + p;
                                    setLogPageMode(prev => ({ ...prev, [book.id]: 'delta' }));
                                    setLogProgressErrors(prev => ({ ...prev, [book.id]: '' }));
                                    setLogPagesInput(prev => ({ ...prev, [book.id]: newPages }));
                                    setLogMinutesInput(prev => ({ ...prev, [book.id]: Math.round(newPages * 1.5) }));
                                  }} className="bg-[var(--inset)] hover:bg-[var(--border)] active:scale-95 text-[var(--secondary)] text-[10px] font-bold px-2.5 py-1 rounded-xl shrink-0 transition-all shadow-sm border border-[var(--border-strong)]">
                                    +{p} стр
                                  </button>
                                ))}
                                {logPagesInput[book.id] ? (
                                  <button onClick={() => {
                                    setLogPagesInput(prev => ({ ...prev, [book.id]: '' }));
                                    setLogMinutesInput(prev => ({ ...prev, [book.id]: '' }));
                                    setLogProgressErrors(prev => ({ ...prev, [book.id]: '' }));
                                  }} className="text-[9px] text-[var(--danger-ink)] font-bold hover:underline ml-auto">сбросить</button>
                                ) : null}
                              </div>

                              <div className="mt-2 flex flex-wrap items-center gap-2">
                                <button 
                                  onClick={() => toggleTimer(book.id)} 
                                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-sm shrink-0 ${activeTimer?.bookId === book.id ? 'bg-[var(--danger-button)] text-white animate-pulse' : 'bg-[var(--border)] hover:bg-[var(--hover)] text-[var(--heading)]'}`}
                                >
                                  {activeTimer?.bookId === book.id ? <SquareIcon size={14} /> : <PlayIcon size={14} />}
                                  {activeTimer?.bookId === book.id ? formatTimer(timerDisplay) : 'Таймер'}
                                </button>
                                <button type="button" onClick={() => setPageWheelBookId(book.id)}
                                  aria-label={'Выбрать страницы — ' + book.title} className="min-h-10 rounded-xl border border-[var(--border)] bg-[var(--paper)] px-3 py-2 text-xs font-bold text-[var(--heading)] hover:bg-[var(--inset)]">
                                  {logPagesInput[book.id] ? (pageMode === 'page' ? 'с. ' : '+') + logPagesInput[book.id] : 'Выбрать страницы'}
                                </button>
                                <input 
                                  type="number" min="0" step="1" placeholder="+ мин" aria-label={`Минуты чтения — ${book.title}`} value={logMinutesInput[book.id] ?? ''} onChange={(e) => setLogMinutesInput({ ...logMinutesInput, [book.id]: e.target.value })}
                                  onKeyDown={(event) => { if (event.key === 'Enter') handleLogProgress(book.id); }}
                                  className="w-16 bg-[var(--paper)] border border-[var(--border)] rounded-xl px-2 py-2 text-xs font-bold outline-none focus:border-[var(--focus)] text-center"
                                />
                                <button onClick={() => handleLogProgress(book.id)} className="bg-[var(--button)] hover:bg-[var(--button-hover)] text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm">
                                  Записать
                                </button>
                                {book.totalPages && (book.readPages || 0) < book.totalPages && (
                                  <button onClick={() => handleQuickFinish(book.id)} title="Дочитал до конца!" className="bg-[var(--success-soft)] hover:bg-[var(--success-hover)] text-[var(--success-ink)] p-2 rounded-xl transition-colors ml-auto sm:ml-0 shadow-sm">
                                    <CheckIcon size={16} />
                                  </button>
                                )}
                              </div>
                              {(pageInputError || logProgressErrors[book.id]) ? (
                                <p role="alert" className="mt-2 text-xs text-[var(--danger-ink)]">{pageInputError || logProgressErrors[book.id]}</p>
                              ) : (
                                <p className="mt-2 text-xs text-[var(--muted)]" aria-live="polite">{logPagesInput[book.id] !== '' && logPagesInput[book.id] != null ? `Будет добавлено: ${pagesPreview} стр. (сейчас ${book.readPages || 0}).` : 'Введите страницу, до которой дочитали, или выберите «+ Страницы».'}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="mt-3 text-[11px] font-bold flex flex-wrap gap-2">
                            <span className="bg-[var(--inset)] text-[var(--secondary)] px-3 py-1.5 rounded-xl border border-[var(--border-strong)] flex items-center gap-1">
                              За {selectedDate.toLocaleDateString()}: {pagesOnSelectedDate} стр. / {minsOnSelectedDate} мин.
                            </span>
                            {book.sketchnoteUrl && (
                              <button onClick={() => setSketchnoteModalUrl(book.sketchnoteUrl)} className="bg-[var(--accent-soft)] hover:bg-[var(--border)] text-[var(--accent)] px-3 py-1.5 rounded-xl border border-[var(--border-strong)] flex items-center gap-1 transition-colors">
                                🎨 Визуальный конспект
                              </button>
                            )}
                          </div>
                        </DiaryBookCard>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Calendar Column */}
              <div className="space-y-3 lg:sticky lg:top-24 max-w-sm mx-auto w-full">
                <div className="bg-[var(--panel)] rounded-3xl p-3 sm:p-4 shadow-sm border border-[var(--border)]">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-black text-sm sm:text-base text-[var(--heading)] capitalize">
                      {currentMonth.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}
                    </h3>
                    <button onClick={() => setIsSummaryModalOpen(true)} className="text-[var(--accent)] bg-[var(--border)] hover:bg-[var(--hover)] px-2.5 py-1.5 rounded-2xl text-[10px] font-bold transition-colors flex items-center gap-1 shadow-sm">
                      <CameraIcon size={12}/> Итоги
                    </button>
                  </div>
                  
                  <div className="flex justify-between mb-2">
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-1 hover:bg-[var(--border)] rounded-lg text-[var(--secondary)]"><ChevronLeftIcon size={16}/></button>
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-1 hover:bg-[var(--border)] rounded-lg text-[var(--secondary)]"><ChevronRightIcon size={16}/></button>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center mb-1">
                    {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => (
                      <div key={d} className="text-[9px] font-black text-[var(--muted)]">{d}</div>
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day, idx) => {
                      if (!day) return <div key={`empty-${idx}`} className="aspect-square"></div>;
                      
                      const isToday = day.date.toDateString() === todayMoscow.toDateString();
                      const isSelected = day.date.toDateString() === selectedDate.toDateString();
                      const isFuture = day.date > todayMoscow;
                      const isPastOrToday = day.date <= todayMoscow;
                      
                      let bgClass = 'bg-[var(--inset)] hover:bg-[var(--border-strong)] text-[var(--secondary)]';
                      
                      if (day.pages > 0) {
                        if (day.pages <= 20) {
                          bgClass = 'bg-[var(--calendar-low)] hover:bg-[var(--calendar-low-hover)] text-[var(--calendar-low-ink)] shadow-sm';
                        } else if (day.pages <= 50) {
                          bgClass = 'bg-[var(--calendar-medium)] hover:bg-[var(--calendar-medium-hover)] text-[var(--calendar-medium-ink)] shadow-sm';
                        } else if (day.pages <= 100) {
                          bgClass = 'bg-[var(--calendar-high)] hover:bg-[var(--calendar-high-hover)] text-[var(--calendar-high-ink)] shadow-sm';
                        } else {
                          bgClass = 'bg-[var(--calendar-full)] hover:bg-[var(--calendar-full-hover)] text-white shadow-sm';
                        }
                      } else if (isPastOrToday) {
                        bgClass = 'bg-[var(--calendar-empty)] hover:bg-[var(--calendar-empty-hover)] text-[var(--calendar-empty-ink)] shadow-sm';
                      } else if (isFuture) {
                        bgClass = 'bg-transparent opacity-30 cursor-not-allowed text-[var(--muted)]';
                      }

                      return (
                        <button 
                          key={idx} onClick={() => handleDateClick(day.date)} disabled={isFuture}
                          className={`aspect-square rounded-lg flex items-center justify-center text-[11px] font-bold transition-all relative ${bgClass} ${isSelected ? 'ring-2 ring-[var(--focus)] ring-offset-1 scale-110 z-10' : ''}`}
                          title={`${day.date.toLocaleDateString()} - ${day.pages} стр. / ${day.minutes} мин.`}
                        >
                          {day.date.getDate()}
                          {isToday && <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[var(--today)] rounded-full"></div>}
                        </button>
                      );
                    })}
                  </div>

                  {/* Calendar Page-Count Legend */}
                  <div className="mt-3.5 pt-2.5 border-t border-[var(--border)] flex flex-wrap gap-1.5 sm:gap-2 text-[8px] sm:text-[9px] font-bold text-[var(--secondary)] justify-center items-center">
                    <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[var(--calendar-empty)] rounded-sm shadow-xs"></div> 0 стр</div>
                    <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[var(--calendar-low)] rounded-sm shadow-xs"></div> 1–20</div>
                    <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[var(--calendar-medium)] rounded-sm shadow-xs"></div> 21–50</div>
                    <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[var(--calendar-high)] rounded-sm shadow-xs"></div> 51–100</div>
                    <div className="flex items-center gap-1"><div className="w-2.5 h-2.5 bg-[var(--calendar-full)] rounded-sm shadow-xs"></div> 100+</div>
                  </div>
                </div>

                {/* Day Summary Card below calendar for mobile quick-view */}
                <div className="bg-[var(--panel)] rounded-2xl p-4 shadow-sm border border-[var(--border)] flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="font-bold text-[var(--heading)] text-sm">
                      {selectedDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}
                    </span>
                    {selectedDate.toDateString() === todayMoscow.toDateString() && (
                      <span className="text-[9px] font-black text-[var(--success-ink)] uppercase tracking-wider mt-0.5">Сегодня</span>
                    )}
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-black text-[var(--accent)] text-lg leading-none">{pagesOnSelectedDateAllBooks} <span className="text-[10px] uppercase text-[var(--muted)]">стр</span></span>
                    <span className="text-[11px] font-bold text-[var(--secondary)] mt-1">{Math.floor(minsOnSelectedDateAllBooks / 60)}ч {minsOnSelectedDateAllBooks % 60}м</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {activeTab === 'library' && (
          <div className="space-y-4">
            
            {viewMode!=='personal'&&<Welcome compact items={suggestions} onClear={clearSuggestions}/>}
            <div className="library-modes" role="group" aria-label="Вид библиотеки">
              <button onClick={() => setViewMode('grid')} title="Сетка обложек" aria-pressed={viewMode === 'grid'}>
                <GridIcon size={16}/> Обложки
              </button>
              <button onClick={() => setViewMode('shelf')} title="Книжная полка" aria-pressed={viewMode === 'shelf'}>
                <LayersBoxIcon size={16}/> Корешки
              </button>
              <button onClick={() => setViewMode('personal')} aria-pressed={viewMode === 'personal'}>
                <Library size={17}/> Моя полка
              </button>
            </div>
            {viewMode === 'personal' ? (
              <PersonalShelf key={page} {...{pages,page,createPage,goPage}} keeper={garden?.resident ? KeeperShelf : null} garden={garden} books={books} shelf={pages[page]} onChange={value=>setShelf(collectPages(pages.map((item,i)=>i===page?value:item)))} onNew={() => openNewBookModal()}
                arrivingId={arrivingId} onArrived={clearArrival}
                onOpen={book => { setCurrentBook(book); setIsModalOpen(true); }}/>
            ) : <>
            {/* Library Status Badges with Book Counts */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {[
                { id: 'all', label: 'Все книги', count: books.length, color: 'text-[var(--accent)]' },
                { id: 'reading', label: 'В процессе', count: activeBooks.length, color: 'text-[var(--orange-ink)]' },
                { id: 'read', label: 'Прочитано', count: readBooksList.length, color: 'text-[var(--green-ink)]' },
                { id: 'wishlist', label: 'Виш-лист', count: wishlistBooks.length, color: 'text-[var(--blue-ink)]' },
                { id: 'dropped', label: 'Брошено', count: droppedBooks.length, color: 'text-[var(--danger-ink)]' }
              ].map(badge => (
                <button
                  key={badge.id}
                  onClick={() => setFilter(badge.id)}
                  className={`p-3 rounded-2xl border transition-all text-left flex flex-col justify-between ${
                    filter === badge.id 
                      ? 'bg-[var(--surface)] border-[var(--focus)] shadow-sm'
                      : 'bg-[var(--panel)] border-[var(--border)] hover:bg-[var(--inset)]'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[var(--muted)] uppercase">{badge.label}</span>
                  <span className={`text-xl font-black ${badge.color}`}>{badge.count}</span>
                </button>
              ))}
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col gap-3.5 bg-[var(--panel)] p-4 md:p-5 rounded-3xl shadow-sm border border-[var(--border)]">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div className="flex-1 relative min-w-[200px]">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"><SearchIcon size={16}/></div>
                  <input 
                    type="text" 
                    placeholder="Поиск по названию, автору или серии..." 
                    value={searchQuery} 
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[var(--paper)] border border-[var(--border)] text-[var(--ink)] pl-10 pr-4 py-2.5 rounded-2xl font-bold text-xs md:text-sm outline-none focus:border-[var(--focus)] transition-colors"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--heading)]">
                      <XIcon size={14} />
                    </button>
                  )}
                </div>

              </div>

              {/* Genre and Author Dropdowns */}
              <div className="flex flex-wrap gap-2 items-center">
                <select 
                  value={genreFilter} 
                  onChange={(e) => setGenreFilter(e.target.value)} 
                  className="bg-[var(--paper)] border border-[var(--border)] text-[var(--heading)] px-3 py-2 rounded-2xl font-bold text-xs outline-none cursor-pointer"
                >
                  <option value="all">Все жанры</option>
                  {PREDEFINED_GENRES.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>

                <select 
                  value={authorFilter} 
                  onChange={(e) => setAuthorFilter(e.target.value)} 
                  className="bg-[var(--paper)] border border-[var(--border)] text-[var(--heading)] px-3 py-2 rounded-2xl font-bold text-xs outline-none cursor-pointer"
                >
                  <option value="all">Все авторы</option>
                  {uniqueAuthors.map(a => <option key={a} value={a}>{a}</option>)}
                </select>

                {uniqueSeries.length > 0 && (
                  <select 
                    value={seriesFilter} 
                    onChange={(e) => setSeriesFilter(e.target.value)} 
                    className="bg-[var(--paper)] border border-[var(--border)] text-[var(--heading)] px-3 py-2 rounded-2xl font-bold text-xs outline-none cursor-pointer"
                  >
                    <option value="all">Все серии</option>
                    {uniqueSeries.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                )}

                {(genreFilter !== 'all' || authorFilter !== 'all' || seriesFilter !== 'all') && (
                  <button 
                    onClick={() => { setGenreFilter('all'); setAuthorFilter('all'); setSeriesFilter('all'); }} 
                    className="text-xs font-bold text-[var(--danger-ink)] hover:underline px-2"
                  >
                    Сбросить
                  </button>
                )}
              </div>
            </div>

            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5">
                <button onClick={openNewBookModal} className="bg-[var(--panel)] border-2 border-dashed border-[var(--border-input)] rounded-2xl flex flex-col items-center justify-center text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--focus)] hover:bg-[var(--inset)] transition-all aspect-[2/3] group shadow-sm">
                  <div className="bg-[var(--inset)] group-hover:bg-[var(--border)] p-2.5 rounded-2xl mb-1.5 transition-colors"><PlusIcon size={20} /></div>
                  <span className="font-bold text-xs">Добавить книгу</span>
                </button>

                {filteredBooks.map(book => {
                  const FormatIcon = FORMATS.find(f => f.id === book.format)?.icon || BookOpenIcon;
                  
                  return (
                    <div key={book.id} className="min-w-0">
                    <div onClick={() => { setCurrentBook(book); setIsModalOpen(true); }} 
                      className="bg-[var(--panel)] border border-[var(--border)] rounded-2xl overflow-hidden hover:shadow-md transition-all cursor-pointer group flex flex-col aspect-[2/3] relative"
                    >
                      <div className="absolute top-1.5 right-1.5 z-10 flex flex-col gap-1">
                        <div className={`p-1 rounded-lg shadow-sm backdrop-blur-md bg-[var(--surface)]/90 ${book.status === 'read' ? 'text-[var(--green-ink)]' : book.status === 'reading' || book.status === 'rereading' ? 'text-[var(--orange-ink)]' : book.status === 'dropped' ? 'text-[var(--danger-ink)]' : 'text-[var(--muted)]'}`}>
                          <CheckIcon size={10} />
                        </div>
                        <div className="p-1 rounded-lg shadow-sm backdrop-blur-md bg-[var(--surface)]/90 text-[var(--secondary)]">
                          <FormatIcon size={10} />
                        </div>
                        {book.sketchnoteUrl && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); setSketchnoteModalUrl(book.sketchnoteUrl); }}
                            title="Посмотреть визуальный конспект"
                            className="p-1 rounded-lg shadow-sm backdrop-blur-md bg-[var(--surface)]/90 text-[var(--accent)] hover:scale-110 transition-transform"
                          >
                            <EyeIcon size={10} />
                          </button>
                        )}
                      </div>

                      <div className="flex-1 min-h-0 bg-[var(--inset)] relative overflow-hidden">
                        {book.coverUrl ? (
                          <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[var(--cover)] text-[var(--accent)] font-black p-2 text-center text-xs">
                            {book.title}
                          </div>
                        )}
                        
                        {book.seriesName && (
                          <div className="absolute top-1.5 left-1.5 bg-black/60 text-[var(--ivory)] text-[7px] font-bold px-1.5 py-0.5 rounded backdrop-blur-sm max-w-[80%] truncate">
                            {book.seriesName} {book.seriesIndex ? `#${book.seriesIndex}` : ''}
                          </div>
                        )}
                      </div>
                      
                      <div className="p-2.5 bg-[var(--panel)] min-h-[64px] flex flex-col gap-1 shrink-0 border-t border-[var(--inset)]">
                        <div>
                          <h3 className="font-bold text-xs text-[var(--ink)] line-clamp-1 leading-tight">{book.title}</h3>
                          <p className="text-[10px] text-[var(--muted)] line-clamp-1 mt-0.5">{book.author}</p>
                        </div>
                        
                        <div className="mt-0.5 flex justify-between items-start gap-1 text-[9px] leading-tight font-bold text-[var(--accent)]">
                          <span className="min-w-0 flex-1 break-words">{book.genre}</span>
                          {book.status === 'read' && book.rating > 0 && <StarRating value={book.rating} />}
                        </div>
                      </div>
                    </div>
                    {shelfAction(book)}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Virtual Wooden Bookshelf View */}
            {viewMode === 'shelf' && (
              <div className="space-y-6 pt-2">
                {bookshelfShelves.map((shelfBooks, shelfIdx) => (
                  <div key={shelfIdx} className="relative pt-4">
                    <div className="flex flex-wrap items-end gap-3 sm:gap-6 px-4 pb-2 min-h-[210px]">
                      {shelfIdx === 0 && (
                        <div onClick={openNewBookModal} className="w-20 sm:w-24 h-40 sm:h-52 border-2 border-dashed border-[var(--border-input)] bg-[var(--panel)]/80 rounded-xl flex flex-col items-center justify-center text-[var(--muted)] hover:text-[var(--accent)] hover:border-[var(--focus)] transition-all cursor-pointer shadow-sm mb-1">
                          <PlusIcon size={24} />
                          <span className="text-[10px] font-bold mt-1">Добавить</span>
                        </div>
                      )}

                      {shelfBooks.map((book, bookIdx) => {
                        const spineColors = [
                          'bg-[var(--spine-brown)] text-[var(--ivory)]',
                          'bg-[var(--spine-green)] text-[var(--ivory)]',
                          'bg-[var(--spine-purple)] text-[var(--ivory)]',
                          'bg-[var(--spine-orange)] text-[var(--ivory)]',
                          'bg-[var(--duel)] text-[var(--ivory)]',
                          'bg-[var(--goal-year)] text-[var(--ink)]'
                        ];
                        const spineColor = spineColors[(book.id + bookIdx) % spineColors.length];

                        return (
                          <div 
                            key={book.id} 
                            onClick={() => { setCurrentBook(book); setIsModalOpen(true); }}
                            className="group relative cursor-pointer mb-1 transition-transform hover:-translate-y-2 duration-300"
                            title={`${book.title} — ${book.author}`}
                          >
                            <div className={`w-20 sm:w-24 h-40 sm:h-52 rounded-r-xl rounded-l-md shadow-md border-l-4 border-black/15 flex flex-col justify-between p-2.5 ${spineColor} overflow-hidden relative`}>
                              <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-white/10 pointer-events-none"></div>
                              
                              <div>
                                <div className="text-[8px] font-bold opacity-80 uppercase tracking-widest truncate">{book.genre}</div>
                                {book.seriesName && (
                                  <div className="text-[7px] font-bold text-[var(--border-strong)] truncate mt-0.5">
                                    {book.seriesName} {book.seriesIndex ? `#${book.seriesIndex}` : ''}
                                  </div>
                                )}
                              </div>
                              
                              <div className="my-auto text-center">
                                <h4 className="font-black text-xs sm:text-sm line-clamp-3 leading-snug tracking-tight">{book.title}</h4>
                                <p className="text-[9px] opacity-90 line-clamp-1 mt-1 font-medium">{book.author}</p>
                              </div>

                              <div className="flex justify-center items-center gap-1 text-[9px] font-bold opacity-80">
                                {book.status === 'read' ? (book.rating > 0 ? <StarRating value={book.rating} compact /> : '✓') : book.status === 'reading' ? '📖' : '📌'}
                              </div>
                            </div>
                            {shelfAction(book)}
                          </div>
                        );
                      })}
                    </div>

                    <div className="h-4 sm:h-5 bg-gradient-to-b from-[var(--focus)] via-[var(--shelf-edge)] to-[var(--tag-ink)] rounded-sm shadow-xl border-t border-[var(--shelf)] relative z-10 flex items-center justify-between px-6">
                      <div className="w-2 h-2 rounded-full bg-[var(--shelf-shadow)] shadow-inner"></div>
                      <div className="w-2 h-2 rounded-full bg-[var(--shelf-shadow)] shadow-inner"></div>
                    </div>
                  </div>
                ))}

                {filteredBooks.length === 0 && (
                  <div className="text-center py-12 text-[var(--muted)] font-bold text-sm">
                    Книги не найдены. Измените параметры фильтрации или добавьте новую книгу.
                  </div>
                )}
              </div>
            )}
            </>}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-5 md:space-y-6">
            
            {/* Analytics Header Card */}
            <div className="bg-[var(--panel)] rounded-3xl p-5 md:p-6 shadow-sm border border-[var(--border)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-[var(--heading)] flex items-center gap-2.5">
                  <span className="bg-[var(--inset)] text-[var(--accent)] p-2 rounded-2xl"><BarChart2Icon size={22}/></span>
                  Аналитика и прочитанное
                </h2>
                <p className="text-xs md:text-sm text-[var(--muted)] mt-1">
                  Подробная статистика вашего прогресса чтения, разбивка по месяцам, жанрам и форматам.
                </p>
              </div>

              {/* Subtabs Switcher */}
              <div className="flex flex-wrap bg-[var(--inset)] rounded-2xl p-1 border border-[var(--border-strong)]">
                {[
                  { id: 'months', label: 'По месяцам' },
                  { id: 'genres', label: 'По жанрам' },
                  { id: 'formats', label: 'По форматам' },
                  { id: 'activity', label: 'По дням недели' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setStatViewType(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${statViewType === tab.id ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm' : 'text-[var(--secondary)] hover:text-[var(--ink)]'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Metrics Bar in Analytics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[var(--panel)] p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase">Всего прочитано</span>
                <p className="text-2xl font-black text-[var(--accent)] mt-1">{totalReadBooks} книг</p>
              </div>
              <div className="bg-[var(--panel)] p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase">Прочитано страниц</span>
                <p className="text-2xl font-black text-[var(--green-ink)] mt-1">{totalReadPages}</p>
              </div>
              <div className="bg-[var(--panel)] p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase">Время за чтением</span>
                <p className="text-2xl font-black text-[var(--purple-ink)] mt-1">{Math.floor(totalMinutesAllTime / 60)}ч {totalMinutesAllTime % 60}м</p>
              </div>
              <div className="bg-[var(--panel)] p-4 rounded-2xl border border-[var(--border)] shadow-sm">
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase">Дней без пропуска</span>
                <p className="text-2xl font-black text-[var(--danger-ink)] mt-1">{totalStreak} {getPluralDays(totalStreak)}</p>
              </div>
            </div>

            {/* Monthly Breakdown View */}
            {statViewType === 'months' && (
              <div className="bg-[var(--panel)] p-5 md:p-6 rounded-3xl border border-[var(--border)] shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs md:text-sm font-black text-[var(--accent)] uppercase tracking-wider">История чтения по месяцам</h4>
                  <span className="text-[11px] font-bold text-[var(--muted)]">Нажмите на обложку для просмотра деталей</span>
                </div>

                <p className="text-xs text-[var(--secondary)]">Страницы учитываются по датам записей чтения, включая незаконченные книги. В количестве книг — только завершённые. Страницы завершённых книг без записей относятся к месяцу завершения.</p>
                {monthlyStats.length === 0 ? (
                  <p className="text-xs text-[var(--muted)] py-10 text-center">Пока нет записей о прочитанных страницах или завершённых книг с датой.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {monthlyStats.map(month => (
                      <div key={month.key} className="bg-[var(--paper)] p-4 rounded-2xl border border-[var(--border)] shadow-sm flex flex-col gap-3">
                        <div className="flex justify-between items-center border-b border-[var(--border)] pb-2">
                          <h5 className="font-bold text-[var(--heading)] capitalize">{month.label}</h5>
                          <div className="text-right">
                            <span className="block font-black text-[var(--accent)] text-sm">{month.books.length} книг</span>
                            <span className="block text-[10px] font-bold text-[var(--muted)]">{month.pages} стр.</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2.5 overflow-y-auto max-h-48 pr-1">
                          {month.books.map(b => (
                            <div 
                              key={b.id} 
                              title={`${b.title} — ${b.author}`} 
                              onClick={() => { setCurrentBook(b); setIsModalOpen(true); }} 
                              className="w-14 sm:w-16 aspect-[2/3] bg-[var(--inset)] rounded-xl overflow-hidden shadow-sm border border-[var(--border-strong)] cursor-pointer hover:scale-105 transition-transform shrink-0 relative group"
                            >
                              {b.coverUrl ? (
                                <img src={b.coverUrl} className="w-full h-full object-cover" alt="" />
                              ) : (
                                <div className="text-[8px] p-1 text-center font-bold text-[var(--accent)] leading-tight flex items-center justify-center h-full bg-[var(--cover)]">{b.title}</div>
                              )}
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <SearchIcon size={14} className="text-white" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {statViewType === 'genres' && (
              <div className="bg-[var(--panel)] p-5 md:p-6 rounded-3xl border border-[var(--border)] shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs md:text-sm font-black text-[var(--accent)] uppercase tracking-wider">Распределение по жанрам</h4>
                  <span className="text-[11px] font-bold text-[var(--muted)]">Всего прочитано: {totalReadBooks}</span>
                </div>
                {genreStats.length === 0 ? (
                  <p className="text-xs text-[var(--muted)] py-10 text-center">Прочитайте книги, чтобы увидеть статистику жанров.</p>
                ) : (
                  <div className="space-y-3.5 bg-[var(--paper)] p-5 rounded-2xl border border-[var(--border)]">
                    {genreStats.map(([genre, count], i) => {
                      const percent = totalReadBooks > 0 ? Math.round((count / totalReadBooks) * 100) : 0;
                      const colors = ['bg-[var(--today)]', 'bg-[var(--green-bar)]', 'bg-[var(--purple-bar)]', 'bg-[var(--orange-bar)]', 'bg-[var(--blue-bar)]', 'bg-[var(--goal-year)]'];
                      const barColor = colors[i % colors.length];

                      return (
                        <div key={genre} className="space-y-1.5">
                          <div className="flex justify-between text-xs font-bold text-[var(--heading)]">
                            <span className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${barColor}`}></span>
                              {genre}
                            </span>
                            <span>{count} книг ({percent}%)</span>
                          </div>
                          <div className="w-full bg-[var(--border)] rounded-full h-2.5 overflow-hidden shadow-inner">
                            <div className={`${barColor} h-2.5 rounded-full transition-all duration-700`} style={{ width: `${percent}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {statViewType === 'formats' && (
              <div className="bg-[var(--panel)] p-5 md:p-6 rounded-3xl border border-[var(--border)] shadow-sm space-y-4">
                <h4 className="text-xs md:text-sm font-black text-[var(--accent)] uppercase tracking-wider">Форматы прочитанных книг</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { id: 'paper', label: 'Бумажные', count: formatStats.paper, color: 'border-[var(--today)] text-[var(--accent)]', bg: 'bg-[var(--today)]' },
                    { id: 'ebook', label: 'Электронные', count: formatStats.ebook, color: 'border-[var(--blue-bar)] text-[var(--blue-ink)]', bg: 'bg-[var(--blue-bar)]' },
                    { id: 'audio', label: 'Аудиокниги', count: formatStats.audio, color: 'border-[var(--purple-bar)] text-[var(--purple-ink)]', bg: 'bg-[var(--purple-bar)]' },
                    { id: 'combo', label: 'Комбо', count: formatStats.combo, color: 'border-[var(--green-bar)] text-[var(--green-ink)]', bg: 'bg-[var(--green-bar)]' }
                  ].map(f => {
                    const percent = totalReadBooks > 0 ? Math.round((f.count / totalReadBooks) * 100) : 0;
                    return (
                      <div key={f.id} className="bg-[var(--paper)] p-4 rounded-2xl border border-[var(--border)] flex flex-col justify-between shadow-sm">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-bold text-[var(--secondary)]">{f.label}</span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full bg-[var(--surface)] border ${f.color}`}>{percent}%</span>
                        </div>
                        <div className="text-2xl font-black text-[var(--ink)] mb-2">{f.count} <span className="text-xs font-bold text-[var(--muted)]">книг</span></div>
                        <div className="w-full bg-[var(--border)] rounded-full h-1.5 overflow-hidden">
                          <div className={`${f.bg} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {statViewType === 'activity' && (
              <div className="bg-[var(--panel)] p-5 md:p-6 rounded-3xl border border-[var(--border)] shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs md:text-sm font-black text-[var(--accent)] uppercase tracking-wider">Активность чтения по дням недели</h4>
                  <span className="text-[11px] font-bold text-[var(--muted)]">Сумма прочитанных страниц</span>
                </div>
                <div className="bg-[var(--paper)] p-5 rounded-2xl border border-[var(--border)]">
                  <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
                    {weekdayStats.map(w => {
                      const maxPages = Math.max(...weekdayStats.map(item => item.pages), 1);
                      const heightPercent = Math.max(15, Math.round((w.pages / maxPages) * 100));

                      return (
                        <div key={w.day} className="bg-[var(--panel)] p-3 rounded-2xl border border-[var(--border)] flex flex-col items-center justify-between h-40">
                          <span className="text-[10px] font-black text-[var(--heading)]">{w.pages} стр.</span>
                          <div className="w-8 bg-[var(--border)] rounded-xl h-24 flex items-end overflow-hidden p-1">
                            <div className="w-full bg-[var(--button)] rounded-lg transition-all duration-700" style={{ height: `${heightPercent}%` }}></div>
                          </div>
                          <div className="text-center">
                            <span className="block text-[11px] font-bold text-[var(--muted)]">{w.day}</span>
                            <span className="hidden sm:block text-[8px] text-[var(--muted)]">{w.fullName.slice(0, 3)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ================= ROULETTE TAB ================= */}
        {activeTab === 'roulette' && (
          <div className="max-w-xl mx-auto text-center py-6">
            <div className="bg-[var(--panel)] rounded-[2.5rem] p-6 sm:p-10 shadow-sm border border-[var(--border)]">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-[var(--inset)] text-[var(--accent)] rounded-3xl mb-4 shadow-sm">
                <ShuffleIcon size={32} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[var(--heading)] mb-2">Книжная рулетка</h2>
              <p className="text-[var(--muted)] text-xs sm:text-sm mb-6">Случайный выбор следующей книги из вашего списка желаний.</p>

              {/* Genre selector for Roulette */}
              <div className="mb-6 flex justify-center items-center gap-2">
                <span className="text-xs font-bold text-[var(--secondary)]">Жанр:</span>
                <select 
                  value={rouletteGenre} 
                  onChange={(e) => setRouletteGenre(e.target.value)}
                  className="bg-[var(--paper)] border border-[var(--border)] rounded-2xl px-3 py-2 text-xs font-bold text-[var(--heading)] outline-none"
                >
                  <option value="all">Любой жанр ({wishlistBooks.length})</option>
                  {PREDEFINED_GENRES.map(g => {
                    const countInWishlist = wishlistBooks.filter(b => b.genre === g).length;
                    if (countInWishlist === 0) return null;
                    return <option key={g} value={g}>{g} ({countInWishlist})</option>;
                  })}
                </select>
              </div>

              {roulettePool.length === 0 ? (
                <div className="p-6 bg-[var(--inset)] rounded-2xl text-xs font-bold text-[var(--muted)] mb-6">
                  {wishlistBooks.length === 0 
                    ? 'В вашем виш-листе пока нет книг. Добавьте книги со статусом «Виш-лист», чтобы запустить рулетку!'
                    : 'В выбранном жанре нет книг в виш-листе. Выберите другой жанр или сбросьте фильтр.'}
                </div>
              ) : (
                <div className="mb-8">
                  <div className="w-44 sm:w-52 aspect-[2/3] mx-auto bg-[var(--inset)] rounded-3xl overflow-hidden shadow-xl border-4 border-[var(--border)] mb-4 flex items-center justify-center relative">
                    {rouletteBook ? (
                      rouletteBook.coverUrl ? (
                        <img src={rouletteBook.coverUrl} className={`w-full h-full object-cover transition-all ${isSpinning ? 'blur-sm scale-105' : 'scale-100'}`} alt="" />
                      ) : (
                        <div className="p-4 text-center text-xs font-bold text-[var(--accent)]">{rouletteBook.title}</div>
                      )
                    ) : (
                      <div className="text-[var(--muted)] font-bold text-xs p-4 text-center">Нажмите кнопку ниже, чтобы выбрать книгу</div>
                    )}
                  </div>

                  {rouletteBook && !isSpinning && (
                    <div className="space-y-2">
                      <h3 className="font-black text-lg sm:text-xl text-[var(--ink)]">{rouletteBook.title}</h3>
                      <p className="text-xs sm:text-sm text-[var(--muted)]">{rouletteBook.author} • {rouletteBook.genre}</p>
                      <button onClick={() => {
                        setBooks(books.map(b => b.id === rouletteBook.id ? { ...b, status: 'reading', dateStarted: getMoscowDateString(0) } : b));
                        setActiveTab('diary');
                      }} className="bg-[var(--spine-green)] hover:bg-[var(--success-button-hover)] text-white px-6 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-colors shadow-sm mt-3">
                        Начать читать эту книгу!
                      </button>
                    </div>
                  )}
                </div>
              )}

              {roulettePool.length > 0 && (
                <button onClick={spinRoulette} disabled={isSpinning} className="bg-[var(--button)] hover:bg-[var(--button-hover)] disabled:bg-[var(--border-input)] disabled:text-[var(--heading)] text-white px-8 py-3.5 rounded-2xl font-black text-sm sm:text-base transition-all shadow-md flex items-center gap-2 mx-auto">
                  <ShuffleIcon size={18} /> {isSpinning ? 'Крутим рулетку...' : 'Испытать удачу'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================= TOURNAMENT TAB ================= */}
        {activeTab === 'tournament' && (
          <div className="max-w-4xl mx-auto">
            {tournamentPhase === 'setup' && (
              <div className="bg-[var(--panel)] rounded-3xl p-5 sm:p-10 shadow-sm border border-[var(--border)]">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-[var(--inset)] text-[var(--accent)] rounded-3xl mb-3 shadow-sm"><TrophyIcon size={28} /></div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[var(--heading)] mb-1.5">Книжный Турнир</h2>
                  <p className="text-[var(--muted)] text-xs sm:text-base">Столкните прочитанные книги в раундах на вылет и определите главного победителя!</p>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-3 mb-6">
                  <button onClick={() => { setBracketSize(4); setSelectedForTournament([]); }} className={`px-5 py-2.5 rounded-2xl font-bold border-2 text-xs sm:text-sm transition-all ${bracketSize === 4 ? 'border-[var(--focus)] bg-[var(--paper)] text-[var(--accent)]' : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-input)]'}`}>Полуфинал (4 книги)</button>
                  <button onClick={() => { setBracketSize(8); setSelectedForTournament([]); }} className={`px-5 py-2.5 rounded-2xl font-bold border-2 text-xs sm:text-sm transition-all ${bracketSize === 8 ? 'border-[var(--focus)] bg-[var(--paper)] text-[var(--accent)]' : 'border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-input)]'}`}>Четвертьфинал (8 книг)</button>
                </div>

                <div className="mb-3 flex justify-between items-center text-xs sm:text-sm font-bold text-[var(--muted)]">
                  <span>Выберите {bracketSize} книг:</span>
                  <span className={selectedForTournament.length === bracketSize ? 'text-[var(--green-ink)]' : 'text-[var(--muted)]'}>Выбрано: {selectedForTournament.length} / {bracketSize}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
                  {readBooksList.map(book => (
                    <div key={book.id} onClick={() => toggleTournamentSelection(book.id)} className={`cursor-pointer rounded-2xl border-2 p-2.5 transition-all flex flex-col aspect-[3/4] sm:aspect-auto sm:h-28 relative overflow-hidden group ${selectedForTournament.includes(book.id) ? 'border-[var(--focus)]' : 'border-[var(--border)] hover:border-[var(--border-input)]'}`}>
                      {book.coverUrl ? (
                        <div className="absolute inset-0 z-0 opacity-40 group-hover:opacity-60 transition-opacity"><img src={book.coverUrl} className="w-full h-full object-cover blur-[2px] scale-110" alt=""/></div>
                      ) : <div className="absolute inset-0 bg-[var(--inset)] z-0"></div>}
                      
                      <div className="relative z-10 flex flex-col h-full justify-between">
                        <div className="bg-[var(--surface)]/90 backdrop-blur rounded-xl p-1.5 shadow-sm">
                          <h4 className="font-bold text-[10px] sm:text-xs text-[var(--ink)] line-clamp-2 leading-tight">{book.title}</h4>
                        </div>
                        <div className="self-end mt-auto">
                          <div className={`inline-flex rounded-full p-1 shadow-sm ${selectedForTournament.includes(book.id) ? 'bg-[var(--button)] text-white' : 'bg-[var(--surface)] text-[var(--muted)]'}`}><CheckIcon size={12} /></div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {readBooksList.length === 0 && <div className="col-span-full py-8 text-center text-[var(--accent)] font-bold text-sm">Добавьте книги со статусом «Прочитано», чтобы начать турнир!</div>}
                </div>

                <div className="text-center">
                  <button onClick={startTournament} disabled={selectedForTournament.length !== bracketSize} className="bg-[var(--button)] hover:bg-[var(--button-hover)] disabled:bg-[var(--border)] disabled:text-[var(--heading)] disabled:cursor-not-allowed text-white px-7 py-3.5 rounded-2xl font-black text-sm sm:text-base tracking-wide transition-all shadow-md w-full sm:w-auto">НАЧАТЬ ТУРНИР</button>
                </div>
              </div>
            )}

            {tournamentPhase === 'bracket' && (
              <div className="bg-[var(--duel)] rounded-3xl p-5 sm:p-10 shadow-xl text-center relative overflow-hidden text-[var(--ivory)]">
                <h3 className="text-[var(--placeholder)] font-bold tracking-widest uppercase text-xs sm:text-sm mb-6">
                  {currentRound.length === 4 ? 'Четвертьфинал' : currentRound.length === 2 ? 'Полуфинал' : 'Финал'} &nbsp;• Дуэль {currentMatchIndex + 1} из {currentRound.length}
                </h3>
                
                <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-16">
                  {currentRound[currentMatchIndex].map((book, idx) => (
                    <div key={idx} className="relative group w-full sm:w-auto">
                      <button onClick={() => selectWinner(book)} className="bg-white/5 hover:bg-white/10 border-2 border-white/10 hover:border-[var(--goal-year)] transition-all rounded-3xl p-4 w-full sm:w-64 flex flex-row sm:flex-col items-center gap-4 text-left group-hover:scale-105">
                        <div className="w-16 sm:w-32 aspect-[2/3] bg-[var(--overlay)] rounded-2xl overflow-hidden shadow-2xl shrink-0">
                          {book.coverUrl ? <img src={book.coverUrl} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-[var(--placeholder)] text-[10px] text-center p-2">{book.title}</div>}
                        </div>
                        <div className="text-left sm:text-center flex-1">
                          <h4 className="font-black text-white text-sm sm:text-lg line-clamp-2">{book.title}</h4>
                          <p className="text-[var(--placeholder)] text-xs sm:text-sm mt-1">{book.author}</p>
                        </div>
                      </button>
                    </div>
                  ))}
                  
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none hidden sm:flex">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--goal-year)] flex items-center justify-center text-[var(--ink)] font-black text-xl italic shadow-lg border-4 border-[var(--duel)]">VS</div>
                  </div>
                </div>
              </div>
            )}

            {tournamentPhase === 'winner' && (
              <div className="bg-gradient-to-br from-[var(--gradient-brown)] to-[var(--wood)] rounded-3xl p-6 sm:p-12 text-center text-white shadow-2xl relative overflow-hidden">
                <TrophyIcon size={56} className="mx-auto mb-3 text-[var(--ivory)] drop-shadow-lg" />
                <h2 className="text-2xl sm:text-4xl font-black mb-1.5 tracking-tight">Абсолютный Чемпион!</h2>
                <p className="text-[var(--cream)] mb-6 font-bold text-xs sm:text-base">Победитель вашего книжного турнира</p>
                
                <div className="w-28 sm:w-44 aspect-[2/3] mx-auto bg-[var(--overlay)] rounded-2xl overflow-hidden shadow-2xl ring-4 ring-[var(--ivory)] ring-offset-4 ring-offset-[var(--goal-year)] mb-5 transform hover:scale-105 transition-transform">
                  {tournamentWinner?.coverUrl ? <img src={tournamentWinner.coverUrl} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-[var(--placeholder)] p-3 text-center font-bold text-xs">{tournamentWinner?.title}</div>}
                </div>
                
                <h3 className="text-xl sm:text-3xl font-black mb-1 px-4">{tournamentWinner?.title}</h3>
                <p className="text-base sm:text-xl text-[var(--cream)] mb-6">{tournamentWinner?.author}</p>
                
                <button onClick={() => setTournamentPhase('setup')} className="bg-[var(--surface)] text-[var(--ink)] px-7 py-3 rounded-2xl font-black text-sm sm:text-base hover:bg-[var(--cream)] transition-colors shadow-lg">Новый турнир</button>
              </div>
            )}
          </div>
        )}
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-[var(--panel)]/95 backdrop-blur-md border-t border-[var(--border)] py-2 px-3 z-30 flex justify-around items-center lg:hidden shadow-lg">
        <button onClick={() => setActiveTab('diary')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'diary' ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
          <ClockIcon size={18} />
          <span className="text-[9px] font-bold">Дневник</span>
        </button>
        <button onClick={() => setActiveTab('library')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'library' ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
          <BookOpenIcon size={18} />
          <span className="text-[9px] font-bold">Библиотека</span>
        </button>
        <button onClick={() => setActiveTab('analytics')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'analytics' ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
          <BarChart2Icon size={18} />
          <span className="text-[9px] font-bold">Аналитика</span>
        </button>
        <button onClick={() => setActiveTab('roulette')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'roulette' ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
          <ShuffleIcon size={18} />
          <span className="text-[9px] font-bold">Рулетка</span>
        </button>
        <button onClick={() => setActiveTab('tournament')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'tournament' ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
          <TrophyIcon size={18} />
          <span className="text-[9px] font-bold">Турнир</span>
        </button>
        <button onClick={() => setActiveTab('livelib')} className={`flex flex-col items-center gap-0.5 ${activeTab === 'livelib' ? 'text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
          <LayersIcon size={18} />
          <span className="text-[9px] font-bold">Топ-100</span>
        </button>
      </div>

      {/* Fullscreen Sketchnote Modal Viewer */}
      {sketchnoteModalUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-md" onClick={() => setSketchnoteModalUrl(null)}>
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-[var(--paper)] shadow-2xl p-2 flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center px-3 py-2 border-b border-[var(--border)]">
              <span className="text-xs font-bold text-[var(--accent)]">Визуальный конспект / Скетч</span>
              <button onClick={() => setSketchnoteModalUrl(null)} className="text-[var(--secondary)] hover:text-[var(--ink)] p-1"><XIcon size={20}/></button>
            </div>
            <div className="overflow-auto flex-1 p-2 flex justify-center items-center">
              <img src={sketchnoteModalUrl} alt="Sketchnote" className="max-w-full max-h-[80vh] object-contain rounded-lg" />
            </div>
          </div>
        </div>
      )}

      {/* Monthly Summary Share Card Modal */}
      {isSummaryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[var(--overlay)]/60 backdrop-blur-sm" onClick={() => setIsSummaryModalOpen(false)}></div>
          <div className="bg-[var(--panel)] rounded-[2.5rem] shadow-2xl relative z-10 w-full max-w-[340px] overflow-hidden flex flex-col border border-[var(--border)]">
            <div className="bg-gradient-to-br from-[var(--gradient-brown)] via-[var(--gradient-purple)] to-[var(--gradient-red)] p-5 text-white text-center flex flex-col items-center">
              <h2 className="text-2xl font-black mb-1 uppercase tracking-wider">Итоги месяца</h2>
              <p className="text-white font-bold mb-5 bg-black/10 px-3.5 py-1 rounded-full uppercase text-xs tracking-widest backdrop-blur-sm">
                {currentMonth.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}
              </p>
              
              <div className="grid grid-cols-2 gap-2.5 w-full mb-5">
                <div className="bg-black/10 backdrop-blur-sm rounded-3xl p-3.5 border border-white/30 shadow-inner">
                  <div className="text-3xl font-black">{readThisTargetMonth.length}</div>
                  <div className="text-[9px] font-bold text-white uppercase mt-1">Книг</div>
                </div>
                <div className="bg-black/10 backdrop-blur-sm rounded-3xl p-3.5 border border-white/30 shadow-inner">
                  <div className="text-3xl font-black">{totalPagesThisMonth}</div>
                  <div className="text-[9px] font-bold text-white uppercase mt-1">Страниц</div>
                </div>
                <div className="col-span-2 bg-black/10 backdrop-blur-sm rounded-3xl p-3.5 border border-white/30 shadow-inner">
                  <div className="text-2xl font-black">{Math.floor(totalMinutesThisMonth / 60)}ч {totalMinutesThisMonth % 60}м</div>
                  <div className="text-[9px] font-bold text-white uppercase mt-1">Время за чтением</div>
                </div>
              </div>
              
              {readThisTargetMonth.length > 0 && (
                <div className="w-full">
                  <p className="text-[9px] uppercase font-bold text-white mb-2">Прочитано в этом месяце:</p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {readThisTargetMonth.map(b => (
                      <div key={b.id} className="w-10 aspect-[2/3] bg-[var(--overlay)] rounded-xl shadow-md overflow-hidden border border-white/30">
                        {b.coverUrl ? <img src={b.coverUrl} className="w-full h-full object-cover" alt="" /> : <div className="text-[5px] p-0.5 text-center font-bold">{b.title}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-5 text-[8px] uppercase tracking-widest text-white">LibriMori Tracker</div>
            </div>
            <div className="p-3.5 flex gap-2 justify-center bg-[var(--panel)]">
              <button onClick={() => setIsSummaryModalOpen(false)} className="px-5 py-2 bg-[var(--border)] hover:bg-[var(--hover)] text-[var(--heading)] rounded-2xl font-bold text-xs transition-colors">Закрыть</button>
            </div>
          </div>
        </div>
      )}

      {/* Book Edit / Add Modal */}
      {isModalOpen && currentBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="absolute inset-0 bg-[var(--overlay)]/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-[var(--panel)] rounded-[2.5rem] shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto relative z-10 flex flex-col border border-[var(--border)]">
            
            <div className="flex justify-between items-center p-4 sm:p-5 border-b border-[var(--border)] sticky top-0 bg-[var(--panel)]/95 backdrop-blur-md z-20">
              <h2 className="text-lg sm:text-xl font-black text-[var(--heading)]">{books.some(book => book.id === currentBook.id) ? 'Редактирование' : 'Новая книга'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="bg-[var(--border)] hover:bg-[var(--hover)] p-2 rounded-full text-[var(--secondary)] transition-colors"><XIcon size={18}/></button>
            </div>

            <form onSubmit={handleSaveBook} className="p-4 sm:p-6 space-y-5 sm:space-y-6">
              <IsbnLookup key={currentBook.id} book={currentBook} books={books} onFound={(details) => {
                setCurrentBook(previous => {
                  if (!previous || previous.id !== currentBook.id) return previous;
                  const updated = { ...previous, isbn: details.isbn };
                  for (const field of ['title', 'author', 'annotation', 'totalPages', 'coverUrl']) {
                    if (!previous[field] && details[field]) updated[field] = details[field];
                  }
                  return updated;
                });
              }} />
              
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                <div className="w-full sm:w-40 shrink-0 flex flex-col gap-2.5">
                  <div className="aspect-[2/3] bg-[var(--inset)] rounded-3xl border-2 border-dashed border-[var(--border-input)] overflow-hidden relative flex items-center justify-center group max-w-[160px] mx-auto sm:max-w-none w-full">
                    {(currentBook.coverUrl || currentBook.title?.trim()) ? (
                      <img src={currentBook.coverUrl || createBookCover(currentBook.title, canonicalAuthor(currentBook.author))} className="w-full h-full object-cover" alt={currentBook.coverUrl ? "Обложка книги" : "Автоматическая обложка"} />
                    ) : (
                      <span className="text-[var(--muted)] font-bold text-xs text-center px-4">Обложка</span>
                    )}
                  </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="cover-upload" className="cursor-pointer bg-[var(--paper)] border border-[var(--border-input)] text-[var(--ink)] text-xs font-bold px-3 py-2 rounded-xl text-center w-full hover:bg-[var(--surface)] transition-colors">С устройства</label>
                      <button type="button" onClick={() => {
                        setCustomModal({
                          title: 'Вставить URL обложки:', type: 'prompt', defaultValue: currentBook.coverUrl || '',
                          onSubmit: (url) => { if (url) setCurrentBook({...currentBook, coverUrl: url}); setCustomModal(null); }
                        });
                      }} className="bg-[var(--paper)] border border-[var(--border-input)] text-[var(--ink)] text-xs font-bold px-3 py-2 rounded-xl text-center w-full hover:bg-[var(--surface)] transition-colors">По ссылке</button>
                    </div>
                  <button type="button" disabled={imageBusy || !currentBook.title?.trim()}
                    className="mt-2 text-sm font-bold text-[var(--accent)] disabled:opacity-50"
                    onClick={() => void handleGenerateCover()}>Создать обложку с ИИ</button>
                  <input type="file" id="cover-upload" accept="image/*" disabled={imageBusy} className="hidden" onChange={event => void handleImageUpload(event, 'coverUrl', 'cover')} />
                </div>

                <div className="flex-1 space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Название книги *</label>
                    <input required type="text" value={currentBook.title} onChange={(e) => setCurrentBook({...currentBook, title: e.target.value})} className="w-full border-2 border-[var(--border)] rounded-2xl p-3 font-bold text-xs sm:text-sm focus:border-[var(--focus)] outline-none bg-[var(--paper)] text-[var(--ink)]" />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="space-y-1 flex-1">
                      <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Автор</label>
                      <input type="text" value={currentBook.author} onChange={(e) => setCurrentBook({...currentBook, author: e.target.value})} className="w-full border-2 border-[var(--border)] rounded-2xl p-3 font-bold text-xs sm:text-sm focus:border-[var(--focus)] outline-none bg-[var(--paper)] text-[var(--ink)]" />
                    </div>
                    <div className="space-y-1 flex-1">
                      <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Жанр</label>
                      <select 
                        value={currentBook.genre || 'Проза'} 
                        onChange={(e) => setCurrentBook({...currentBook, genre: e.target.value})}
                        className="w-full border-2 border-[var(--border)] rounded-2xl p-3 font-bold text-xs sm:text-sm focus:border-[var(--focus)] outline-none bg-[var(--paper)] text-[var(--ink)] cursor-pointer"
                      >
                        {PREDEFINED_GENRES.map(g => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="book-tags" className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Теги</label>
                    <input
                      key={currentBook.id}
                      id="book-tags"
                      type="text"
                      defaultValue={(currentBook.tags || []).join(', ')}
                      onChange={(event) => {
                        const tags = [...new Map(event.target.value.split(',')
                          .map(cleanText)
                          .filter(Boolean)
                          .map(tag => [tag.toLocaleLowerCase('ru-RU'), tag])).values()];
                        setCurrentBook(previous => ({ ...previous, tags }));
                      }}
                      placeholder="Например: любимое, перечитать, книжный клуб"
                      aria-describedby="book-tags-hint"
                      className="w-full border-2 border-[var(--border)] rounded-2xl p-3 font-bold text-xs sm:text-sm focus:border-[var(--focus)] outline-none bg-[var(--paper)] text-[var(--ink)]"
                    />
                    <p id="book-tags-hint" className="text-[10px] text-[var(--muted)]">Разделяйте теги запятыми.</p>
                  </div>

                  <div className="bg-[var(--inset)] p-3 rounded-2xl border border-[var(--border)] space-y-2">
                    <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Книжная серия / Цикл</label>
                    <div className="flex gap-2">
                      <input type="text" placeholder="Напр. Воспоминания о прошлом Земли" value={currentBook.seriesName || ''} onChange={(e) => setCurrentBook({...currentBook, seriesName: e.target.value})} className="flex-1 border-2 border-[var(--border)] rounded-xl p-2 font-bold text-xs bg-[var(--surface)] outline-none text-[var(--ink)]" />
                      <input type="number" placeholder="№" value={currentBook.seriesIndex || ''} onChange={(e) => setCurrentBook({...currentBook, seriesIndex: e.target.value ? Number(e.target.value) : ''})} className="w-16 border-2 border-[var(--border)] rounded-xl p-2 font-bold text-xs bg-[var(--surface)] outline-none text-[var(--ink)] text-center" />
                    </div>
                  </div>

                  {/* Sketchnote Image Upload & URL input */}
                  <div className="bg-[var(--inset)] p-3 rounded-2xl border border-[var(--border)] space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider flex items-center gap-1.5">
                        🎨 Визуальный конспект / Sketchnote
                      </label>
                      {currentBook.sketchnoteUrl && (
                        <button type="button" onClick={() => setSketchnoteModalUrl(currentBook.sketchnoteUrl)} className="text-[10px] font-bold text-[var(--accent)] hover:underline flex items-center gap-1">
                          <EyeIcon size={12} /> Предпросмотр
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2 items-center">
                      <input 
                        type="text" 
                        placeholder="Ссылка на конспект или загрузите файл..." 
                        value={currentBook.sketchnoteUrl || ''} 
                        onChange={(e) => setCurrentBook({...currentBook, sketchnoteUrl: e.target.value})}
                        className="flex-1 border-2 border-[var(--border)] rounded-xl p-2 font-bold text-xs bg-[var(--surface)] outline-none text-[var(--ink)]"
                      />
                      <label htmlFor="sketchnote-upload" className="cursor-pointer bg-[var(--button)] hover:bg-[var(--button-hover)] text-white text-[11px] font-bold px-3 py-2 rounded-xl shrink-0 transition-colors shadow-sm">
                        Загрузить
                      </label>
                      <input type="file" id="sketchnote-upload" accept="image/*" disabled={imageBusy} className="hidden" onChange={event => void handleImageUpload(event, 'sketchnoteUrl', 'sketch')} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Формат</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {FORMATS.map(f => (
                        <button key={f.id} type="button" onClick={() => setCurrentBook({...currentBook, format: f.id})} className={`flex items-center justify-center gap-1 py-2 px-2 rounded-xl border-2 font-bold text-[11px] transition-all ${currentBook.format === f.id ? 'border-[var(--focus)] bg-[var(--paper)] text-[var(--accent)] shadow-sm' : 'border-[var(--border)] bg-[var(--panel)] text-[var(--secondary)]'}`}>
                          <f.icon size={13} /> {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[var(--inset)] p-4 rounded-3xl border border-[var(--border)] space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Статус</label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 bg-[var(--panel)] rounded-2xl border-2 border-[var(--border)] p-1 gap-1">
                    {STATUSES.map(s => (
                      <button key={s.id} type="button" onClick={() => setCurrentBook({...currentBook, status: s.id})} className={`py-1.5 text-[11px] font-bold rounded-xl transition-all ${currentBook.status === s.id ? 'bg-[var(--button)] text-white shadow-sm' : 'text-[var(--secondary)] hover:bg-[var(--border)]'}`}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Всего страниц</label>
                    <input type="number" value={currentBook.totalPages} onChange={(e) => setCurrentBook({...currentBook, totalPages: e.target.value ? Number(e.target.value) : ''})} className="w-full border-2 border-[var(--border)] rounded-2xl p-2.5 font-bold text-xs sm:text-sm bg-[var(--surface)] outline-none text-[var(--ink)]" />
                  </div>
                  
                  {(currentBook.status === 'reading' || currentBook.status === 'rereading' || currentBook.status === 'dropped') && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Прочитано</label>
                      <input type="number" value={currentBook.readPages} onChange={(e) => setCurrentBook({...currentBook, readPages: e.target.value ? Number(e.target.value) : 0})} className="w-full border-2 border-[var(--border)] rounded-2xl p-2.5 font-bold text-xs sm:text-sm bg-[var(--surface)] outline-none text-[var(--ink)]" />
                    </div>
                  )}

                  <div className="col-span-2 sm:col-span-3"><StarRating value={currentBook.rating} onChange={rating => setCurrentBook({ ...currentBook, rating })} /></div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Дата начала</label>
                    <input type="date" value={currentBook.dateStarted || ''} onChange={(e) => setCurrentBook({...currentBook, dateStarted: e.target.value})} className="w-full border-2 border-[var(--border)] rounded-2xl p-2.5 font-bold text-xs bg-[var(--surface)] text-[var(--heading)] outline-none" />
                  </div>
                  {currentBook.status !== 'wishlist' && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Дата завершения</label>
                      <input type="date" value={currentBook.dateFinished || ''} onChange={(e) => setCurrentBook({...currentBook, dateFinished: e.target.value})} className="w-full border-2 border-[var(--border)] rounded-2xl p-2.5 font-bold text-xs bg-[var(--surface)] text-[var(--heading)] outline-none" />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Аннотация</label>
                  <textarea rows="2" value={currentBook.annotation || ''} onChange={(e) => setCurrentBook({...currentBook, annotation: e.target.value})} className="w-full border-2 border-[var(--border)] rounded-2xl p-3 font-medium text-xs sm:text-sm outline-none bg-[var(--paper)] resize-none text-[var(--ink)]" placeholder="О чем книга..."></textarea>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Резюме / Рецензия</label>
                  <textarea rows="2" value={currentBook.summary || ''} onChange={(e) => setCurrentBook({...currentBook, summary: e.target.value})} className="w-full border-2 border-[var(--border)] rounded-2xl p-3 font-medium text-xs sm:text-sm outline-none bg-[var(--paper)] resize-none text-[var(--ink)]"></textarea>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[var(--muted)] uppercase tracking-wider">Цитаты</label>
                  <textarea rows="2" value={currentBook.quotes || ''} onChange={(e) => setCurrentBook({...currentBook, quotes: e.target.value})} className="w-full border-2 border-[var(--border)] rounded-2xl p-3 font-medium text-xs sm:text-sm outline-none bg-[var(--paper)] resize-none text-[var(--ink)]"></textarea>
                </div>
              </div>

              {imageBusy && <p role="status" className="text-sm text-[var(--secondary)]">Подготавливаем изображение…</p>}
              {imageError && <p role="alert" className="text-sm text-[var(--danger-ink)]">{imageError}</p>}
              <div className="pt-2 flex flex-col-reverse sm:flex-row justify-between items-center gap-3">
                {currentBook.id.toString().length < 10 ? (
                  <button type="button" onClick={() => handleDeleteBook(currentBook.id)} className="w-full sm:w-auto flex items-center justify-center gap-2 text-[var(--danger-ink)] hover:bg-[var(--danger-hover)] px-4 py-2.5 rounded-2xl font-bold text-xs transition-colors">
                    <TrashIcon size={16}/> Удалить
                  </button>
                ) : <div></div>}
                <button type="submit" disabled={imageBusy} className="w-full sm:w-auto bg-[var(--button)] hover:bg-[var(--button-hover)] text-white px-7 py-3 rounded-2xl font-black text-sm transition-colors shadow-lg disabled:opacity-50">
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSnapshotsOpen && <SnapshotPanel data={snapshotData} onRestore={applyLibrary} onClose={() => setIsSnapshotsOpen(false)} />}

      {pageWheelBook && <PageWheel key={pageWheelBook.id} book={pageWheelBook} mode={logPageMode[pageWheelBook.id] || 'page'} initial={logPagesInput[pageWheelBook.id] ?? ''}
        onClose={() => setPageWheelBookId(null)} onSelect={value => {
          const id = pageWheelBook.id;
          setLogPagesInput(prev => ({ ...prev, [id]: value }));
          setLogProgressErrors(prev => ({ ...prev, [id]: '' }));
          if (logPageMode[id] === 'delta') setLogMinutesInput(prev => ({ ...prev, [id]: Math.round(value * 1.5) }));
          setPageWheelBookId(null);
        }} />}
      {celebratedBook && <ReadingCelebration book={celebratedBook} onClose={() => setCelebratedBook(null)}
        onShelf={!shelfIds.includes(celebratedBook.id) ? () => {
          putOnShelf(celebratedBook.id);
          setCelebratedBook(null);
          showPersonalShelf();
        } : null} />}

      {/* Custom Modal Dialog */}
      {customModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[var(--overlay)]/60 backdrop-blur-sm" onClick={() => setCustomModal(null)}></div>
          <div className="bg-[var(--panel)] rounded-[2rem] p-5 shadow-2xl relative z-10 w-full max-w-sm border border-[var(--border)]">
            <h3 className="text-base font-bold text-[var(--heading)] mb-3">{customModal.title}</h3>
            
            {customModal.type === 'prompt' && (
              <input 
                autoFocus
                type="text" 
                defaultValue={customModal.defaultValue}
                className="w-full border-2 border-[var(--border)] rounded-2xl p-3 font-bold text-xs sm:text-sm outline-none focus:border-[var(--focus)] mb-5 bg-[var(--paper)] text-[var(--ink)]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    customModal.onSubmit(e.currentTarget.value);
                  }
                }}
                id="custom-modal-input"
              />
            )}

            <div className="flex gap-2.5 justify-end">
              {customModal.type !== 'info' && (
                <button onClick={() => setCustomModal(null)} className="px-4 py-2 rounded-xl font-bold text-xs text-[var(--secondary)] hover:bg-[var(--border)] transition-colors">
                  Отмена
                </button>
              )}
              <button 
                onClick={() => {
                  if (customModal.type === 'prompt') {
                    const input = document.getElementById('custom-modal-input');
                    customModal.onSubmit(input ? input.value : '');
                  } else {
                    customModal.onSubmit();
                  }
                }} 
                className="px-4 py-2 rounded-xl font-bold text-xs text-white bg-[var(--button)] hover:bg-[var(--button-hover)] transition-colors shadow-md"
              >
                ОК
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
