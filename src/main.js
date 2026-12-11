import './legacy/app.js';
import './mobile/app-shell.css';
import { initPullToRefresh } from './mobile/pullToRefresh.js';
import { initInstall } from './mobile/installPrompt.js';

initPullToRefresh();
initInstall();
