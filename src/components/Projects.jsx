import { useEffect, useRef } from 'react';
import { projects, packages } from '../data/profile.js';
import ProjectArt from './ProjectArt.jsx';
import './Projects.css';

export default function Projects() {
  const grid = useRef(null);

  // Touch screens have no hover, so play a card's illustration while it's on screen.
  useEffect(() => {
    if (!matchMedia('(hover: none)').matches) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-inview', e.isIntersecting)),
      { threshold: 0.6 },
    );
    grid.current.querySelectorAll('.card').forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title">Selected work</h2>
        <div className="grid" ref={grid}>
          {projects.map((p) => (
            <article className="card" key={p.title}>
              <ProjectArt kind={p.art} />
              <h3>{p.title}</h3>
              <p className="card__kind">{p.kind}</p>
              <p>{p.description}</p>
              <p className="card__result">{p.result}</p>
              <ul className="tags" aria-label={`${p.title} stack`}>
                {p.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="oss">
          <h3>Open source on npm</h3>
          <ul>
            {packages.map((pkg) => (
              <li key={pkg.name}>
                <a className="oss__name" href={pkg.npm}>{pkg.name}</a>
                <p>{pkg.description}</p>
                <a className="oss__src" href={pkg.repo} aria-label={`${pkg.name} source code on GitHub`}>Source</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
