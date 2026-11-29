import { createAtomState } from '@/ui/utilities/state/jotai/utils/createAtomState';

export const notifiedToolCallKeysState = createAtomState<string[]>({
  key: 'notifications/notifiedToolCallKeysState',
  defaultValue: [],
});
