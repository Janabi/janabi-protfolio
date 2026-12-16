import { employer, roles } from '../data/profile.js';
import './Experience.css';

const longest = Math.max(...roles.map((r) => r.months));
const [start, end] = [roles.at(-1).period.split(' – ')[0], roles[0].period.split(' – ')[1]];

export default function Experience() {
  return (
    <section id="experience" className="experience" aria-labelledby="experience-title">
      <div className="wrap">
        <h2 id="experience-title">Experience</h2>
        <p className="note">
          {employer.name}, {employer.place} · <time dateTime={employer.start}>{start}</time> to{' '}
          <time dateTime={employer.end}>{end}</time>. Each bar is time in the role, on one scale.
        </p>
        <ol className="tl">
          {roles.map((r) => (
            <li className="tl__row" key={r.title}>
              <p className="tl__when">
                <time dateTime={r.start}>{r.period.split(' – ')[0]}</time> – <time dateTime={r.end}>{r.period.split(' – ')[1]}</time>
              </p>
              <div>
                <h3>
                  {r.title} <span>· {employer.name}</span>
                </h3>
                <ul>
                  {r.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div className="tl__bar" role="img" aria-label={`${r.months} months in the role`}>
                  <i style={{ width: `${(r.months / longest) * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
