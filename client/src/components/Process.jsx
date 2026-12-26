import { useRef } from 'react';
import useTimelineProgress from '../hooks/useTimelineProgress.js';

export default function Process({ steps, heading = true, copy = {} }) {
  const ref = useRef(null);
  useTimelineProgress(ref, true);

  return (
    <section id="process">
      {heading && (
        <>
          <h2>{copy.stepsTitle}</h2>
          <p className="lead">{copy.stepsLead}</p>
        </>
      )}
      <div className="tl" ref={ref}>
        {steps.map((s) => (
          <div key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
