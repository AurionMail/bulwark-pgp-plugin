import host from '@plugin-host';
import React, { useState, useCallback } from 'react';
import { config, settings } from '../../shared.ts';
import { openCryptpad } from './utils.ts';

const h = React.createElement;

const BUTTON_STYLES_CSS = `
  .cryptpad-btn {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    border-radius: 6px;
    justify-content: center;
    width: 100%;
    height: 40px;
    border: none;
    background-color: transparent;
    color: var(--color-muted-foreground);
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease;
  }
  .cryptpad-btn:hover:not(:disabled) { color: var(--color-foreground); }
  .cryptpad-btn:disabled { cursor: not-allowed; }
  @keyframes pulse-icon {
    0%, 100% { opacity: 1; }
    50% { opacity: .4; }
  }
  .cryptpad-btn-pulse { animation: pulse-icon 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
`;

export function Navbar() {
  const [isProcessing, setIsProcessing] = useState(false);

  const openCryptPad = useCallback(async (logOutAll = false) => {
    setIsProcessing(true);

    try {
      await openCryptpad(logOutAll)
    } catch (error) {
      host.toast.error(`An error occurred while fetching the CryptDrive secret: ${error}`);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  if (!shouldShowCryptpad({})) return null;

  return h(
    React.Fragment,
    null,
    h('style', null, BUTTON_STYLES_CSS),
    
    h('button', {
      onClick: () => openCryptPad(true),
      disabled: isProcessing,
      title: 'LogOutAll',
      className: 'cryptpad-btn',
      'aria-hidden': isProcessing ? 'true' : undefined
    }, 
      h('svg', {
        xmlns: 'http://www.w3.org/2000/svg', width: '20', height: '20', viewBox: '0 0 24 24',
        fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round',
        className: 'nav-icon'
      },
        h('path', { d: 'm19 5 3-3' }),
        h('path', { d: 'm2 22 3-3' }),
        h('path', { d: 'M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z' }),
        h('path', { d: 'M7.5 13.5 10 11' }),
        h('path', { d: 'M10.5 16.5 13 14' }),
        h('path', { d: 'm12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z' })
      )
    )
  );
}

export async function shouldShowCryptpad(extraProps: any) {
  return (await config('CryptpadURL')) !== '';
}