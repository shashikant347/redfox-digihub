import { Link } from 'react-router-dom';


export default function NotFound({ copy = {} }) {
  return (
    <main>
      <section className="pg-head">
        <h1>{copy.title}</h1>
        <p className="lead">{copy.lead}</p>
        <Link className="btn" to="/">{copy.button}</Link>
      </section>
    </main>
  );
}
