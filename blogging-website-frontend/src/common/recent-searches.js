// Lưu vài từ khoá tìm gần đây trên trình duyệt của người dùng
const KEY = "recent-searches";
const MAX_ITEMS = 5;

export const getRecentSearches = () => {
  try {
    const items = JSON.parse(localStorage.getItem(KEY));

    return Array.isArray(items) ? items.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
};

export const addRecentSearch = (query) => {
  const others = getRecentSearches().filter((item) => item.toLowerCase() !== query.toLowerCase());

  localStorage.setItem(KEY, JSON.stringify([query, ...others].slice(0, MAX_ITEMS)));
};

export const clearRecentSearches = () => localStorage.removeItem(KEY);
