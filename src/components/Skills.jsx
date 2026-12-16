import { skills } from '../data/profile.js';
import './Skills.css';

export default function Skills() {
  return (
    <section id="skills" className="skills" aria-labelledby="skills-title">
      <div className="wrap">
        <h2 id="skills-title">What I work with</h2>
        <div className="sk">
          {skills.map(([group, list]) => (
            <div key={group}>
              <h3>{group}</h3>
              <ul>
                {list.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
