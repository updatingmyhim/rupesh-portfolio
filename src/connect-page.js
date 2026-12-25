import './style.css';
import './sections.css';
import { createIcons, Copy, Download, Linkedin, QrCode } from 'lucide';
import { mountCards } from './card.js';

createIcons({ icons: { Copy, Download, Linkedin, QrCode }, attrs: { 'aria-hidden': 'true' } });
mountCards({ showCode: true });
