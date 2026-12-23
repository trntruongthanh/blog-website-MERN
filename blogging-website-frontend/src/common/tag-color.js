// Tên class phải viết đầy đủ (không ghép chuỗi) để Tailwind nhận ra khi build
const TAG_COLORS = [
  "bg-tint-blue text-ink-blue",
  "bg-tint-coral text-ink-coral",
  "bg-tint-teal text-ink-teal",
  "bg-tint-amber text-ink-amber",
  "bg-tint-pink text-ink-pink",
];

// Cùng một tag luôn ra cùng một màu
export const getTagColor = (tag = "") => {
  // Hệ số 6 giúp các chủ đề ở trang chủ chia đều ra 5 màu
  const hash = [...tag.toLowerCase()].reduce(
    (total, char) => (total * 6 + char.charCodeAt(0)) % 9973,
    0
  );

  return TAG_COLORS[hash % TAG_COLORS.length];
};
