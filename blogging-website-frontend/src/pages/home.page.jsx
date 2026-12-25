import axios from "axios";
import clsx from "clsx";
import { useEffect, useState } from "react";

import AnimationWrapper from "../common/page-animation";
import { BlogListSkeleton, TrendingSkeleton } from "../components/skeleton.component";
import ErrorMessage from "../components/error-message.component";

import { ArrowUpIcon } from "../Icons";

import Button from "../components/button";
import InPageNavigation from "../components/inpage-navigation.component";
import BlogPostCard from "../components/blog/blog-post.component";
import MinimalBlogPost from "../components/nobanner-blog-post.component";
import NoDataMessage from "../components/nodata.component";
import filterPaginationData from "../common/filter-pagination-data";
import LoadMoreDataBtn from "../components/load-more.component";

const HomePage = () => {
  const [blogs, setBlogs] = useState(null);

  const [trendingBlogs, setTrendingBlogs] = useState(null);

  const [pageState, setPageState] = useState("home"); // quản lý tags

  const [loadError, setLoadError] = useState(false); // tải danh sách thất bại → hiện nút thử lại

  const NAV_ROUTES = [pageState, "trending blogs"];

  const categories = [
    "programming",
    "hollywood",
    "tech",
    "ai",
    "chatgpt",
    "working",
    "travel",
    "hoanghon",
  ];

  //===========================================================================

  const fetchLatestBlogs = async ({ page = 1 }) => {
    try {
      const { data } = await axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/latest-blogs", {
        page,
      });

      // console.log(data.blogs);

      let formattedData = await filterPaginationData({
        state: blogs,
        data: data.blogs,
        page,
        countRoute: "/all-latest-blogs-count",
      });

      if (!formattedData) {
        throw new Error("Failed to format pagination data");
      }

      // console.log(formattedData);

      setBlogs(formattedData);
    } catch (error) {
      console.error("Error fetching latest blogs:", error);
      setLoadError(true);
    }
  };

  //===========================================================================

  const fetchTrendingBlogs = async () => {
    try {
      const { data } = await axios.get(import.meta.env.VITE_SERVER_DOMAIN + "/trending-blogs");

      if (!data.blogs) {
        throw new Error("No blogs data received");
      }

      setTrendingBlogs(data.blogs);
    } catch (error) {
      console.error("Error fetching trending blogs:", error);
    }
  };

  //===========================================================================

  const fetchBlogByCategory = async ({ page = 1 }) => {
    try {
      const { data } = await axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/search-blogs", {
        tag: pageState,
        page,
        limit: 6,
      });

      let formattedData = await filterPaginationData({
        state: blogs,
        data: data.blogs,
        page,
        countRoute: "/search-blogs-count",
        data_to_send: { tag: pageState },
      });

      if (!formattedData) {
        throw new Error("Failed to format category data");
      }

      setBlogs(formattedData);
    } catch (error) {
      console.error("Error fetching blogs by category:", error);
      setLoadError(true);
    }
  };

  //===========================================================================
  /*
    Tóm lại luồng lần đầu render:
    trendingBlogs === null → điều kiện !trendingBlogs === true
    Gọi fetchTrendingBlogs() → cập nhật state
    Component re-render → trendingBlogs !== null
    Điều kiện !trendingBlogs trở thành false, không gọi lại API nữa 
  */

  const loadPage = () => {
    setLoadError(false);

    if (pageState === "home") {
      fetchLatestBlogs({ page: 1 });
    } else {
      fetchBlogByCategory({ page: 1 });
    }

    if (!trendingBlogs) {
      fetchTrendingBlogs();
    }
  };

  useEffect(() => {
    loadPage();
  }, [pageState]);

  // =====================================================================================

  /*
  - Nhận **tên category** của nút mà người dùng vừa bấm.
    Reset lại blogs về null để hiển thị component <Loader /> trong khi đang fetch data mới.
  
    
  - Nếu người dùng bấm **lại cùng một category đang được chọn**, ví dụ: đang xem `ai` rồi bấm lại `ai`:
  - Thay vì fetch lại, ta quay về trang `home` → gọi lại `fetchLatestBlogs()` (do `useEffect` sẽ chạy lại khi `pageState` đổi thành `"home"`).
  - Tránh việc fetch trùng lặp.

    Nếu chọn một category mới, cập nhật pageState để useEffect biết và gọi fetchBlogByCategory.
  */
  const loadBlogByCategory = (category) => {
    setBlogs(null);

    if (pageState === category) {
      setPageState("home");
      return;
    }

    setPageState(category);
  };

  // Dùng chung cho sidebar (desktop) và hàng cuộn ngang (mobile)
  const categoryButtons = categories.map((category) => (
    <Button
      onClick={() => loadBlogByCategory(category)}
      key={category}
      className={clsx("tag", pageState === category && "!bg-primary text-white")}
    >
      {category}
    </Button>
  ));

  return (
    <AnimationWrapper>
      <section className="h-cover flex justify-center gap-10 lg:gap-14">
        <div className="w-full min-w-0">
          <div className="md:hidden flex gap-2 overflow-x-auto p-1 -mx-1 mb-2 [scrollbar-width:none]">
            {categoryButtons}
          </div>

          <InPageNavigation  routes={NAV_ROUTES} defaultHidden={["trending blogs"]}>
            {/* latest blogs */}
            {/* → là cú pháp đúng vì:
              blogs là object
              results là key chứa mảng blog
              .length là chiều dài của mảng results */}
            <>
              {blogs === null ? (
                loadError ? <ErrorMessage onRetry={loadPage} /> : <BlogListSkeleton />
              ) : blogs.results.length ? (
                <div className="blog-grid">
                  {blogs.results.map((blog, index) => {
                    const featured = pageState === "home" && index === 0;

                    return (
                      <AnimationWrapper
                        className={featured ? "lg:col-span-2" : ""}
                        transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
                        key={index}
                      >
                        <BlogPostCard
                          data={blog}
                          featured={featured}
                        />
                      </AnimationWrapper>
                    );
                  })}
                </div>
              ) : (
                <NoDataMessage message="No blogs published" />
              )}

              <LoadMoreDataBtn
                state={blogs}
                fetchDataFunc={pageState === "home" ? fetchLatestBlogs : fetchBlogByCategory}
              />
            </>

            {/* trending blogs */}
            <>
              {trendingBlogs === null ? (
                loadError ? <ErrorMessage onRetry={loadPage} /> : <TrendingSkeleton />
              ) : trendingBlogs.length ? (
                trendingBlogs.map((trendingBlog, index) => {
                  return (
                    <AnimationWrapper
                      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
                      key={index}
                    >
                      <MinimalBlogPost data={trendingBlog} index={index} />
                    </AnimationWrapper>
                  );
                })
              ) : (
                <NoDataMessage message="No trending blogs" />
              )}
            </>
          </InPageNavigation>
        </div>

        {/* filters and trending blogs */}
        <div className="w-[260px] lg:w-[320px] shrink-0 pt-3 max-md:hidden">
          <div className="flex flex-col gap-8 sticky top-[104px]">
            <div>
              <h1 className="font-semibold text-xl mb-5">Stories from all interests</h1>

              <div className="flex gap-2 flex-wrap">{categoryButtons}</div>
            </div>

            {/* trending Grow up  */}
            <div className="bg-grey/70 rounded-2xl p-5 lg:p-6 pb-0 lg:pb-0">
              <h1 className="flex font-semibold text-xl mb-6">
                Trending <ArrowUpIcon className="ml-1.5 text-accent" />{" "}
              </h1>

              <>
                {trendingBlogs === null ? (
                  loadError ? <NoDataMessage message="Unavailable right now" /> : <TrendingSkeleton />
                ) : trendingBlogs.length ? (
                  trendingBlogs.map((trendingBlog, index) => {
                    return (
                      <AnimationWrapper
                        transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
                        key={index}
                      >
                        <MinimalBlogPost data={trendingBlog} index={index} />
                      </AnimationWrapper>
                    );
                  })
                ) : (
                  <NoDataMessage message="No trending blogs" />
                )}
              </>
            </div>
          </div>
        </div>
      </section>
    </AnimationWrapper>
  );
};

export default HomePage;
