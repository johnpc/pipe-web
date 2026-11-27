// @stateMachine('Player sheet')
// Whether the full player sheet is open (phones/tablets). Desktop has no sheet:
// the Now Playing column is always there.
import { memoryStore } from '../../core/store/store';

export type PlayerSheet = 'collapsed' | 'expanded';
export const playerSheet = memoryStore<PlayerSheet>('collapsed');

export function toggleSheet(s: PlayerSheet): PlayerSheet {
  return s === 'expanded' ? 'collapsed' : 'expanded';
}
