// Bỏ dấu từng ký tự, giữ nguyên độ dài chuỗi để vị trí tìm được khớp với chữ gốc
const fold = (text) =>
  text
    .split("")
    .map((char) => char.normalize("NFD")[0].replace(/[đĐ]/, "d").toLowerCase()[0])
    .join("");

// Tô đậm phần chữ khớp với từ khoá, không phân biệt dấu
const Highlight = ({ text, query }) => {
  const source = text.normalize("NFC");
  const start = query ? fold(source).indexOf(fold(query.normalize("NFC"))) : -1;

  if (start < 0) return source;

  const end = start + query.normalize("NFC").length;

  return (
    <>
      {source.slice(0, start)}
      <mark className="bg-transparent text-primary font-semibold">{source.slice(start, end)}</mark>
      {source.slice(end)}
    </>
  );
};

export default Highlight;
