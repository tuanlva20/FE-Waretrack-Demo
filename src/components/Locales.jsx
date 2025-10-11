import PropTypes from 'prop-types';

// ==============================|| LOCALIZATION - VIETNAMESE ONLY ||============================== //

export default function Locales({ children }) {
  // Chỉ trả về children trực tiếp vì chúng ta chỉ sử dụng tiếng Việt
  return <>{children}</>;
}

Locales.propTypes = { children: PropTypes.node };
