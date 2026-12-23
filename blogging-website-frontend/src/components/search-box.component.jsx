import axios from "axios";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { useLocation, useMatch, useNavigate } from "react-router-dom";

import useDebounce from "@/hooks/useDebounce";
import { formatCardDate } from "@/common/date";
import { getTagColor } from "@/common/tag-color";
import { addRecentSearch, clearRecentSearches, getRecentSearches } from "@/common/recent-searches";
import Highlight from "./highlight.component";

const MIN_CHARS = 2;
const MAX_POSTS = 5;
const MAX_PEOPLE = 3;

const isTyping = (element) =>
  element?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element?.tagName);

/*
  Ô tìm kiếm trên navbar
  - Gõ từ 2 ký tự: gợi ý bài viết và người dùng. Chưa gõ gì: hiện các từ khoá tìm gần đây.
  - Phím "/" để mở, ↑ ↓ để chọn, Enter để mở, Esc để đóng.
  - Desktop: khung gợi ý thả xuống dưới ô nhập. Mobile: nút kính lúp mở ra toàn màn hình.
*/
const SearchBox = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchedQuery = useMatch("/search/:query")?.params.query || "";

  const [value, setValue] = useState(searchedQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recent, setRecent] = useState([]);
  const [found, setFound] = useState(null); // { query, blogs, users, failed }

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const openButtonRef = useRef(null);

  const query = value.trim();
  const debouncedQuery = useDebounce(query, 250);

  const canSuggest = query.length >= MIN_CHARS;
  const suggestions = canSuggest && found?.query === query ? found : null; // bỏ qua kết quả của từ khoá cũ

  // ============================ Danh sách lựa chọn ============================

  // Gộp mọi dòng vào một mảng phẳng để phím ↑ ↓ đi qua lần lượt
  const options = [];

  if (!query) {
    recent.forEach((item) => options.push({ type: "recent", key: "r-" + item, text: item }));
  } else {
    suggestions?.blogs.forEach((blog) =>
      options.push({ type: "post", key: "b-" + blog.blog_id, path: `/blog/${blog.blog_id}`, blog })
    );
    suggestions?.users.forEach((user) =>
      options.push({
        type: "person",
        key: "u-" + user.personal_info.username,
        path: `/user/${user.personal_info.username}`,
        user: user.personal_info,
      })
    );
    options.push({ type: "all", key: "all" });
  }

  // ============================ Mở / đóng ============================

  const openBox = () => {
    setRecent(getRecentSearches());
    setActiveIndex(-1);
    setOpen(true);
  };

  const closeBox = () => {
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  const openOnMobile = () => {
    openBox();
    // Đợi ô nhập hiện ra rồi mới focus được
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  // Chuyển trang thì đóng lại, và ô nhập hiển thị đúng từ khoá của trang kết quả
  useEffect(() => {
    setValue(searchedQuery);
    setOpen(false);
  }, [location.pathname]);

  // Phím tắt "/"
  useEffect(() => {
    const handleShortcut = (event) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTyping(document.activeElement)) return;

      event.preventDefault();
      openOnMobile();
    };

    window.addEventListener("keydown", handleShortcut);

    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Trên mobile khung tìm kiếm phủ kín màn hình nên khoá cuộn trang phía sau
  useEffect(() => {
    if (!open || window.innerWidth >= 768) return;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // ============================ Lấy gợi ý ============================

  useEffect(() => {
    if (!open || debouncedQuery.length < MIN_CHARS) return;

    const controller = new AbortController(); // huỷ request cũ khi người dùng gõ tiếp
    const server = import.meta.env.VITE_SERVER_DOMAIN;
    const config = { signal: controller.signal };

    Promise.all([
      axios.post(server + "/search-blogs", { query: debouncedQuery, page: 1, limit: MAX_POSTS }, config),
      axios.post(server + "/search-users", { query: debouncedQuery }, config),
    ])
      .then(([blogsRes, usersRes]) =>
        setFound({
          query: debouncedQuery,
          blogs: blogsRes.data.blogs,
          users: usersRes.data.users.slice(0, MAX_PEOPLE),
        })
      )
      .catch((error) => {
        if (axios.isCancel(error)) return;

        setFound({ query: debouncedQuery, blogs: [], users: [], failed: true });
      });

    return () => controller.abort();
  }, [debouncedQuery, open]);

  // ============================ Hành động ============================

  const searchFor = (text) => {
    addRecentSearch(text);
    setValue(text);
    closeBox();
    navigate(`/search/${encodeURIComponent(text)}`);
  };

  const choose = (option) => {
    if (option.type === "recent") return searchFor(option.text);
    if (option.type === "all") return searchFor(query);

    addRecentSearch(query);
    closeBox();
    navigate(option.path);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (options[activeIndex]) return choose(options[activeIndex]);
    if (query) searchFor(query);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      closeBox();
      openButtonRef.current?.focus();
      return;
    }

    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length) {
      event.preventDefault();
      setOpen(true);

      const step = event.key === "ArrowDown" ? 1 : -1;
      const start = activeIndex < 0 && step < 0 ? 0 : activeIndex;
      setActiveIndex((start + step + options.length) % options.length);
    }
  };

  // Giữ focus ở ô nhập khi bấm nút bên trong. Thiếu dòng này, Safari sẽ đóng khung trước khi nhận click
  const keepFocus = (event) => event.preventDefault();

  // Bấm ra ngoài hoặc Tab ra khỏi ô tìm kiếm thì đóng
  const handleBlur = (event) => {
    if (!containerRef.current.contains(event.relatedTarget)) setOpen(false);
  };

  // ============================ Giao diện ============================

  const renderContent = (option) => {
    if (option.type === "recent") {
      return (
        <>
          <i className="fi fi-rr-time-past text-xl text-dark-grey w-10 text-center" />
          <span className="line-clamp-1">{option.text}</span>
        </>
      );
    }

    if (option.type === "post") {
      const { title, banner, tags, publishedAt } = option.blog;

      return (
        <>
          <span className={clsx("w-10 h-10 shrink-0 rounded-lg overflow-hidden", !banner && getTagColor(tags[0]))}>
            {banner ? (
              <img src={banner} alt="" />
            ) : (
              <span className="w-full h-full flex items-center justify-center font-bold">{title.charAt(0)}</span>
            )}
          </span>
          <span className="min-w-0">
            <span className="font-medium line-clamp-1">
              <Highlight text={title} query={query} />
            </span>
            <span className="block text-[13px] text-dark-grey">
              {tags[0] && <span className="text-[13px] capitalize">{tags[0]} · </span>}
              {formatCardDate(publishedAt)}
            </span>
          </span>
        </>
      );
    }

    if (option.type === "person") {
      const { fullname, username, profile_img } = option.user;

      return (
        <>
          <img src={profile_img} alt="" className="!w-10 !h-10 shrink-0 rounded-full" />
          <span className="min-w-0">
            <span className="font-medium line-clamp-1 capitalize">
              <Highlight text={fullname} query={query} />
            </span>
            <span className="text-[13px] text-dark-grey line-clamp-1">
              @<Highlight text={username} query={query} />
            </span>
          </span>
        </>
      );
    }

    return (
      <>
        <i className="fi fi-rr-search text-xl text-primary w-10 text-center" />
        <span className="line-clamp-1 font-medium text-primary">See all results for “{query}”</span>
      </>
    );
  };

  const headings = { recent: "Recent searches", post: "Posts", person: "People" };
  const nothingFound = suggestions && !suggestions.blogs.length && !suggestions.users.length;

  return (
    <div ref={containerRef} onBlur={handleBlur} className="max-md:contents relative">
      {/* Mobile: nút mở */}
      <button
        ref={openButtonRef}
        type="button"
        onClick={openOnMobile}
        aria-label="Open search"
        className="md:hidden ml-auto bg-grey w-12 h-12 shrink-0 rounded-full flex items-center justify-center"
      >
        <i className="fi fi-rr-search text-xl" />
      </button>

      <div
        className={clsx(
          "max-md:absolute max-md:inset-x-0 max-md:top-0 max-md:h-[100dvh] max-md:z-10 max-md:bg-white max-md:flex-col",
          open ? "max-md:flex" : "max-md:hidden"
        )}
      >
        <form
          role="search"
          onSubmit={handleSubmit}
          className="flex items-center gap-2 max-md:h-[80px] max-md:shrink-0 max-md:px-[5vw] max-md:border-b border-grey"
        >
          <button
            type="button"
            onMouseDown={keepFocus}
            onClick={closeBox}
            aria-label="Close search"
            className="md:hidden w-10 h-12 -ml-2 shrink-0 flex items-center justify-center"
          >
            <i className="fi fi-rr-arrow-left text-xl" />
          </button>

          <div
            className={clsx(
              "group relative w-full md:w-[300px] lg:w-[380px] rounded-full border bg-grey",
              open ? "border-primary bg-white" : "border-transparent hover:border-dark-grey/30"
            )}
          >
            <i className="fi fi-rr-search absolute left-4 top-1/2 -translate-y-1/2 text-xl text-dark-grey pointer-events-none" />

            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              role="combobox"
              aria-label="Search posts and people"
              aria-expanded={open}
              aria-controls="search-options"
              aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
              placeholder="Search posts, people…"
              value={value}
              maxLength={100}
              onFocus={openBox}
              onClick={() => setOpen(true)}
              onKeyDown={handleKeyDown}
              onChange={(event) => {
                setValue(event.target.value);
                setActiveIndex(-1);
                setOpen(true);
              }}
              className="w-full h-11 bg-transparent pl-11 pr-11 text-[16px] md:text-base rounded-full outline-none focus-visible:outline-none placeholder:text-dark-grey"
            />

            {value ? (
              <button
                type="button"
                aria-label="Clear search"
                onMouseDown={keepFocus}
                onClick={() => {
                  setValue("");
                  inputRef.current.focus();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-dark-grey hover:bg-lavender"
              >
                <i className="fi fi-rr-cross-small text-xl" />
              </button>
            ) : (
              <kbd className="max-lg:hidden absolute right-3 top-1/2 -translate-y-1/2 min-w-6 h-6 px-1.5 flex items-center justify-center rounded-md border border-dark-grey/30 text-[12px] font-sans text-dark-grey pointer-events-none">
                /
              </kbd>
            )}
          </div>
        </form>

        {open && (options.length > 0 || canSuggest) && (
          <div
            onMouseDown={keepFocus}
            className="overflow-y-auto overscroll-contain max-md:flex-1 max-md:px-[3vw] py-2 md:absolute md:left-0 md:top-full md:mt-2 md:w-[440px] md:max-h-[min(70vh,560px)] md:p-2 md:bg-white md:border md:border-grey md:rounded-2xl md:shadow-xl"
          >
            {canSuggest && !suggestions && (
              <div className="animate-pulse p-2" role="status" aria-label="Searching">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-3 py-2">
                    <div className="w-10 h-10 rounded-lg bg-grey shrink-0" />
                    <div className="h-4 rounded bg-grey w-3/4" />
                  </div>
                ))}
              </div>
            )}

            {nothingFound && (
              <p className="px-3 py-4 text-dark-grey" role="status">
                {suggestions.failed
                  ? "Suggestions are unavailable right now."
                  : `Nothing matches “${query}”. Try a shorter or different word.`}
              </p>
            )}

            <div id="search-options" role="listbox" aria-label="Search suggestions">
              {options.map((option, index) => (
                <div key={option.key} role="presentation">
                  {headings[option.type] && options[index - 1]?.type !== option.type && (
                    <div className="flex items-center justify-between px-3 pt-3 pb-1.5" role="presentation">
                      <p className="text-[13px] font-medium text-dark-grey">{headings[option.type]}</p>

                      {option.type === "recent" && (
                        <button
                          type="button"
                          onClick={() => {
                            clearRecentSearches();
                            setRecent([]);
                            inputRef.current.focus();
                          }}
                          className="text-[13px] text-primary hover:underline"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  )}

                  <div
                    id={`search-option-${index}`}
                    role="option"
                    aria-selected={index === activeIndex}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={() => choose(option)}
                    className={clsx(
                      "flex items-center gap-3 min-h-12 px-3 py-2 rounded-xl cursor-pointer",
                      index === activeIndex && "bg-grey",
                      option.type === "all" && "mt-1"
                    )}
                  >
                    {renderContent(option)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBox;
