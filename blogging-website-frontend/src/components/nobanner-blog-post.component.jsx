import { Link } from "react-router-dom";
import { formatCardDate } from "../common/date";

const MinimalBlogPost = ({ data, index }) => {
  const {
    title,
    publishedAt,
    blog_id: id,
    author: {
      personal_info: { fullname },
    },
  } = data;

  return (
    <Link to={`/trending-blog/${id}`} className="group flex gap-3 items-start mb-6">
      <span className="blog-index w-9 shrink-0">{String(index + 1).padStart(2, "0")}</span>

      <div>
        <h1 className="blog-title text-base leading-5 group-hover:text-primary">{title}</h1>

        <p className="text-[13px] text-dark-grey mt-1.5">
          {fullname} · {formatCardDate(publishedAt)}
        </p>
      </div>
    </Link>
  );
};

export default MinimalBlogPost;
