import { createContext, useContext } from 'react';
import type { Library } from './library';

export const LibraryContext = createContext<Library | null>(null);

export function useLibrary(): Library {
  const lib = useContext(LibraryContext);
  if (!lib) throw new Error('useLibrary must be used inside LibraryProvider');
  return lib;
}
