import type { TimelineShape } from '../types/learning';

interface TenseTimelineSvgProps {
  shape: TimelineShape;
  title: string;
  caption: string;
}

export function TenseTimelineSvg({ shape, title, caption }: TenseTimelineSvgProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-700">Sơ đồ trục thời gian · {title}</p>
        <p className="font-mono text-xs text-slate-500">QUÁ KHỨ → HIỆN TẠI → TƯƠNG LAI</p>
      </div>

      <svg
        viewBox="0 0 640 160"
        role="img"
        aria-label={`Trục thời gian minh họa thì ${title}: ${caption}`}
        className="h-auto w-full"
      >
        {/* Main horizontal timeline axis */}
        <line x1="36" y1="96" x2="604" y2="96" stroke="#94A3B8" strokeWidth="2.5" />
        <polygon points="604,90 618,96 604,102" fill="#94A3B8" />

        {/* Vertical NOW marker (starts below top caption band to prevent any text overlap) */}
        <line
          x1="320"
          y1="56"
          x2="320"
          y2="132"
          stroke="#1D4ED8"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        <rect x="280" y="134" width="80" height="22" rx="6" fill="#EFF6FF" stroke="#BFDBFE" />
        <text
          x="320"
          y="149"
          textAnchor="middle"
          fill="#1D4ED8"
          fontSize="11"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          NOW
        </text>

        {/* Left & Right Axis Labels */}
        <text x="40" y="122" fill="#64748B" fontSize="11" fontWeight="600">
          Quá khứ
        </text>
        <text x="600" y="122" textAnchor="end" fill="#64748B" fontSize="11" fontWeight="600">
          Tương lai
        </text>

        {/* Dynamic Shape Rendering */}
        {shape === 'habit-dots' && (
          <g>
            {[120, 190, 260, 320, 380, 450, 520].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="96" r="8" fill="#1D4ED8" />
                <circle cx={cx} cy="96" r="3" fill="#FFFFFF" />
              </g>
            ))}
            <text x="320" y="30" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="600">
              Lặp lại đều đặn như thói quen / sự thật
            </text>
          </g>
        )}

        {shape === 'now-wave' && (
          <g>
            <path
              d="M 248 96 Q 266 64 284 96 T 320 96 T 356 96 T 392 96"
              fill="none"
              stroke="#059669"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="320" cy="96" r="9" fill="#059669" />
            <text x="320" y="30" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="600">
              Đang diễn ra ngay khoảnh khắc NOW
            </text>
          </g>
        )}

        {shape === 'past-point' && (
          <g>
            <circle cx="176" cy="96" r="11" fill="#BE123C" />
            <line x1="176" y1="54" x2="176" y2="82" stroke="#BE123C" strokeWidth="2" />
            <text x="176" y="32" textAnchor="middle" fill="#BE123C" fontSize="12" fontWeight="600">
              Đã xong &amp; đóng khung (Yesterday)
            </text>
          </g>
        )}

        {shape === 'future-arrow' && (
          <g>
            <path
              d="M 320 96 Q 405 56 492 84"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <polygon points="488,76 502,88 484,91" fill="#1D4ED8" />
            <circle cx="508" cy="96" r="9" fill="#1D4ED8" />
            <text x="455" y="30" textAnchor="middle" fill="#1D4ED8" fontSize="12" fontWeight="600">
              Quyết định / Kế hoạch hướng tới tương lai
            </text>
          </g>
        )}

        {shape === 'perfect-bridge' && (
          <g>
            <circle cx="150" cy="96" r="8" fill="#1D4ED8" />
            <path
              d="M 150 92 Q 235 46 316 88"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="320" cy="96" r="10" fill="#059669" />
            <text x="235" y="30" textAnchor="middle" fill="#1D4ED8" fontSize="12" fontWeight="600">
              Cây cầu kết nối kết quả tới NOW
            </text>
          </g>
        )}

        {shape === 'past-interrupted' && (
          <g>
            <path
              d="M 105 96 Q 125 68 145 96 T 185 96 T 225 96 T 265 96"
              fill="none"
              stroke="#059669"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line x1="205" y1="52" x2="205" y2="114" stroke="#BE123C" strokeWidth="3" />
            <circle cx="205" cy="96" r="8" fill="#BE123C" />
            <text x="205" y="30" textAnchor="middle" fill="#BE123C" fontSize="12" fontWeight="600">
              Đang diễn ra (was V-ing) thì bị cắt ngang (V2)
            </text>
          </g>
        )}

        {shape === 'past-before-past' && (
          <g>
            <circle cx="118" cy="96" r="10" fill="#BE123C" />
            <text x="118" y="68" textAnchor="middle" fill="#BE123C" fontSize="11" fontWeight="700">
              1. Had + V3
            </text>
            <path
              d="M 134 96 L 214 96"
              stroke="#475569"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
            <circle cx="230" cy="96" r="10" fill="#D97706" />
            <text x="230" y="68" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="700">
              2. V2 (Past Simple)
            </text>
            <text x="174" y="30" textAnchor="middle" fill="#0F172A" fontSize="12" fontWeight="600">
              Sự kiện 1 hoàn tất TRƯỚC sự kiện 2
            </text>
          </g>
        )}

        {shape === 'perfect-continuous-flow' && (
          <g>
            <path
              d="M 124 96 Q 144 68 164 96 T 204 96 T 244 96 T 284 96 T 324 96 T 364 96"
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="124" cy="96" r="7" fill="#1D4ED8" />
            <circle cx="320" cy="96" r="9" fill="#059669" />
            <text x="240" y="30" textAnchor="middle" fill="#1D4ED8" fontSize="12" fontWeight="600">
              Quá trình chảy liên tục xuyên qua NOW
            </text>
          </g>
        )}
      </svg>

      <p className="mt-2 text-xs text-slate-600">{caption}</p>
    </div>
  );
}
