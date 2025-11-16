import {
  GasStation,
  GasStationResponse,
  GasStationSearchParams,
} from "@/types/gas-station";
import { calculateDistance } from "@/lib/utils/distance";

const OPINET_BASE_URL = "http://www.opinet.co.kr/api";

/**
 * OPINET 주유소 가격 API 클라이언트
 */
export class OpinetAPI {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * WGS84 좌표를 KATEC 좌표로 변환
   * 참고: 문서 예시 (서울시청 근처) x=314681.8, y=544837
   * WGS84 서울시청: 37.5665, 127.0276
   */
  private wgs84ToKATEC(lat: number, lon: number): { x: number; y: number } {
    // KATEC 좌표계 변환 (TM 중부원점)
    // 더 정확한 변환을 위해서는 proj4js 라이브러리 사용 권장
    // 일단 간단한 변환 시도
    const RE = 6378137.0; // 지구 반경 (m)
    const FE = 500000.0; // False Easting
    const FN = 200000.0; // False Northing

    // 중부원점 기준
    const lon0 = (127.0 * Math.PI) / 180;
    const lat1 = (lat * Math.PI) / 180;
    const lon1 = (lon * Math.PI) / 180;

    const e2 = 0.00669438; // 제1이심률

    const sinLat = Math.sin(lat1);
    const cosLat = Math.cos(lat1);
    const tanLat = Math.tan(lat1);

    const v = RE / Math.sqrt(1 - e2 * sinLat * sinLat);
    const rho = (RE * (1 - e2)) / Math.pow(1 - e2 * sinLat * sinLat, 1.5);
    const eta2 = v / rho - 1;

    const deltaLon = lon1 - lon0;
    const deltaLon2 = deltaLon * deltaLon;
    const deltaLon4 = deltaLon2 * deltaLon2;

    const x =
      FE +
      v *
        (deltaLon * cosLat +
          (deltaLon2 *
            deltaLon *
            cosLat *
            cosLat *
            cosLat *
            (1 - tanLat * tanLat + eta2)) /
            6 +
          (deltaLon4 *
            deltaLon *
            cosLat *
            cosLat *
            cosLat *
            cosLat *
            cosLat *
            (5 -
              18 * tanLat * tanLat +
              tanLat * tanLat * tanLat * tanLat +
              72 * eta2 -
              58)) /
            120);

    const m =
      RE *
      ((1 - e2 / 4 - (3 * e2 * e2) / 64 - (5 * e2 * e2 * e2) / 256) * lat1 -
        ((3 * e2) / 8 + (3 * e2 * e2) / 32 + (45 * e2 * e2 * e2) / 1024) *
          Math.sin(2 * lat1) +
        ((15 * e2 * e2) / 256 + (45 * e2 * e2 * e2) / 1024) *
          Math.sin(4 * lat1) -
        ((35 * e2 * e2 * e2) / 3072) * Math.sin(6 * lat1));

    const y =
      FN +
      m +
      v *
        tanLat *
        (deltaLon2 / 2 +
          (deltaLon4 * (5 - tanLat * tanLat + 9 * eta2 + 4 * eta2 * eta2)) /
            24 +
          (deltaLon4 *
            deltaLon2 *
            (61 -
              58 * tanLat * tanLat +
              tanLat * tanLat * tanLat * tanLat +
              600 * eta2 -
              330)) /
            720);

    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  }

  /**
   * 지역별 주유소 가격 조회 (시도별)
   * @param sidoCode 시도 코드 (예: '01' 서울, '02' 경기)
   * @param prodcd 제품 코드 (B027: 휘발유, D047: 경유)
   */
  async getAreaPrice(
    sidoCode: string,
    prodcd: "B027" | "D047" = "B027"
  ): Promise<GasStation[]> {
    try {
      // avgSidoPrice.do 사용 (시도별 평균가격)
      // 주의: 이 API는 평균가격만 반환하므로 개별 주유소 리스트는 반환하지 않습니다
      // 개별 주유소를 얻으려면 lowTop10.do (최저가 주유소)를 사용해야 합니다
      const url = `${OPINET_BASE_URL}/avgSidoPrice.do?out=json&code=${this.apiKey}&sido=${sidoCode}&prodcd=${prodcd}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API 요청 실패: ${response.status}`);
      }

      const data: GasStationResponse = await response.json();

      if (data.RESULT_CODE !== "0000") {
        throw new Error(`API 오류: ${data.RESULT_MSG}`);
      }

      return data.RESULT.OIL || [];
    } catch (error) {
      console.error("OPINET API 오류:", error);
      throw error;
    }
  }

  /**
   * 주변 주유소 검색 (좌표 기반)
   * @param params 검색 파라미터
   */
  async searchNearbyStations(params: GasStationSearchParams): Promise<{
    stations: GasStation[];
    debugInfo?: { url: string; method: string };
  }> {
    try {
      const { x, y, radius = 5000, prodcd = "B027", sort = 1 } = params;

      if (!x || !y) {
        throw new Error("좌표(x, y)가 필요합니다.");
      }

      const userLat = parseFloat(y);
      const userLon = parseFloat(x);

      // 방법 1: aroundAll.do 엔드포인트 시도
      // 주의: OPINET API는 KATEC 좌표계를 사용합니다 (WGS84가 아님)
      // 일반 GPS 좌표(WGS84)를 KATEC 좌표로 변환해야 합니다
      try {
        // WGS84 좌표를 KATEC 좌표로 변환
        const katacCoords = this.wgs84ToKATEC(userLat, userLon);

        // 먼저 KATEC 좌표로 시도
        const url = `${OPINET_BASE_URL}/aroundAll.do?out=json&code=${this.apiKey}&x=${katacCoords.x}&y=${katacCoords.y}&radius=${radius}&prodcd=${prodcd}&sort=${sort}`;

        console.log("=".repeat(80));
        console.log("[OPINET API] ⛽ aroundAll.do 직접 호출");
        console.log("[OPINET API] URL:", url);
        console.log("[OPINET API] 좌표 변환:", {
          wgs84: { lat: userLat, lon: userLon },
          katac: katacCoords,
        });
        console.log("=".repeat(80));

        const response = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        });

        console.log(
          "[OPINET API] 응답 상태:",
          response.status,
          response.statusText
        );

        if (response.ok) {
          const responseText = await response.text();
          console.log(
            "[OPINET API] 응답 본문 (처음 500자):",
            responseText.substring(0, 500)
          );

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let data: any;
          try {
            data = JSON.parse(responseText);
          } catch (parseError) {
            console.error("[OPINET API] JSON 파싱 오류:", parseError);
            throw parseError;
          }

          console.log("[OPINET API] 파싱된 데이터 구조:", Object.keys(data));

          // RESULT_CODE 확인
          if (data.RESULT_CODE && data.RESULT_CODE !== "0000") {
            console.warn(
              "[OPINET API] RESULT_CODE 오류:",
              data.RESULT_CODE,
              data.RESULT_MSG
            );
            // 계속 진행하여 다른 방법 시도
          } else {
            // 응답 구조 처리
            // aroundAll.do 응답 구조 확인 필요
            let stations: GasStation[] = [];
            if (data.RESULT && data.RESULT.OIL) {
              stations = data.RESULT.OIL;
            } else if (data.OIL && Array.isArray(data.OIL)) {
              stations = data.OIL;
            } else if (Array.isArray(data)) {
              stations = data;
            } else if (data.RESULT && Array.isArray(data.RESULT)) {
              stations = data.RESULT;
            }

            if (stations.length > 0) {
              console.log(
                `[OPINET API] aroundAll.do로 ${stations.length}개 주유소 발견`
              );
              return {
                stations,
                debugInfo: {
                  url: url.replace(this.apiKey, "***"),
                  method: "GET",
                },
              };
            } else {
              console.warn(
                "[OPINET API] aroundAll.do 응답에 주유소 데이터가 없습니다:",
                data
              );
            }
          }
        }
      } catch (error) {
        console.warn("[OPINET API] aroundAll.do 실패, 대안 방법 시도:", error);
      }

      // 방법 2: 최저가 주유소 API 사용 (lowTop10.do)
      // 좌표를 기반으로 지역 코드 추정
      let areaCode: string | undefined;

      // 좌표 기반으로 지역 추정
      if (
        userLat >= 37.4 &&
        userLat <= 37.7 &&
        userLon >= 126.7 &&
        userLon <= 127.2
      ) {
        // 서울 지역
        areaCode = "01";
      } else if (
        userLat >= 37.0 &&
        userLat <= 38.0 &&
        userLon >= 126.5 &&
        userLon <= 127.5
      ) {
        // 경기 지역
        areaCode = "02";
      }

      if (areaCode) {
        console.log("[OPINET API] 최저가 주유소 API로 전환, 지역:", areaCode);

        try {
          // lowTop10.do 사용 (최저가 주유소 TOP20)
          const url = `${OPINET_BASE_URL}/lowTop10.do?out=json&code=${this.apiKey}&prodcd=${prodcd}&area=${areaCode}&cnt=20`;

          console.log("[OPINET API] lowTop10.do 호출:", url);

          const response = await fetch(url);

          if (response.ok) {
            const responseText = await response.text();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const data: any = JSON.parse(responseText);

            let stations: GasStation[] = [];
            if (data.RESULT && data.RESULT.OIL) {
              stations = data.RESULT.OIL;
            } else if (data.OIL && Array.isArray(data.OIL)) {
              stations = data.OIL;
            }

            if (stations.length > 0) {
              console.log(
                `[OPINET API] lowTop10.do로 ${stations.length}개 주유소 발견`
              );

              // 거리 기반 필터링
              const filteredStations = stations.filter((station) => {
                const lat = parseFloat(station.gis_y_coor);
                const lon = parseFloat(station.gis_x_coor);

                if (isNaN(lat) || isNaN(lon)) {
                  return false;
                }

                const distance = calculateDistance(userLat, userLon, lat, lon);
                return distance <= radius;
              });

              console.log(
                `[OPINET API] 거리 필터링 후 ${filteredStations.length}개 주유소 남음`
              );

              return {
                stations: filteredStations,
                debugInfo: {
                  url: url.replace(this.apiKey, "***"),
                  method: "GET",
                },
              };
            }
          }
        } catch (error) {
          console.warn("[OPINET API] lowTop10.do 실패:", error);
        }
      }

      // 방법 3: 최후의 수단 - 빈 배열 반환
      console.warn("[OPINET API] 모든 방법 실패, 빈 배열 반환");
      return { stations: [] };
    } catch (error) {
      console.error("[OPINET API] 주변 주유소 검색 오류:", error);
      if (error instanceof Error) {
        console.error("[OPINET API] 에러 메시지:", error.message);
        console.error("[OPINET API] 에러 스택:", error.stack);
      }
      throw error;
    }
  }

  /**
   * 주유소 상세 정보 조회
   * @param id 주유소 ID
   */
  async getStationDetail(id: string): Promise<GasStation | null> {
    try {
      const url = `${OPINET_BASE_URL}/detailById.do?out=json&code=${this.apiKey}&id=${id}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API 요청 실패: ${response.status}`);
      }

      const data: GasStationResponse = await response.json();

      if (data.RESULT_CODE !== "0000") {
        throw new Error(`API 오류: ${data.RESULT_MSG}`);
      }

      return data.RESULT.OIL?.[0] || null;
    } catch (error) {
      console.error("주유소 상세 정보 조회 오류:", error);
      throw error;
    }
  }

  /**
   * 두 좌표 간 거리 계산 (하버사인 공식)
   */
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    return calculateDistance(lat1, lon1, lat2, lon2);
  }

  /**
   * 주유소 리스트를 가격순으로 정렬
   */
  sortByPrice(stations: GasStation[]): GasStation[] {
    return [...stations].sort((a, b) => {
      const priceA = parseFloat(a.price) || 0;
      const priceB = parseFloat(b.price) || 0;
      return priceA - priceB;
    });
  }

  /**
   * 주유소 리스트를 거리순으로 정렬
   */
  sortByDistance(
    stations: GasStation[],
    userLat: number,
    userLon: number
  ): GasStation[] {
    return [...stations].sort((a, b) => {
      const latA = parseFloat(a.gis_y_coor);
      const lonA = parseFloat(a.gis_x_coor);
      const latB = parseFloat(b.gis_y_coor);
      const lonB = parseFloat(b.gis_x_coor);

      const distA = this.calculateDistance(userLat, userLon, latA, lonA);
      const distB = this.calculateDistance(userLat, userLon, latB, lonB);

      return distA - distB;
    });
  }
}

/**
 * OPINET API 인스턴스 생성
 */
export function createOpinetAPI(): OpinetAPI {
  const apiKey = process.env.OPINET_API_KEY;

  if (!apiKey) {
    throw new Error("OPINET_API_KEY 환경 변수가 설정되지 않았습니다.");
  }

  return new OpinetAPI(apiKey);
}
