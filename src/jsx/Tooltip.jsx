import React from 'react';
import PropTypes from 'prop-types';

function Tooltip({ data, coords, offset }) {
  return (
    <div
      className="tooltip-globe"
      style={{
        left: coords[0] + 3 - offset.left,
        top: coords[1] + 3 - offset.top + window.scrollY,
      }}
    >
      <span className="title">
        {' '}
        {data.id_display}
      </span>

      <hr />
      <p className="switch">Click to navigate to dashboard</p>
    </div>
  );
}

Tooltip.propTypes = {
  data: PropTypes.shape({ id_display: PropTypes.string.isRequired }).isRequired,
  coords: PropTypes.arrayOf(PropTypes.number).isRequired,
  offset: PropTypes.shape({
    left: PropTypes.number,
    top: PropTypes.number,
  }).isRequired,
};

export default Tooltip;
