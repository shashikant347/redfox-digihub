export default function VideoShowcase({ channel = 'https://www.youtube.com/@redfoxonline', social = [], media = {}, copy = {} }) {
  const channelUrl = channel || 'https://www.youtube.com/@redfoxonline';
  const handle = channelUrl.match(/@([^/?]+)/)?.[1] || 'redfoxonline';
  const featuredVideoId = media.featuredVideoId || 'h4V5lRwVksc';
  const videos = media.videoCards || [];
  const shorts = media.shorts || [];
  const videoHeading = String(copy.videoTitle || '').split(/\r?\n/);
  const shortsHeading = String(copy.shortsTitle || '').split(/\r?\n/);
  const socialUrls = Object.fromEntries(social.map((item) => [item.id, item.url]));

  return (
    <section className="video-showcase" aria-labelledby="video-showcase-title">
      <div className="video-showcase-head">
        <div>
          <span className="video-kicker"><i /> {copy.videoTag}</span>
          <h2 id="video-showcase-title">{videoHeading[0]}{videoHeading.length > 1 && <><br /><span>{videoHeading.slice(1).join(' ')}</span></>}</h2>
        </div>
        <p>{copy.videoLead}</p>
      </div>

      <div className="video-showcase-grid">
        <div className="video-feature">
          <div className="video-player-wrap">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${featuredVideoId}`}
              title="Red Fox videos on YouTube"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <a className="video-feature-foot" href={`${channelUrl.replace(/\/$/, '')}/videos`} target="_blank" rel="noopener noreferrer"><span>{copy.videoChannelButton}</span><span aria-hidden="true">↗</span></a>
        </div>

        <div className="video-side">
          {videos.map((video, index) => (
            <a className="video-link-card" key={`${video.title}-${video.kind}`} href={channelUrl} target="_blank" rel="noopener noreferrer">
              <span className="video-card-no">{String(index + 1).padStart(2, '0')}</span>
              <span className="video-card-copy"><small>{video.kind}</small><b>{video.title}</b></span>
              <span className="video-card-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
          <a className="video-channel-link" href={channelUrl} target="_blank" rel="noopener noreferrer">
            <span className="video-youtube-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" /></svg></span>
            <span><small>Follow along</small><b>@{handle}</b></span>
            <span className="video-card-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div className="shorts-highlight">
        <div className="shorts-copy">
          <span className="video-kicker"><i /> {copy.shortsTag}</span>
          <h3>{shortsHeading[0]}{shortsHeading.length > 1 && <><br /><span>{shortsHeading.slice(1).join(' ')}</span></>}</h3>
          <p>{copy.shortsLead}</p>
          <a href={`${channelUrl.replace(/\/$/, '')}/shorts`} target="_blank" rel="noopener noreferrer">{copy.shortsButton} <span aria-hidden="true">&#8599;</span></a>
        </div>
        <div className="shorts-players">
          {shorts.map((short) => (
            <div className="shorts-player" key={short.id}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${short.id}?playsinline=1&rel=0`}
                title={short.title}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
              <a className="shorts-social-link" href={short.socialId === 'youtube' ? `${channelUrl.replace(/\/$/, '')}/shorts` : socialUrls[short.socialId] || '#'} target="_blank" rel="noopener noreferrer" aria-label={`Open ${short.title} on ${short.platform}`}><span>Watch on {short.platform}</span></a>
            </div>
          ))}
          <a className="shorts-player shorts-linkedin-card" href={socialUrls.linkedin || '#'} target="_blank" rel="noopener noreferrer" aria-label="Visit Red Fox on LinkedIn">
            <span className="shorts-linkedin-mark" aria-hidden="true">in</span>
            <span className="shorts-linkedin-copy"><small>Connect with us</small><b>{copy.linkedinTitle}</b><span>{copy.linkedinText}</span></span>
            <span className="shorts-linkedin-action">Visit profile <b aria-hidden="true">&#8599;</b></span>
          </a>
        </div>
      </div>
    </section>
  );
}


