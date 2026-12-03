import { MAIN_CONTENT_ID } from '@/lib/mainContent';

export const SkipToContent = () => (
  <a
    href={`#${MAIN_CONTENT_ID}`}
    tabIndex={0}
    className="surface sr-only z-50 rounded-md px-4 py-2 text-sm font-medium shadow-raised focus-visible:not-sr-only focus-visible:absolute focus-visible:left-4 focus-visible:top-4"
  >
    Skip to dashboard
  </a>
);
