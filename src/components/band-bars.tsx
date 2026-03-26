type BandBarsProps = {
  items: {
    label: string;
    count: number;
    color: string;
  }[];
};

export function BandBars({ items }: BandBarsProps) {
  const total = items.reduce((sum, item) => sum + item.count, 0) || 1;

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-2 flex items-center justify-between text-sm text-[var(--muted)]">
            <span>{item.label}</span>
            <span>{item.count}</span>
          </div>
          <div className="h-3 rounded-full bg-[rgba(31,31,29,0.08)]">
            <div
              className="h-3 rounded-full"
              style={{
                width: `${(item.count / total) * 100}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
