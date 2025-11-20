import PropTypes from 'prop-types';
import { useMemo } from 'react';

// project-imports
import { formatCurrency } from 'api/fund';
import ReportCard from 'components/cards/statistics/ReportCard';

// ==============================|| FUND STATISTICS CARD ||============================== //

export default function FundStatisticsCard({ title, amount, color = 'primary', icon: Icon, info }) {
  const formattedAmount = useMemo(() => formatCurrency(amount), [amount]);

  return (
    <ReportCard
      primary={formattedAmount}
      secondary={title}
      iconPrimary={Icon}
      color={color}
    />
  );
}

FundStatisticsCard.propTypes = {
  title: PropTypes.string.isRequired,
  amount: PropTypes.number.isRequired,
  color: PropTypes.string,
  icon: PropTypes.elementType,
  info: PropTypes.string
};
