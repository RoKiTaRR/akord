export default function ChordBadge({ chord }: { chord: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200 bg-emerald-50/80 dark:bg-emerald-900/30 rounded-full text-xs font-mono">
      {chord}
    </span>
  );
}
