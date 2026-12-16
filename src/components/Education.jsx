import { education, courses } from '../data/profile.js';
import './Education.css';

export default function Education() {
  return (
    <section id="learning" className="learning" aria-label="Education and professional development">
      <div className="wrap ed">
        <div>
          <h2>Education</h2>
          {education.map((e) => (
            <div className="ed__item" key={e.title}>
              <time dateTime={e.year}>{e.year}</time>
              <h3>{e.title}</h3>
              <p>
                {e.school}, {e.place}
              </p>
            </div>
          ))}
        </div>
        <div>
          <h2>Professional development</h2>
          <ul className="pd">
            {courses.map(([name, label, iso]) => (
              <li key={name}>
                <span>{name}</span>
                <time dateTime={iso}>{label}</time>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
