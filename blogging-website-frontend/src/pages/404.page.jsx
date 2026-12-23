import { Link } from "react-router-dom";
import NotFoundArt from "../components/not-found-art.component";

const PageNotFound = () => {
  return (
    <section className="h-cover flex flex-col items-center justify-center gap-4 text-center pb-16">
      <NotFoundArt className="w-full max-w-[440px] h-auto mb-4" />

      <h1 className="text-3xl font-bold leading-tight tracking-tight">Page not found</h1>
      <p className="text-xl text-dark-grey leading-7 max-w-[420px]">
        The page you are looking for does not exist or may have been moved.
      </p>

      <Link className="btn-primary mt-4" to="/">
        Back to home
      </Link>
    </section>
  );
};

export default PageNotFound;
