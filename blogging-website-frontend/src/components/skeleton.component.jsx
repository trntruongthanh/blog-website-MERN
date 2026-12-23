// Khung xám giữ chỗ trong lúc chờ dữ liệu, giúp trang không bị nhảy layout như khi dùng spinner
const Bar = ({ className }) => <div className={"bg-grey rounded " + className} />;

export const BlogListSkeleton = ({ count = 4 }) => (
  <div className="blog-grid animate-pulse" role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className="flex flex-row-reverse items-center gap-4 sm:gap-6 py-5 lg:flex-col lg:items-stretch lg:py-0"
      >
        <Bar className="w-24 sm:w-44 md:w-28 lg:w-full aspect-square sm:aspect-[4/3] lg:aspect-[16/10] shrink-0 !rounded-2xl" />
        <div className="flex-1">
          <Bar className="h-5 w-20 mb-3 !rounded-full" />
          <Bar className="h-5 w-full mb-2" />
          <Bar className="h-5 w-2/3 mb-4" />
          <Bar className="h-3 w-32" />
        </div>
      </div>
    ))}
  </div>
);

export const TrendingSkeleton = ({ count = 4 }) => (
  <div className="animate-pulse" role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="flex gap-4 mb-7">
        <Bar className="h-8 w-8 shrink-0 !bg-lavender" />
        <div className="flex-1">
          <Bar className="h-4 w-full mb-2 !bg-lavender" />
          <Bar className="h-3 w-1/2 !bg-lavender" />
        </div>
      </div>
    ))}
  </div>
);

export const ArticleSkeleton = () => (
  <div className="animate-pulse max-w-[760px] mx-auto px-[5vw] md:px-5 py-10" role="status" aria-label="Loading">
    <Bar className="h-9 w-full mb-3" />
    <Bar className="h-9 w-3/5 mb-8" />
    <Bar className="h-4 w-48 mb-8" />
    <Bar className="w-full aspect-video !rounded-xl" />
  </div>
);
