export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
}

export function Skeleton({ width = '100%', height = '1rem' }: SkeletonProps) {
  return <div className="skeleton" data-testid="skeleton" aria-hidden="true" style={{ width, height }} />;
}
