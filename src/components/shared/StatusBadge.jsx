import React from 'react';
import { CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import { TRANSACTION_STATUS } from '../../utils/constants';

const StatusBadge = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case TRANSACTION_STATUS.PENDING:
        return {
          className: 'bg-yellow-50 text-yellow-700 ring-1 ring-inset ring-yellow-600/20',
          icon: Clock
        };
      case TRANSACTION_STATUS.APPROVED:
      case TRANSACTION_STATUS.COMPLETED:
        return {
          className: 'bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20',
          icon: CheckCircle
        };
      case TRANSACTION_STATUS.REJECTED:
        return {
          className: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20',
          icon: XCircle
        };
      default:
        return {
          className: 'bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-500/10',
          icon: AlertCircle
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-x-1.5 rounded-md px-2 py-1 text-xs font-medium ${config.className}`}>
      <Icon className="h-3 w-3" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default StatusBadge;