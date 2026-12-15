import type { CitationReceipt, CitationSourceType } from "@/types/forecast";

import { SOURCE_PLAIN } from "@/lib/plain";

export function stampText(r: CitationReceipt): string {
  return SOURCE_PLAIN[r.type as CitationSourceType];
}

export function shortSource(name: string): string {
  return name.split(/ — | · /)[0];
}

interface Props {
  receipt: CitationReceipt;
  onClick?: () => void;
}

/** Compact, square-cornered receipt stamp. Opens the full citation when clickable. */
export default function CitationStamp({ receipt, onClick }: Props) {
  const body = (
    <>
      <span>{stampText(receipt)}</span>
      <span className="text-ink-soft"> · {shortSource(receipt.sourceName)}</span>
    </>
  );
  const cls = "inline-block border border-vermilion px-2 py-1 text-[13px] font-medium text-vermilion";
  return onClick ? (
    <button type="button" className={`${cls} hover:bg-vermilion hover:text-paper [&>span:last-child]:hover:text-paper`} onClick={onClick} aria-label={`Open receipt: ${receipt.sourceName}`}>
      {body}
    </button>
  ) : (
    <span className={cls}>{body}</span>
  );
}
