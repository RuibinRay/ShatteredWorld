// reload the farm's pages, so that they run the current code and tables
import { reload } from './client.mjs'; await reload(); await new Promise(r => setTimeout(r, 3500));
