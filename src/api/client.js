import { createClient } from '@base44/sdk';

export const base44 = createClient({
  appId: import.meta.env.VITE_APP_ID || '6a2002063068779d73f22370',
});

export const { entities, auth, functions } = base44;
