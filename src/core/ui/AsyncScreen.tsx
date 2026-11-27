import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { UseQueryResult } from '@tanstack/react-query';
import { describeError } from '../api/client';
import { IconButton } from './Button';
import { PageHeader } from './PageHeader';
import { ErrorState, Skeleton } from './States';

/** A detail page over one query: header + skeleton / error / content, with a back control. */
export function AsyncScreen<T>({
  query,
  title,
  children,
}: {
  query: UseQueryResult<T>;
  title: string;
  children: (data: T, back: ReactNode) => ReactNode;
}): ReactNode {
  const navigate = useNavigate();
  const back = <IconButton icon="chevronLeft" label="Back" onClick={() => navigate(-1)} />;
  if (query.isPending)
    return (
      <>
        <PageHeader title={title} back={back} />
        <Skeleton rows={4} />
      </>
    );
  if (query.isError)
    return (
      <>
        <PageHeader title={title} back={back} />
        <ErrorState message={describeError(query.error)} onRetry={() => void query.refetch()} />
      </>
    );
  return children(query.data, back);
}
