"use client";

import { useState, useEffect } from "react";
import { useGeolocation } from "@/hooks/useGeolocation";
import { GasStation } from "@/types/gas-station";
import LocationButton from "@/components/LocationButton";
import GasStationList from "@/components/GasStationList";
import GasStationCard from "@/components/GasStationCard";
import proj4 from "proj4";

export default function Home() {
  const {
    location,
    loading: locationLoading,
    error: locationError,
    getCurrentLocation,
  } = useGeolocation();
  const [stations, setStations] = useState<GasStation[]>([]);
  const [cheapestStation, setCheapestStation] = useState<GasStation | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [radius, setRadius] = useState(5000);
  const [prodcd, setProdcd] = useState<"B027" | "D047">("B027");
  const [sortBy, setSortBy] = useState<"price" | "distance">("price");

  // WGS84 → KATEC 좌표 변환
  const wgs84ToKATEC = (lat: number, lon: number): { x: number; y: number } => {
    const wgs84 = "+proj=longlat +datum=WGS84 +ellps=WGS84 +no_defs";

    // 오피넷 API용 KATEC 좌표계
    // Bessel 타원체, 중앙자오선 128°E, 원점위도 38°N
    const katec =
      "+proj=tmerc +lat_0=38 +lon_0=128 +ellps=bessel " +
      "+x_0=400000 +y_0=600000 +k=0.9999 +units=m " +
      "+towgs84=-115.80,474.99,674.11,1.16,-2.31,-1.63,6.43";

    // 좌표 변환: [경도, 위도] 순서
    const [x, y] = proj4(wgs84, katec, [lon, lat]);

    return {
      x: Math.round(x), // 미터 단위이므로 정수로
      y: Math.round(y),
    };
  };

  const searchGasStations = async () => {
    if (!location) {
      setError("위치 정보가 필요합니다.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 실제 사용자 위치를 KATEC로 변환
      const katacCoords = wgs84ToKATEC(location.latitude, location.longitude);

      console.log("📍 원본 WGS84 좌표:", {
        lat: location.latitude,
        lon: location.longitude,
      });
      console.log("📍 변환된 KATEC 좌표:", katacCoords);

      // OPINET API 호출 (Next.js rewrites를 통한 프록시)
      const apiKey = "F251116135";
      const url = `/api/opinet/aroundAll.do?out=json&code=${apiKey}&x=${
        katacCoords.x
      }&y=${katacCoords.y}&radius=${radius}&prodcd=${prodcd}&sort=${
        sortBy === "price" ? "1" : "2"
      }`;

      console.log("🔥 OPINET API 호출 (프록시):", url);
      console.log(
        "🔥 실제 호출될 URL:",
        `https://www.opinet.co.kr/api/aroundAll.do?out=json&code=${apiKey}&x=${
          katacCoords.x
        }&y=${katacCoords.y}&radius=${radius}&prodcd=${prodcd}&sort=${
          sortBy === "price" ? "1" : "2"
        }`
      );

      const response = await fetch(url);
      const data = await response.json();

      console.log("📦 API 전체 응답:", JSON.stringify(data, null, 2));

      // OPINET API 응답 구조 처리
      let stations = [];

      if (data.RESULT && data.RESULT.OIL) {
        stations = data.RESULT.OIL;
      } else if (data.OIL) {
        stations = data.OIL;
      }

      console.log("🏪 찾은 주유소 수:", stations.length);

      if (stations.length === 0) {
        throw new Error("근처에 주유소가 없습니다. 검색 반경을 늘려보세요.");
      }

      // 정렬
      if (sortBy === "price") {
        stations = stations.sort(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (a: any, b: any) => parseFloat(a.price) - parseFloat(b.price)
        );
      }

      setStations(stations);
      setCheapestStation(stations.length > 0 ? stations[0] : null);
    } catch (err) {
      console.error("검색 오류:", err);
      setError(
        err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLocationClick = () => {
    getCurrentLocation();
  };

  // 위치가 변경되면 자동으로 검색
  useEffect(() => {
    if (location && !loading) {
      searchGasStations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8 text-center">
          <h1 className="mb-2 text-4xl font-bold text-gray-900 dark:text-gray-100">
            ⛽ 주유소 최저가 찾기
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            현재 위치에서 가장 저렴한 주유소를 찾아드립니다
          </p>
        </header>

        <div className="mx-auto max-w-4xl">
          {/* 위치 및 검색 설정 */}
          <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-4">
              <LocationButton
                onClick={handleLocationClick}
                loading={locationLoading}
                disabled={!!location}
              />
              {location && (
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  📍 위치: {location.latitude.toFixed(6)},{" "}
                  {location.longitude.toFixed(6)}
                </p>
              )}
              {locationError && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                  {locationError}
                </p>
              )}
            </div>

            {location && (
              <div className="space-y-4 border-t border-gray-200 pt-4 dark:border-gray-700">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      검색 반경
                    </label>
                    <select
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    >
                      <option value={3000}>3km</option>
                      <option value={5000}>5km</option>
                      <option value={10000}>10km</option>
                      <option value={20000}>20km</option>
                      <option value={50000}>50km</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      연료 종류
                    </label>
                    <select
                      value={prodcd}
                      onChange={(e) =>
                        setProdcd(e.target.value as "B027" | "D047")
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    >
                      <option value="B027">휘발유</option>
                      <option value="D047">경유</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      정렬 기준
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as "price" | "distance")
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    >
                      <option value="price">가격순</option>
                      <option value="distance">거리순</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={searchGasStations}
                  disabled={loading}
                  className="w-full rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-green-500 dark:hover:bg-green-600"
                >
                  {loading ? "검색 중..." : "🔍 주유소 검색"}
                </button>
              </div>
            )}
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          {/* 최저가 주유소 하이라이트 */}
          {cheapestStation && (
            <div className="mb-6">
              <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-gray-100">
                🏆 최저가 주유소
              </h2>
              <GasStationCard
                station={cheapestStation}
                isCheapest={true}
                userLocation={location || undefined}
              />
            </div>
          )}

          {/* 주유소 리스트 */}
          {stations.length > 0 && (
            <div>
              <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-gray-100">
                주변 주유소 ({stations.length}개)
              </h2>
              {location && (
                <GasStationList
                  stations={stations}
                  cheapestStation={cheapestStation}
                  userLocation={location}
                  sortBy={sortBy}
                />
              )}
            </div>
          )}

          {/* 로딩 상태 */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
              <span className="ml-3 text-gray-600 dark:text-gray-400">
                주유소를 검색하고 있습니다...
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
