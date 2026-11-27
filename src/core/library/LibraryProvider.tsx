import { useMemo, type ReactNode } from 'react';
import { createLibrary, type Library } from './library';
import { LibraryContext } from './libraryContext';

export function LibraryProvider({
  children,
  library,
}: {
  children: ReactNode;
  library?: Library;
}): ReactNode {
  const value = useMemo(() => library ?? createLibrary(), [library]);
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
