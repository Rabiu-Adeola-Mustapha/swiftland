import PropTypes from 'prop-types';

function Face({ empty = false }) {
  return <svg viewBox="0 0 100 100" role="img" aria-label={empty ? 'No photograph' : 'Placeholder photograph'}><rect width="100" height="100" fill="var(--fill)" />{empty ? <path d="M0 0L100 100M100 0L0 100" stroke="var(--line)" /> : <><circle cx="50" cy="40" r="18" fill="var(--mute)" /><path d="M16 100c2-24 16-36 34-36s32 12 34 36z" fill="var(--mute)" /></>}</svg>;
}
Face.propTypes = { empty: PropTypes.bool };

export default function Photo({ source, empty = false }) {
  return source && source !== 'sample' ? <img src={source} alt="Your profile photograph" /> : <Face empty={empty} />;
}
Photo.propTypes = { source: PropTypes.string, empty: PropTypes.bool };
