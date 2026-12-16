import { useEffect, useRef, useState } from 'react';
import { person } from '../data/profile.js';
import './Header.css';

const links = [
  ['#work', 'Work'],
  ['#experience', 'Experience'],
  ['#skills', 'Skills'],
  ['#contact', 'Contact'],
];

// Must match the max-width in Header.css where the links fold into the menu.
const MENU_QUERY = '(max-width: 48rem)';

export default function Header() {
  const [open, setOpen] = useState(false);
  const navRef = useRef(null);
  const toggleRef = useRef(null);

  // While the menu is open: Escape, a tap outside it, or widening past the
  // breakpoint closes it. Browser-only, so it lives in an effect.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (e) => {
      if (!navRef.current?.contains(e.target)) setOpen(false);
    };
    const mq = window.matchMedia(MENU_QUERY);
    const onMq = () => {
      if (!mq.matches) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      mq.removeEventListener('change', onMq);
    };
  }, [open]);

  return (
    <header className={open ? 'nav nav--open' : 'nav'} id="nav" ref={navRef}>
      <a className="nav__mark" href="#hero" aria-label={`${person.name}, back to top`}>
        {person.name}
      </a>
      <nav aria-label="Sections">
        <button
          type="button"
          className="nav__toggle"
          ref={toggleRef}
          aria-expanded={open}
          aria-controls="nav-links"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav__burger" aria-hidden="true" />
        </button>
        <ul className="nav__links" id="nav-links">
          {links.map(([href, label]) => (
            <li key={href}>
              <a href={href} onClick={() => setOpen(false)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
