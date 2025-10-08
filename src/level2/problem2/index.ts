export type DowntimeLogs = [Date, Date][];

export function merge(...args: DowntimeLogs[]): DowntimeLogs {
  const all: [Date, Date][] = args.flat();

  all.sort((a, b) => a[0].getTime() - b[0].getTime());

  const result: DowntimeLogs = [];
  for (const [start, end] of all) {
    if (
      result.length === 0 ||
      result[result.length - 1][1].getTime() < start.getTime()
    ) {
      result.push([start, end]);
    } else {
      result[result.length - 1][1] = new Date(
        Math.max(result[result.length - 1][1].getTime(), end.getTime())
      );
    }
  }
  return result;
}