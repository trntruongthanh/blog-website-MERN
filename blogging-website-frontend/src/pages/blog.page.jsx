import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTheme } from "@/hooks/useTheme";

import AnimationWrapper from "../common/page-animation";
import { formatDateOnly, formatTimeAgo } from "../common/date";
import { getTagColor } from "../common/tag-color";
import { ArticleSkeleton } from "../components/skeleton.component";
import ErrorMessage from "../components/error-message.component";
import PageNotFound from "./404.page";

import BlogInteraction from "../components/blog/blog-interaction.component.jsx";
import BlogPostCard from "../components/blog/blog-post.component.jsx";
import BlogContent from "../components/blog/blog-content.component.jsx";
import CommentContainer from "../components/interaction/comments/comments.component.jsx";

import fetchComments from "../utils/fetchInteraction/fetchComments.js";

export const blogStructure = {
  title: "",
  des: "",
  content: [],
  author: { personal_info: {} },
  banner: "",
  publishedAt: "",
};

export const BlogContext = createContext({});

// Ước lượng thời gian đọc: gom chữ của các block, bỏ thẻ HTML, chia cho 200 từ/phút
const getReadingMinutes = (blocks = []) => {
  const words = blocks
    .flatMap(({ data }) => [data.text, ...(data.items || []).map((item) => item.content)])
    .join(" ")
    .replace(/<[^>]*>|&nbsp;/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(words / 200));
};

const BlogPage = () => {
  const { blog_id } = useParams(); // Lấy blog_id từ URL

  const [blog, setBlog] = useState(blogStructure); // State lưu blog hiện tại

  const [similarBlogs, setSimilarBlogs] = useState(null);

  const [loading, setLoading] = useState(true);

  const [loadError, setLoadError] = useState(false);

  const [isLikedByUser, setIsLikedByUser] = useState(false);

  const [commentsWrapper, setCommentsWrapper] = useState(false);

  const [totalParentCommentsLoaded, setTotalParentCommentsLoaded] = useState(0); //  để cập nhật số lượng comment cha đã tải.

  const {
    title,
    des,
    content,
    banner,
    author: {
      personal_info: { fullname, username: author_username, profile_img },
    },
    publishedAt,
  } = blog;

  const { theme, setTheme } = useTheme();

  // ========================================================================================

  const fetchBlog = async () => {
    try {
      const {
        data: { blog },
      } = await axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/get-blog", {
        blog_id,
      });

      if (!blog) {
        setLoading(false);
        return;
      }

      blog.comments = await fetchComments({
        blog_id: blog._id,
        setParentCommentCountFun: setTotalParentCommentsLoaded,
      });

      // console.log(blog);

      // console.log(blog.content);

      setBlog(blog);      // Cập nhật ngay khi fetch được blog

      /*
        💡 Mục đích
        Tìm những bài blog có cùng tag với blog đang xem (blog hiện tại) và không bao gồm chính blog đó (loại trừ blog hiện tại).

        tag: chỉ định tag cần tìm blog tương tự.
        limit: giới hạn số lượng blog trả về (ở đây là 6).
        eliminate_blog: truyền blog_id hiện tại để loại bỏ nó khỏi danh sách blog tương tự (nếu không làm điều này thì nó có thể tự hiện lại trong danh sách).
      */
      try {
        const {
          data: { blogs },
        } = await axios.post(
          import.meta.env.VITE_SERVER_DOMAIN + "/search-blogs",
          {
            tag: blog.tags[0],        // Lọc theo tag đầu tiên của blog hiện tại
            limit: 6,                 // Giới hạn kết quả tối đa là 6 blog
            eliminate_blog: blog_id,  // Không lấy chính blog hiện tại
          }
        );

        setSimilarBlogs(blogs);
        
      } catch (error) {
        console.log(error);
      }

      setLoading(false);

    } catch (error) {
      console.log(error);
      setLoadError(true);
      setLoading(false);
    }
  };

  const resetState = () => {
    setBlog(blogStructure);
    setSimilarBlogs(null);
    setLoading(true);
    setLoadError(false);
    setIsLikedByUser(false);
    // setCommentsWrapper(false);
    setTotalParentCommentsLoaded(0);
  };

  const loadPage = () => {
    resetState();

    fetchBlog();
  };

  useEffect(() => {
    loadPage();
    window.scrollTo(0, 0);
  }, [blog_id]);

  // Tên tab trình duyệt theo tiêu đề bài viết, trả lại tên cũ khi rời trang
  useEffect(() => {
    if (!title) return;

    const previousTitle = document.title;
    document.title = title;

    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  // =======================================================================================

  /*
    commentsWrapper: boolean Quyết định xem phần hiển thị comment (panel) có đang hiển thị hay bị ẩn.
    Toggle UI hiển thị comment bên cạnh (slide-in / slide-out).

    totalParentCommentsLoaded: number Đếm số lượng comment cha (cấp 0) đã được load vào U
    Xác định skip cho lần gọi API tiếp theo khi nhấn "Load More".
    So sánh với total_parent_comments để biết có còn comment chưa load không.

  */
  const value = {
    blog,
    setBlog,
    isLikedByUser,
    setIsLikedByUser,
    commentsWrapper,
    setCommentsWrapper,
    totalParentCommentsLoaded,
    setTotalParentCommentsLoaded,
  };

  return (
    <AnimationWrapper>
      {loading ? (
        <ArticleSkeleton />
      ) : loadError ? (
        <section>
          <ErrorMessage message="Could not load this post." onRetry={loadPage} />
        </section>
      ) : !content?.length ? (
        <PageNotFound />
      ) : (
        <BlogContext.Provider value={value}>
          <CommentContainer />

          <div className="max-w-[760px] center px-[5vw] md:px-5 py-10">
            <div>
              {blog.tags?.[0] && (
                <span
                  className={`inline-block rounded-full py-1 px-3 mb-4 font-medium capitalize ${getTagColor(blog.tags[0])}`}
                >
                  {blog.tags[0]}
                </span>
              )}

              <h2>{title}</h2>

              {des && <p className="text-2xl leading-8 text-dark-grey mt-4">{des}</p>}

              <div className="flex gap-3 items-center my-8">
                <img className="w-12 h-12 rounded-full shrink-0" src={profile_img} alt="" />

                <div>
                  <Link className="font-medium hover:underline" to={`/user/${author_username}`}>
                    {fullname}
                  </Link>

                  <p className="text-dark-grey mt-0.5">
                  <Tippy
                    theme="custom"
                    duration={[250, 150]}
                    content={formatTimeAgo(publishedAt)}
                  >
                    <span>{formatDateOnly(publishedAt)}</span>
                  </Tippy>{" "}
                    · {getReadingMinutes(content[0].blocks)} min read
                  </p>
                </div>
              </div>

              {banner && <img src={banner} alt="" className="aspect-video rounded-2xl mb-8" />}
            </div>

            <BlogInteraction />

            {/* Blog Content will go over here */}
            <div className="my-10 font-sans blog-page-content">
              {content[0].blocks.map((block, index) => {
                return (
                  <div key={index} className="my-6">
                    <BlogContent block={block} />
                  </div>
                );
              })}
            </div>

            <BlogInteraction />

            {similarBlogs !== null && similarBlogs.length ? (
              <>
                <h1 className="text-2xl mt-14 mb-5 font-semibold">
                  Similar Blogs
                </h1>
                <div className="blog-grid">
                  {similarBlogs.map((blog, index) => {
                  
                    // let {
                    //   author: { personal_info },
                    // } = blog;

                    return (
                      <AnimationWrapper
                        key={index}
                        transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
                      >
                        <BlogPostCard data={blog} />
                      </AnimationWrapper>
                    );
                  })}
                </div>
              </>
            ) : (
              ""
            )}
          </div>
        </BlogContext.Provider>
      )}
    </AnimationWrapper>
  );
};

export default BlogPage;
