// Số 404 với số 0 là chiếc kính lúp đang tìm trang. Màu lấy theo theme nên tự đổi ở dark mode
const NotFoundArt = ({ className }) => (
  <svg viewBox="0 0 480 260" fill="none" aria-hidden="true" className={className}>
    {/* Nền */}
    <path
      className="fill-tint-blue"
      d="M62 148C40 84 98 34 172 40c48 4 70-22 126-18 82 6 142 58 128 128-12 62-74 84-146 78-46-4-72 14-122 8-52-6-82-42-96-88Z"
    />

    {/* Hai số 4 */}
    <g className="stroke-primary" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round">
      <path d="M128 72 84 150h72M134 118v72" />
      <path d="M372 72l-44 78h72M378 118v72" />
    </g>

    {/* Số 0: kính lúp */}
    <g transform="rotate(-8 240 128)">
      <path className="stroke-ink-coral" strokeWidth="20" strokeLinecap="round" d="m272 172 26 38" />
      <circle className="fill-white stroke-accent" strokeWidth="18" cx="240" cy="124" r="52" />

      {/* Mắt nhìn sang phải, chớp nhẹ */}
      <g className="fill-black motion-safe:animate-[blink_4s_infinite] [transform-box:fill-box] [transform-origin:center]">
        <ellipse cx="230" cy="118" rx="6" ry="8" />
        <ellipse cx="258" cy="118" rx="6" ry="8" />
      </g>
      <path className="stroke-black" strokeWidth="5" strokeLinecap="round" d="M236 142c5-5 13-5 18 0" />
    </g>

    {/* Vài nét trang trí */}
    <g strokeWidth="7" strokeLinecap="round">
      <path className="stroke-accent" d="M58 62l12 12M50 90h14" />
      <path className="stroke-primary" d="M424 206l-12-10M432 180h-14" />
    </g>
    <circle className="fill-ink-amber" cx="196" cy="34" r="6" />
    <circle className="fill-ink-teal" cx="176" cy="222" r="6" />
  </svg>
);

export default NotFoundArt;
