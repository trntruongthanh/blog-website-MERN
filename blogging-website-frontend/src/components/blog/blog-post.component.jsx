import clsx from "clsx";
import { Link } from "react-router-dom";

import { LikeIcon } from "@/Icons";
import { formatCardDate } from "@/common/date";
import { getTagColor } from "@/common/tag-color";

/*
  sm	≥ 640px	điện thoại lớn / tablet đứng
  md	≥ 768px	tablet nằm ngang / laptop nhỏ
  lg	≥ 1024px	laptop lớn
  xl	≥ 1280px	desktop
  2xl	≥ 1536px	màn cực lớn

  @media not all and (min-width: 640px)
  Câu @media not all and (min-width: 640px) có thể hiểu là:

  "Áp dụng khi không phải là màn hình có min-width: 640px"
  → Tức là: khi chiều rộng nhỏ hơn 640px

  Hoặc đơn giản:

  not all and (min-width: 640px) ≈ (max-width: 639.98px)
*/

// Đặt trong .blog-grid. featured: bài nổi bật đầu trang chủ, ảnh lớn và tiêu đề to hơn
const BlogPostCard = ({ data, featured = false }) => {
  const {
    tags,
    title,
    des,
    banner,
    publishedAt,
    blog_id: id,
    activity: { total_likes },
    author: {
      personal_info: { fullname, username, profile_img },
    },
  } = data;

  const tagColor = getTagColor(tags[0]);

  return (
    <Link
      to={`/blog/${id}`}
      className={clsx(
        "group flex h-full",
        featured
          ? "flex-col gap-5 pb-6 lg:pb-0"
          : "flex-row-reverse items-center gap-4 sm:gap-6 py-5 border-t border-grey lg:flex-col lg:items-stretch lg:gap-4 lg:py-0 lg:border-0"
      )}
    >
      <div
        className={clsx(
          "shrink-0 overflow-hidden",
          featured
            ? "w-full aspect-video sm:aspect-[2/1] rounded-2xl"
            : "w-24 sm:w-44 md:w-28 lg:w-full aspect-square sm:aspect-[4/3] lg:aspect-[16/10] rounded-xl lg:rounded-2xl",
          !banner && tagColor
        )}
      >
        {banner ? (
          <img
            className="transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
            src={banner}
            alt=""
            loading={featured ? "eager" : "lazy"}
          />
        ) : (
          // Bài không có ảnh bìa: ô màu theo tag với chữ cái đầu của tiêu đề
          <span
            aria-hidden="true"
            className="w-full h-full flex items-center justify-center text-5xl font-bold opacity-60"
          >
            {title.trim().charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col items-start">
        {tags[0] && (
          <span className={clsx("rounded-full py-1 px-3 mb-2.5 text-[13px] font-medium capitalize", tagColor)}>
            {tags[0]}
          </span>
        )}

        <h1
          className={clsx(
            "blog-title group-hover:text-primary",
            featured && "sm:text-3xl sm:leading-tight sm:font-bold"
          )}
        >
          {title}
        </h1>

        {des && (
          <p
            className={clsx(
              "leading-6 mt-2 text-dark-grey line-clamp-2",
              featured ? "text-xl" : "max-sm:hidden md:max-lg:hidden"
            )}
          >
            {des}
          </p>
        )}

        <div className="flex items-center gap-2 w-full mt-3 text-[13px] text-dark-grey">
          <img src={profile_img} alt="" className="w-6 h-6 rounded-full shrink-0 max-sm:hidden" />
          <p className="line-clamp-1 text-[13px]" title={"@" + username}>
            {fullname}
          </p>
          <span aria-hidden="true">·</span>
          <p className="shrink-0 text-[13px]">{formatCardDate(publishedAt)}</p>

          <span className="flex items-center gap-1 ml-auto shrink-0 text-[13px]">
            <LikeIcon className="w-4 text-accent" />
            {total_likes}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default BlogPostCard;
