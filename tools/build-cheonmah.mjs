// Publish chapter 1 as data for the reader and the Android bundle.
import fs from 'node:fs/promises';
import {createPilot} from '../cheonmah-pilot.js';
await fs.writeFile(new URL('../cheonmah.json',import.meta.url),JSON.stringify(createPilot(),null,1)+'\n');
