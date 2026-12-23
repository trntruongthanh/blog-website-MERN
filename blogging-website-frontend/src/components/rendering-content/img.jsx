const Img = ({ url, caption }) => {
  return (
    <div>
      <img src={url} loading="lazy" className="rounded-2xl h-auto" alt={caption || "image"} />
      {caption?.trim() ? (
        <p className="w-full text-center my-3 text-base text-dark-grey">
          {caption}
        </p>
      ) : null}
    </div>
  );
};

export default Img;
