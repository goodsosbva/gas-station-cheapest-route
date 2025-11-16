import { NextRequest, NextResponse } from "next/server";
import { createOpinetAPI } from "@/lib/api/opinet";

/**
 * 주유소 상세 정보 조회 API
 * GET /api/gas-stations/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { error: "주유소 ID가 필요합니다." },
        { status: 400 }
      );
    }

    const opinetAPI = createOpinetAPI();
    const station = await opinetAPI.getStationDetail(id);

    if (!station) {
      return NextResponse.json(
        { error: "주유소를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: station,
    });
  } catch (error) {
    console.error("주유소 상세 정보 조회 API 오류:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "알 수 없는 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
