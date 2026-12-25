/*
  Bản lưu tạm của bài đang viết, nằm trên trình duyệt (localStorage).
  Không gửi lên server, nên sửa một bài đã đăng thì người đọc chưa thấy gì cho tới khi bấm Publish.
*/
const getKey = (username, blogId) => `draft:${username}:${blogId || "new"}`;

export const readLocalDraft = (username, blogId) => {
  try {
    const draft = JSON.parse(localStorage.getItem(getKey(username, blogId)));

    return draft?.blog && draft.savedAt ? draft : null;
  } catch {
    return null;
  }
};

// Trả về thời điểm lưu, hoặc null nếu trình duyệt không cho lưu (hết dung lượng, chế độ riêng tư...)
export const writeLocalDraft = (username, blogId, { title, banner, des, tags, content }) => {
  const savedAt = Date.now();

  try {
    localStorage.setItem(
      getKey(username, blogId),
      JSON.stringify({ savedAt, blog: { title, banner, des, tags, content } })
    );

    return savedAt;
  } catch {
    return null;
  }
};

export const removeLocalDraft = (username, blogId) =>
  localStorage.removeItem(getKey(username, blogId));

// Chuỗi đại diện cho nội dung bài, dùng để biết bài có thay đổi hay không (bỏ qua id và thời gian của EditorJS)
export const getSnapshot = ({ title, banner, des, tags, content }) => {
  const { blocks = [] } = (Array.isArray(content) ? content[0] : content) || {};

  return JSON.stringify([title, banner, des, tags, blocks.map(({ type, data }) => [type, data])]);
};
