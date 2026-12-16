import { figures } from '../data/profile.js';
import './About.css';

export default function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <div className="wrap about__grid">
        <h2 id="about-title">I ship production systems end to end.</h2>
        <div>
          <p>
            My work runs from PostgreSQL schema design and Domain-Driven Design service boundaries through to the React
            screens people click on. Most of it has been real-time collaboration, semantic search and API integration
            across distributed services.
          </p>
          <p>
            I work in cross-functional Agile teams with product, QA and design. Right now I’m building depth in
            AI-assisted development: prompt engineering, AI agents and the Model Context Protocol (MCP).
          </p>
          <ul className="figs">
            {figures.map((f) => (
              <li key={f.label}>
                <b className="num">
                  {f.value}
                  <em>{f.unit}</em>
                  {f.suffix}
                </b>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
