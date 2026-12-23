import clsx from "clsx";
import { Link } from "react-router-dom";

import { LikeIcon } from "@/Icons";
import { formatCardDate } from "@/common/date";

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

// featured: bài nổi bật đầu trang chủ, ảnh lớn nằm trên và tiêu đề to hơn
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

  return (
    <Link
      to={`/blog/${id}`}
      className={clsx(
        "group flex border-b border-grey py-6",
        featured ? "flex-col-reverse gap-5 pt-0" : "gap-5 sm:gap-8 items-center"
      )}
    >
      <div className="w-full min-w-0">
        <div className="flex gap-2 items-center mb-3 text-dark-grey">
          <img src={profile_img} alt="" className="w-6 h-6 rounded-full shrink-0" />
          <p className="line-clamp-1 text-black" title={"@" + username}>
            {fullname}
          </p>
          <span aria-hidden="true">·</span>
          <p className="shrink-0">{formatCardDate(publishedAt)}</p>
        </div>

        <h1
          className={clsx(
            "blog-title group-hover:underline underline-offset-4 decoration-2 decoration-purple/50",
            featured && "sm:text-3xl sm:leading-tight"
          )}
        >
          {title}
        </h1>

        {des && (
          <p
            className={clsx(
              "text-xl leading-6 mt-2 text-dark-grey line-clamp-2",
              !featured && "max-sm:hidden"
            )}
          >
            {des}
          </p>
        )}

        <div className="flex items-center gap-4 mt-4 text-dark-grey">
          {tags[0] && <span className="bg-grey rounded-full py-1 px-3 capitalize">{tags[0]}</span>}
          <span className="flex items-center gap-1.5">
            <LikeIcon className="w-4" />
            {total_likes}
          </span>
        </div>
      </div>

      {banner && (
        <div
          className={clsx(
            "shrink-0 overflow-hidden bg-grey",
            featured
              ? "w-full aspect-video rounded-xl"
              : "w-24 sm:w-44 md:w-28 lg:w-44 aspect-square sm:aspect-[4/3] rounded-lg"
          )}
        >
          <img
            className="transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
            src={banner}
            alt=""
            loading={featured ? "eager" : "lazy"}
          />
        </div>
      )}
    </Link>
  );
};

export default BlogPostCard;
