'use client';

import { GasStation } from '@/types/gas-station';

interface GasStationCardProps {
  station: GasStation;
  isCheapest?: boolean;
  userLocation?: { latitude: number; longitude: number };
  distance?: number;
}

export default function GasStationCard({
  station,
  isCheapest = false,
  distance,
}: GasStationCardProps) {
  const formatPrice = (price: string) => {
    const numPrice = parseFloat(price);
    return numPrice ? numPrice.toLocaleString('ko-KR') : '정보 없음';
  };

  const formatDistance = (dist?: number) => {
    if (!dist) return '';
    if (dist < 1000) {
      return `${Math.round(dist)}m`;
    }
    return `${(dist / 1000).toFixed(1)}km`;
  };

  const getProductName = (prodcd: string) => {
    switch (prodcd) {
      case 'B027':
        return '휘발유';
      case 'D047':
        return '경유';
      default:
        return '기타';
    }
  };

  return (
    <div
      className={`rounded-lg border p-4 transition-shadow hover:shadow-md ${
        isCheapest
          ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20'
          : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
      }`}
    >
      {isCheapest && (
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-full bg-yellow-400 px-2 py-1 text-xs font-bold text-yellow-900">
            최저가
          </span>
        </div>
      )}

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {station.os_nm}
          </h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {station.new_adr || station.van_adr}
          </p>
          {station.tel && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">
              📞 {station.tel}
            </p>
          )}
        </div>

        <div className="ml-4 text-right">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {formatPrice(station.price)}원
          </div>
          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {getProductName(station.prodcd)}
          </div>
          {distance && (
            <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              📍 {formatDistance(distance)}
            </div>
          )}
        </div>
      </div>

      {station.trade_dt && (
        <div className="mt-2 text-xs text-gray-400 dark:text-gray-500">
          업데이트: {station.trade_dt} {station.trade_tm}
        </div>
      )}
    </div>
  );
}

