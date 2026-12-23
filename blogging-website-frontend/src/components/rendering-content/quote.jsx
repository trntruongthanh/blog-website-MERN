// Editor cho phép định dạng chữ trong quote (inlineToolbar) nên nội dung là HTML, giống paragraph
const Quote = ({ quote, caption }) => {
  return (
    <blockquote className="bg-primary/5 border-l-4 border-primary rounded-r-xl px-5 py-4">
      <p className="font-medium" dangerouslySetInnerHTML={{ __html: quote }} />
      {caption?.length ? (
        <p
          className="text-dark-grey text-base md:text-xl mt-2"
          dangerouslySetInnerHTML={{ __html: caption }}
        />
      ) : null}
    </blockquote>
  );
};

export default Quote;
