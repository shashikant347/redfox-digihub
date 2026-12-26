export default function Reviews({ whatsapp, copy = {} }) {
  return (
    <section className="reviews-section" aria-labelledby="reviews-title">
      <div className="reviews-inner">
        <div className="reviews-copy">
          <span className="reviews-kicker"><i /> {copy.reviewTag}</span>
          <h2 id="reviews-title">{copy.reviewTitle}</h2>
          <p>{copy.reviewLead}</p>
          <a className="reviews-cta" href={whatsapp || '/contact'} target={whatsapp ? '_blank' : undefined} rel={whatsapp ? 'noopener noreferrer' : undefined}>
            {copy.reviewButton} <span aria-hidden="true">&#8599;</span>
          </a>
        </div>

        <article className="reviews-note">
          <span className="reviews-quote-mark" aria-hidden="true">“</span>
          <img className="reviews-mark" src="/logo-mark.png" alt="" />
          <span className="reviews-note-label">{copy.reviewNoteTag}</span>
          <h3>{copy.reviewNoteTitle}</h3>
          <p>{copy.reviewNoteBody}</p>
          <span className="reviews-note-line" />
          <small>{copy.reviewNoteFooter}</small>
        </article>
      </div>
    </section>
  );
}
