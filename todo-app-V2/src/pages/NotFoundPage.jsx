import { Link } from 'react-router';
export default function NotFoundPage() { return <section className="welcome-panel"><span className="eyebrow">404 · СТРАНИЦА НЕ НАЙДЕНА</span><h1>Кажется,<br/><span>мы свернули не туда.</span></h1><p>Такой страницы не существует. Вернитесь к своим задачам.</p><Link className="button-primary" to="/">На главную <span>→</span></Link></section>; }
