"use client";

import { useState } from "react";

export default function TestAPIPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState({
    x: "127.0276", // 서울시청 경도
    y: "37.5665", // 서울시청 위도
    radius: "5000",
    prodcd: "B027",
    sort: "1",
  });

  const testAPI = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const queryParams = new URLSearchParams({
        x: params.x,
        y: params.y,
        radius: params.radius,
        prodcd: params.prodcd,
        sort: params.sort,
      });

      const response = await fetch(
        `/api/gas-stations?${queryParams.toString()}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 dark:bg-gray-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-gray-100">
          🔧 API 테스트 페이지
        </h1>

        <div className="mb-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
            주유소 검색 API 테스트
          </h2>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                경도 (X)
              </label>
              <input
                type="text"
                value={params.x}
                onChange={(e) => setParams({ ...params, x: e.target.value })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                placeholder="127.0276"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                위도 (Y)
              </label>
              <input
                type="text"
                value={params.y}
                onChange={(e) => setParams({ ...params, y: e.target.value })}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                placeholder="37.5665"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  반경 (m)
                </label>
                <input
                  type="text"
                  value={params.radius}
                  onChange={(e) =>
                    setParams({ ...params, radius: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  연료
                </label>
                <select
                  value={params.prodcd}
                  onChange={(e) =>
                    setParams({ ...params, prodcd: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                >
                  <option value="B027">휘발유</option>
                  <option value="D047">경유</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  정렬
                </label>
                <select
                  value={params.sort}
                  onChange={(e) =>
                    setParams({ ...params, sort: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                >
                  <option value="1">가격순</option>
                  <option value="2">거리순</option>
                </select>
              </div>
            </div>

            <button
              onClick={testAPI}
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              {loading ? "테스트 중..." : "🚀 API 테스트"}
            </button>
          </div>
        </div>

        {/* 에러 표시 */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
            <h3 className="mb-2 font-semibold">❌ 에러</h3>
            <p>{error}</p>
          </div>
        )}

        {/* 결과 표시 */}
        {result && (
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
              ✅ 응답 결과
            </h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                성공: {result.success ? "✅" : "❌"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                주유소 개수: {result.data?.count || 0}
              </p>
            </div>
            <pre className="max-h-96 overflow-auto rounded-lg bg-gray-100 p-4 text-xs dark:bg-gray-900">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}

        {/* API 엔드포인트 정보 */}
        <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h3 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
            📋 API 엔드포인트 정보
          </h3>
          <div className="space-y-2 text-sm">
            <div>
              <strong>GET</strong>{" "}
              <code className="rounded bg-gray-100 px-2 py-1 dark:bg-gray-900">
                /api/gas-stations
              </code>
            </div>
            <div className="ml-4">
              <p className="text-gray-600 dark:text-gray-400">
                <strong>파라미터:</strong>
              </p>
              <ul className="ml-4 list-disc text-gray-600 dark:text-gray-400">
                <li>
                  <code>x</code> (필수): 경도
                </li>
                <li>
                  <code>y</code> (필수): 위도
                </li>
                <li>
                  <code>radius</code> (선택): 반경 (미터, 기본값: 5000)
                </li>
                <li>
                  <code>prodcd</code> (선택): 제품 코드 (B027: 휘발유, D047:
                  경유)
                </li>
                <li>
                  <code>sort</code> (선택): 정렬 (1: 가격순, 2: 거리순)
                </li>
              </ul>
            </div>
            <div className="mt-4">
              <strong>예시:</strong>
              <code className="ml-2 block rounded bg-gray-100 p-2 dark:bg-gray-900">
                /api/gas-stations?x=127.0276&y=37.5665&radius=5000&prodcd=B027&sort=1
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
