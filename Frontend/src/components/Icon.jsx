/* Corporate icon set — consistent 24px outline glyphs, 1.6 stroke, round joins.
   Same API as before: <Icon name="..." size stroke />. Legacy names are kept as aliases. */
const P = {
  home: (<><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" /><path d="M10 21v-6h4v6" /></>),
  dashboard: (<><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>),
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>),
  calendar: (<><rect x="3" y="4.5" width="18" height="17" rx="2" /><path d="M16 2.5v4M8 2.5v4M3 10h18" /></>),
  calcheck: (<><rect x="3" y="4.5" width="18" height="17" rx="2" /><path d="M16 2.5v4M8 2.5v4M3 10h18M9.5 16l1.8 1.8 3.4-3.6" /></>),
  leave: (<><rect x="3" y="4.5" width="18" height="17" rx="2" /><path d="M16 2.5v4M8 2.5v4M3 10h18M9.5 16h5" /></>),
  bell: (<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4.5 21v-1a5.5 5.5 0 0 1 5.5-5.5h4a5.5 5.5 0 0 1 5.5 5.5v1" /></>),
  users: (<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20.5v-.5A5.5 5.5 0 0 1 8 14.5h2a5.5 5.5 0 0 1 5.5 5.5v.5" /><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 14.8a5.5 5.5 0 0 1 3 5.2v.5" /></>),
  userplus: (<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20.5v-.5A5.5 5.5 0 0 1 8 14.5h2a5.5 5.5 0 0 1 5.5 5.5v.5M19 8v6M16 11h6" /></>),
  eye: (<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>),
  eyeoff: (<><path d="M10.7 5.1A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.2M6.6 6.6A17.6 17.6 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" /></>),
  lock: (<><rect x="4" y="10.5" width="16" height="10.5" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 15v2" /></>),
  unlock: (<><rect x="4" y="10.5" width="16" height="10.5" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 7.7-1.5M12 15v2" /></>),
  shield: (<><path d="M12 21.5c-4.5-1.7-7.5-4.8-7.5-9.5V5.8a1 1 0 0 1 .8-1L12 2.5l6.7 2.3a1 1 0 0 1 .8 1V12c0 4.7-3 7.8-7.5 9.5z" /><path d="m9 12 2.2 2.2L15.2 10" /></>),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  checkcircle: (<><circle cx="12" cy="12" r="9.5" /><path d="m8 12.2 2.8 2.8L16 9.5" /></>),
  x: <path d="M18 6 6 18M6 6l12 12" />,
  xcircle: (<><circle cx="12" cy="12" r="9.5" /><path d="m15 9-6 6M9 9l6 6" /></>),
  chevR: <path d="m9 18 6-6-6-6" />,
  chevL: <path d="m15 18-6-6 6-6" />,
  chevD: <path d="m6 9 6 6 6-6" />,
  arrowR: <path d="M5 12h14M13 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.6-4.6" /></>),
  filter: <path d="M3 5h18l-7 8.5V20l-4-2v-4.5z" />,
  download: (<><path d="M12 3v12M7 10.5l5 5 5-5" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></>),
  file: (<><path d="M14 2.5H7a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.5z" /><path d="M14 2.5v5h5M9 13h6M9 17h6" /></>),
  settings: (<><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.730l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></>),
  sliders: (<><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></>),
  briefcase: (<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M3 13h18" /></>),
  building: (<><path d="M5 21V4.5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 15 4.5V21" /><path d="M15 9.5h2.5A1.5 1.5 0 0 1 19 11v10M3 21h18M8.5 7h3M8.5 11h3M8.5 15h3" /></>),
  chart: (<><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="m7.5 15 4-4 3 3 5-6" /></>),
  bar: (<><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M8 17v-5M13 17V7M18 17v-8" /></>),
  pin: (<><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></>),
  coffee: (<><path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M7 3v3M11 3v3" /></>),
  camera: (<><path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.2l1.3-2h8l1.3 2h2.2A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" /><circle cx="12" cy="13" r="3.5" /></>),
  face: (<><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" /><path d="M9 10v1M15 10v1M9.5 15c1.5 1.3 3.5 1.3 5 0" /></>),
  login: (<><path d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" /><path d="m10 16.5 4.5-4.5L10 7.5M14.5 12H3.5" /></>),
  logout: (<><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" /><path d="m15.5 16.5 4.5-4.5-4.5-4.5M20 12H9" /></>),
  pause: (<><rect x="6" y="4.5" width="4" height="15" rx="1" /><rect x="14" y="4.5" width="4" height="15" rx="1" /></>),
  play: <path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.8-7.2a.8.8 0 0 0 0-1.4L8.2 4.1A.8.8 0 0 0 7 4.8z" />,
  edit: (<><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z" /><path d="m14.5 7.5 3 3" /></>),
  trash: (<><path d="M4 6.5h16M9.5 6.5V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" /><path d="m6 6.5.8 12.7a2 2 0 0 0 2 1.8h6.4a2 2 0 0 0 2-1.8L18 6.5M10 11v6M14 11v6" /></>),
  megaphone: (<><path d="m3 11 17-6v14L3 13z" /><path d="M7 13.5V17a2 2 0 0 0 4 0v-2.5" /></>),
  grid: (<><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>),
  more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="2.6" />,
  info: (<><circle cx="12" cy="12" r="9.5" /><path d="M12 16.5v-5M12 7.8h.01" /></>),
  alert: (<><path d="M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9.5v4M12 17h.01" /></>),
  key: (<><circle cx="8" cy="15" r="4.5" /><path d="m11.2 11.8 8.8-8.8M16.5 6.5l3 3M14 9l2 2" /></>),
  list: <path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6.5L20.5 7" /></>),
  wifi: <path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01" />,
  layers: <path d="m12 3 9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5" />,
};
P.home2 = P.home;
P.checkin = P.login;
P.checkout = P.logout;

export default function Icon({ name, size = 20, stroke = 1.6, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>
      {P[name]}
    </svg>
  );
}
