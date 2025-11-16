// OPINET API 응답 타입 정의

export interface GasStation {
  uni_id: string; // 주유소 ID
  poll_div_cd: string; // 상표 구분 코드
  os_nm: string; // 상표명
  van_adr: string; // 지번 주소
  new_adr: string; // 도로명 주소
  tel: string; // 전화번호
  gis_x_coor: string; // X 좌표 (경도)
  gis_y_coor: string; // Y 좌표 (위도)
  price: string; // 가격
  trade_dt: string; // 거래일자
  trade_tm: string; // 거래시간
  prodcd: string; // 제품 코드 (B027: 휘발유, D047: 경유)
}

export interface GasStationResponse {
  RESULT: {
    OIL: GasStation[];
  };
  RESULT_MSG: string;
  RESULT_CODE: string;
}

export interface GasStationSearchParams {
  code?: string; // 지역 코드 (시도 코드)
  x?: string; // 경도
  y?: string; // 위도
  radius?: number; // 반경 (미터)
  prodcd?: "B027" | "D047"; // 제품 코드 (B027: 휘발유, D047: 경유)
  sort?: 1 | 2; // 정렬 (1: 가격순, 2: 거리순)
}

export interface Location {
  latitude: number;
  longitude: number;
}
