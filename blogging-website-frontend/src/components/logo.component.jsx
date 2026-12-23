import clsx from "clsx";

// Đổi tên blog: sửa ở đây và ở thẻ <title> trong index.html
export const SITE_NAME = "Nét";

// Chữ N vẽ bằng một nét bút liền, kết thúc bằng dấu chấm. Hình giống public/favicon.svg
export const LogoMark = ({ className = "w-9 h-9" }) => (
  <svg viewBox="0 0 64 64" aria-hidden="true" className={clsx("shrink-0", className)}>
    <rect width="64" height="64" rx="18" fill="#3F5EE0" />
    <path
      d="M20 46V21L44 43V32"
      fill="none"
      stroke="#fff"
      strokeWidth="7.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="44" cy="19.5" r="5" fill="#FF8A70" />
  </svg>
);

// nameClassName: ẩn/hiện phần chữ theo kích thước màn hình
const Logo = ({ nameClassName }) => (
  <span className="flex items-center gap-2.5">
    <LogoMark />
    <span className={clsx("text-2xl font-bold tracking-tight text-black", nameClassName)}>
      {SITE_NAME}
    </span>
  </span>
);

export default Logo;
