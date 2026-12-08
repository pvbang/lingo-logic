import type { AppTab } from '../types/learning';

interface FooterProps {
  onSelectTab: (tab: AppTab) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="font-display text-base font-bold text-slate-900">LingoLogic</p>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Học tiếng Anh theo tư duy hình ảnh, gốc từ và phản xạ bản ngữ — chạy tĩnh 100% trên trình duyệt, lưu tiến độ tự động.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
          <button
            type="button"
            onClick={() => onSelectTab('roadmap')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            Lộ trình 5 cấp độ
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('vocab')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            3.357 Từ &amp; Flashcard
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('grammar')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            Ngữ pháp &amp; 44 IPA
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('phrases')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            300 Câu giao tiếp
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('reflex')}
            className="hover:text-slate-900 whitespace-nowrap"
          >
            Luyện phản xạ
          </button>
        </div>
      </div>
    </footer>
  );
}
