/*
  Tạo RegExp tìm kiếm an toàn từ chữ người dùng gõ:
  - Ký tự đặc biệt (+ * ? ( [ ...) được coi là chữ thường, nên gõ "c++" không làm server báo lỗi.
  - Gõ không dấu vẫn ra kết quả có dấu: "da lat" khớp "Đà Lạt".
  - Gõ có dấu thì tìm đúng dấu đó: "lạt" không khớp "lát".
*/
const VARIANTS = {
  a: "aàáảãạăằắẳẵặâầấẩẫậ",
  d: "dđ",
  e: "eèéẻẽẹêềếểễệ",
  i: "iìíỉĩị",
  o: "oòóỏõọôồốổỗộơờớởỡợ",
  u: "uùúủũụưừứửữự",
  y: "yỳýỷỹỵ",
};

const MAX_QUERY_LENGTH = 100;

const toSearchRegex = (query) => {
  const text = String(query).normalize("NFC").trim().slice(0, MAX_QUERY_LENGTH);

  const pattern = [...text]
    .map((char) => {
      const variants = VARIANTS[char.toLowerCase()];

      // Thêm cả chữ hoa để không phụ thuộc vào cách MongoDB xử lý hoa/thường của chữ có dấu
      if (variants) return `[${variants}${variants.toUpperCase()}]`;

      return char.replace(/[.*+?^${}()|[\]\\\/-]/g, "\\$&");
    })
    .join("");

  return new RegExp(pattern, "i");
};

export default toSearchRegex;
