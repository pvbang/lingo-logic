import type { AnatomyChunk, GrammarRole } from '../types/learning';

const ROLE_STYLES: Record<GrammarRole, { label: string; box: string; tag: string }> = {
  subject: {
    label: 'Chủ ngữ / Đầu từ',
    box: 'border-blue-200 bg-blue-50/70',
    tag: 'text-blue-800',
  },
  aux: {
    label: 'Trợ từ / Cầu nối',
    box: 'border-amber-200 bg-amber-50/80',
    tag: 'text-amber-800',
  },
  verb: {
    label: 'Động từ / Lõi',
    box: 'border-rose-200 bg-rose-50/70',
    tag: 'text-rose-800',
  },
  object: {
    label: 'Tân ngữ / Đuôi',
    box: 'border-emerald-200 bg-emerald-50/70',
    tag: 'text-emerald-800',
  },
  modifier: {
    label: 'Ngữ cảnh / Bổ nghĩa',
    box: 'border-slate-200 bg-slate-50',
    tag: 'text-slate-700',
  },
};

interface AnatomyStripProps {
  chunks: AnatomyChunk[];
  heading?: string;
}

export function AnatomyStrip({ chunks, heading = 'Giải phẫu cấu trúc trực quan' }: AnatomyStripProps) {
  return (
    <div>
      <p className="mb-3 text-xs font-medium text-slate-500">{heading}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {chunks.map((chunk, idx) => {
          const style = ROLE_STYLES[chunk.role];
          return (
            <div
              key={`${chunk.text}-${idx}`}
              className={`rounded-lg border p-3.5 ${style.box}`}
            >
              <p className={`text-xs font-semibold ${style.tag}`}>{style.label}</p>
              <p className="mt-1.5 font-mono text-base font-medium text-slate-900">
                {chunk.text}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{chunk.note}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
