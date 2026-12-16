import { useEffect, useRef, useState } from 'react';
import { person } from '../data/profile.js';
import './Hero.css';

export default function Hero() {
  const hero = useRef(null);
  const canvas = useRef(null);
  const copy = useRef(null);
  const tags = useRef(null);
  const scene = useRef(null);
  // idle: server render · loading: fetching three.js · ready · failed: no WebGL
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    import('../three/laptopScene.js')
      .then(async ({ mountLaptop }) => {
        // the laptop's screen is drawn in JetBrains Mono; wait for it so the first frame isn't in a fallback face
        await document.fonts?.load('400 21px "JetBrains Mono"').catch(() => {});
        if (cancelled) return;
        scene.current = mountLaptop({
          canvas: canvas.current,
          hero: hero.current,
          copybox: copy.current,
          nav: document.getElementById('nav'),
          tags: tags.current,
          onReady: () => setStatus('ready'),
        });
      })
      .catch(() => !cancelled && setStatus('failed'));
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <section id="hero" className="hero" ref={hero} aria-labelledby="hero-title">
      <canvas
        ref={canvas}
        className="hero__gl"
        aria-label="A 3D laptop that types Python and runs an embedding model on its screen. Drag to turn it, click it to take it apart."
        role="img"
      />
      <div className="ptags" ref={tags} />
      {(status === 'loading' || status === 'failed') && (
        <div className="hero__load" aria-hidden="true" data-state={status}>
          {status === 'loading' ? 'Loading the 3D laptop…' : 'This browser can’t show the 3D laptop.'}
        </div>
      )}

      <div className="hero__copy-layer">
        <div className="wrap">
          <div className="hero__copy" ref={copy}>
            <h1 id="hero-title" className="hero__title">
              <span className="hero__who">
                <i aria-hidden="true" />
                <span>
                  {person.name}
                  <span className="hero__sep"> · </span>
                  <span className="hero__role">Senior software engineer</span>
                </span>
              </span>{' '}
              <span className="hero__line">Full-stack platforms, from Postgres schema to React.</span>
            </h1>
            <p className="hero__lede">
              Based in Calgary, AB. I spent five-plus years at Tarjama building its translation and vendor platforms
              in TypeScript, Python and PostgreSQL.
            </p>
            <div className="btns">
              <a className="btn btn--fill" href="#work">See my work</a>
              <a className="btn" href="#contact">Get in touch</a>
            </div>
          </div>
        </div>
      </div>

      <a className="hero__down" href="#about" aria-label="Scroll to About">
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}
