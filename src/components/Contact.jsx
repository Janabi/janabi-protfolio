import { useEffect, useRef, useState } from 'react';
import { person } from '../data/profile.js';
import './Contact.css';

const LABEL = { idle: 'Copy email', done: 'Copied', failed: 'Select it above instead' };

export default function Contact() {
  const [copy, setCopy] = useState('idle');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopy('done');
    } catch {
      setCopy('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopy('idle'), 2200);
  }

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title">Let’s talk.</h2>
        <p>Email is the fastest way to reach me.</p>
        <address>
          <a href={`mailto:${person.email}`}>{person.email}</a>
          <span aria-hidden="true"> · </span>
          <a href={`tel:${person.phoneHref}`}>{person.phone}</a>
          <span aria-hidden="true"> · </span>
          <span>
            {person.city}, {person.region}
          </span>
        </address>
        <div className="cl">
          <button className="cl__fill" type="button" onClick={copyEmail} data-state={copy}>
            {LABEL[copy]}
          </button>
          <a href={`mailto:${person.email}`}>Email me</a>
          <a href={person.github} rel="me">GitHub</a>
          <a href={person.linkedin} rel="me">LinkedIn</a>
        </div>
        <p className="sr-only" aria-live="polite">
          {copy === 'done' ? 'Email address copied.' : copy === 'failed' ? 'Copying didn’t work. The address is shown above.' : ''}
        </p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <span>
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {person.name}
        </span>
        <span>Built with React and three.js, served as static HTML.</span>
      </div>
    </footer>
  );
}
