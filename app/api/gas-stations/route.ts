import { NextRequest, NextResponse } from "next/server";
import { createOpinetAPI } from "@/lib/api/opinet";
import { GasStationSearchParams } from "@/types/gas-station";

/**
 * 주변 주유소 검색 API
 * GET /api/gas-stations?x=경도&y=위도&radius=반경&prodcd=제품코드&sort=정렬
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const x = searchParams.get("x");
    const y = searchParams.get("y");
    const radius = searchParams.get("radius");
    const prodcd = searchParams.get("prodcd") as "B027" | "D047" | null;
    const sort = searchParams.get("sort");

    // 필수 파라미터 검증
    if (!x || !y) {
      return NextResponse.json(
        { error: "좌표(x, y)가 필요합니다." },
        { status: 400 }
      );
    }

    console.log("=".repeat(80));
    console.log("[API] /api/gas-stations 요청 받음");
    console.log("[API] 파라미터:", { x, y, radius, prodcd, sort });
    console.log("=".repeat(80));

    const opinetAPI = createOpinetAPI();

    const params: GasStationSearchParams = {
      x,
      y,
      radius: radius ? parseInt(radius, 10) : 5000,
      prodcd: prodcd || "B027",
      sort: sort === "2" ? 2 : 1,
    };

    console.log("[API] OPINET API 호출 시작...");
    const result = await opinetAPI.searchNearbyStations(params);
    let stations = result.stations;
    console.log(`[API] OPINET API 응답: ${stations.length}개 주유소 발견`);
    if (result.debugInfo) {
      console.log("[API] 실제 호출된 OPINET API URL:", result.debugInfo.url);
    }

    // 정렬 처리
    const userLat = parseFloat(y);
    const userLon = parseFloat(x);

    if (params.sort === 2) {
      // 거리순 정렬
      stations = opinetAPI.sortByDistance(stations, userLat, userLon);
    } else {
      // 가격순 정렬
      stations = opinetAPI.sortByPrice(stations);
    }

    // 최저가 주유소 찾기
    const cheapestStation = stations.length > 0 ? stations[0] : null;

    return NextResponse.json({
      success: true,
      data: {
        stations,
        cheapest: cheapestStation,
        count: stations.length,
      },
      debug:
        process.env.NODE_ENV === "development"
          ? {
              opinetApiUrl: result.debugInfo?.url,
              method: result.debugInfo?.method,
            }
          : undefined,
    });
  } catch (error) {
    console.error("[API] 주유소 검색 오류:", error);
    if (error instanceof Error) {
      console.error("[API] 에러 메시지:", error.message);
      console.error("[API] 에러 스택:", error.stack);
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "알 수 없는 오류가 발생했습니다.",
        details:
          process.env.NODE_ENV === "development" && error instanceof Error
            ? error.stack
            : undefined,
      },
      { status: 500 }
    );
  }
}
