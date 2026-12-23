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
    <Link to={`/trending-blog/${id}`} className="group flex gap-4 items-start mb-7">
      <span className="blog-index w-9 shrink-0">{String(index + 1).padStart(2, "0")}</span>

      <div>
        <h1 className="blog-title text-xl leading-6 group-hover:underline underline-offset-4">{title}</h1>

        <p className="text-dark-grey mt-1.5">
          {fullname} · {formatCardDate(publishedAt)}
        </p>
      </div>
    </Link>
  );
};

export default MinimalBlogPost;
