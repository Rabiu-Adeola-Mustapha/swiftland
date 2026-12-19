import PropTypes from 'prop-types';

export default function DeviceFrame({ children, className = '' }) {
  return <div className={`device ${className}`}><div className="chrome" aria-hidden="true"><i /><i /><i /><span>biodata.example</span></div><div className="view">{children}</div></div>;
}

DeviceFrame.propTypes = { children: PropTypes.node, className: PropTypes.string };
