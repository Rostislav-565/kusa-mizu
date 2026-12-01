import type React from 'react';
export function Icon({name,className=''}:{name:string,className?:string}) {
  const paths: Record<string,React.ReactNode> = {
    moon:<path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z"/>,
    cup:<><path d="M4 9h13l-1 10H5L4 9Zm13 1h2a3 3 0 0 1 0 6h-2M8 5V3m5 2V2M3 21h16"/></>,
    leaf:<><path d="M5 20C2 10 8 4 20 3c0 12-5 18-15 17Zm0 0L17 6M9 15l-1-5m5 1 5 1"/></>,
    sun:<><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></>,
    book:<><path d="M4 3h15v18H4V3Zm4 0v18m3-13h5m-5 4h5m-5 4h3"/></>,
    drop:<><path d="M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/></>,
    sprig:<><path d="M12 22V5m0 9C4 15 3 8 3 8s9-1 9 6Zm0-4c8 1 9-6 9-6s-9-1-9 6Zm0 9c6 1 8-4 8-4s-6-1-8 4Z"/></>,
    sound:<><path d="M3 10h4l5-5v14l-5-5H3v-4Zm13-3a8 8 0 0 1 0 10m3-13a12 12 0 0 1 0 16"/></>,
    mute:<><path d="M3 10h4l5-5v14l-5-5H3v-4Zm13 0 5 5m0-5-5 5"/></>,
    reset:<><path d="M4 9a8 8 0 1 1 0 7M4 3v6h6"/></>,
    play:<path d="m8 4 12 8-12 8V4Z"/>,
    pause:<><path d="M8 4v16M16 4v16"/></>,
    check:<path d="m4 12 5 5L20 6"/>,
    save:<><path d="M6 3h12v19l-6-4-6 4V3Z"/></>,
    search:<><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></>,
  };
  return <svg viewBox="0 0 24 24" className={`icon ${className}`} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.leaf}</svg>;
}
