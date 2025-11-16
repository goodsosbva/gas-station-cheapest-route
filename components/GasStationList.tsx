"use client";

import { GasStation } from "@/types/gas-station";
import GasStationCard from "./GasStationCard";
import { calculateDistance } from "@/lib/utils/distance";

interface GasStationListProps {
  stations: GasStation[];
  cheapestStation: GasStation | null;
  userLocation: { latitude: number; longitude: number };
  sortBy: "price" | "distance";
}

export default function GasStationList({
  stations,
  cheapestStation,
  userLocation,
  sortBy,
}: GasStationListProps) {
  const getDistance = (station: GasStation) => {
    const lat = parseFloat(station.gis_y_coor);
    const lon = parseFloat(station.gis_x_coor);
    return calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      lat,
      lon
    );
  };

  if (stations.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800">
        <p className="text-gray-500 dark:text-gray-400">
          주변에 주유소를 찾을 수 없습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {stations.map((station) => {
        const isCheapest = cheapestStation?.uni_id === station.uni_id;
        const distance = getDistance(station);

        return (
          <GasStationCard
            key={station.uni_id}
            station={station}
            isCheapest={isCheapest}
            userLocation={userLocation}
            distance={distance}
          />
        );
      })}
    </div>
  );
}
