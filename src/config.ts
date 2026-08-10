/**
 * config.ts
 * ---------
 * Central place for all runtime configuration.
 *
 * TODO (contributors):
 *  - Add new anchors to the ANCHORS array below.
 *  - For a Drips Wave task: build a dynamic anchor discovery mechanism
 *    that reads from stellar.org/anchors.json instead of this hardcoded list.
 */

import dotenv from 'dotenv';
import { AnchorConfig } from './types';

dotenv.config();

// ---------------------------------------------------------------------------
// Add anchors here. Each entry needs a domain and a display name.
// ---------------------------------------------------------------------------
export const ANCHORS: AnchorConfig[] = [
  {
    domain: 'testanchor.stellar.org',
    name: 'SDF Test Anchor',
  },

  // TODO: Add more anchors here.
  // Example:
  // { domain: 'anchor.example.com', name: 'Example Anchor' },
];

// ---------------------------------------------------------------------------
// Server config — override via .env
// ---------------------------------------------------------------------------
export const PORT = parseInt(process.env['PORT'] ?? '3000', 10);

// Timeout in ms for outbound anchor HTTP requests
export const ANCHOR_TIMEOUT_MS = parseInt(
  process.env['ANCHOR_TIMEOUT_MS'] ?? '8000',
  10,
);
