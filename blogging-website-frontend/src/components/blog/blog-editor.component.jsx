import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useContext, useEffect } from "react";
import { Toaster, toast } from "react-hot-toast";
import EditorJS from "@editorjs/editorjs";

import { uploadImage } from "@/common/cloudinary";

import images from "@/assets/imgs/images";
import Logo, { SITE_NAME } from "@/components/logo.component";
import AnimationWrapper from "@/common/page-animation";

import { useTheme } from "@/hooks/useTheme";
import { EditorContext } from "@/pages/editor.pages";
import { UserContext } from "@/App";
import { tools } from "../tools.component";

const BlogEditor = () => {
  const {
    setEditorState,
    blog,
    setBlog,
    textEditor,
    setTextEditor,
    savedAt,
    saveFailed,
    restoredAt,
    discardLocalDraft,
    finishEditing,
  } = useContext(EditorContext);

  const { title, banner, content, tags, des } = blog;

  const {
    userAuth: { access_token },
  } = useContext(UserContext);

  const { blog_id } = useParams();

  const { theme, setTheme } = useTheme();

  const navigate = useNavigate();

  //=========================================================================================

  /*
    isReady là một Promise được EditorJS cung cấp để thông báo khi trình soạn thảo đã khởi tạo xong:
    Khi EditorJS hoàn tất việc khởi tạo, Promise này sẽ resolve (hoàn thành). Nếu có lỗi trong quá trình khởi tạo, nó sẽ reject (thất bại).
  */
  useEffect(() => {
    let isActive = true; // false khi editor này đã bị gỡ, để bỏ qua kết quả lưu đến muộn
    let editorInstance; // Khai báo biến cục bộ để lưu instance của EditorJS

    // Nếu editor chưa tồn tại hoặc chưa sẵn sàng => khởi tạo mới
    if (!textEditor || !textEditor.isReady) {
      editorInstance = new EditorJS({
        holder: "textEditor", // ID của phần tử HTML sẽ chứa editor
        data: Array.isArray(content) ? content[0] : content, // Dữ liệu hiện tại của blog (dùng cho khi edit lại)
        tools: tools, // Bộ công cụ được cấu hình (Header, List, Quote, v.v...)
        placeholder: "Let's write an awesome story",
        // Đưa nội dung đang gõ vào state để trang Editor tự lưu tạm
        onChange: async (api) => {
          try {
            const content = await api.saver.save();
            if (isActive) setBlog((prev) => ({ ...prev, content }));
          } catch (error) {
            if (isActive) console.error("Autosave failed:", error);
          }
        },
      });

      // Lưu instance mới vào context để dùng sau này
      setTextEditor(editorInstance);
    }

    return () => {
      isActive = false;

      // Nếu editorInstance tồn tại và có hàm destroy
      if (editorInstance && editorInstance.destroy) {
        // Đợi editor sẵn sàng rồi mới destroy (tránh lỗi)
        editorInstance.isReady
          .then(() => {
            editorInstance.destroy();
          })
          .catch((err) => {
            console.error("Failed to destroy editor:", err);
          });
      }
    };

    // console.log(textEditor)
  }, []);

  // useEffect(() => {
  //   console.log("textEditor trong useEffect:", textEditor);

  //   if (textEditor && textEditor.isReady) {
  //     textEditor.isReady
  //       .then(() => {
  //         console.log("✅ Editor đã sẵn sàng");
  //       })
  //       .catch(() => {
  //         console.log("❌ Editor chưa sẵn sàng");
  //       });
  //   }
  // }, [textEditor]);

  // ========================================================================================

  const handleBannerUpload = async (e) => {
    const img = e.target.files[0];
    if (!img) return;

    let loadingToast = toast.loading("Uploading...");

    try {
      const imageUrl = await uploadImage(img);

      toast.dismiss(loadingToast);
      toast.success("Uploaded Successfully! 🎉");

      // Dùng prev vì người dùng có thể gõ tiếp trong lúc ảnh đang tải lên
      setBlog((prev) => ({ ...prev, banner: imageUrl }));
    } catch (error) {
      console.error("Upload failed:", error);

      toast.dismiss(loadingToast); // Đảm bảo loading toast biến mất
      toast.error("Upload failed! ❌");
    }
  };

  //==============================================================================================

  const handleTitleKeyDown = (event) => {
    if (event.keyCode === 13) {
      event.preventDefault();
    }
  };

  const handleTitleChange = (event) => {
    let input = event.target;

    input.style.height = "auto";
    input.style.height = input.scrollHeight + "px";

    const title = input.value;

    setBlog((prev) => ({ ...prev, title }));
  };

  //=============================================================================================

  const handleError = (event) => {
    event.target.src = theme === "light" ? images.blogBanner : images.blogBannerDark;
  };

  //=============================================================================================

  const handlePublish = async () => {
    // console.log("isReady:", textEditor);

    if (!banner.length) {
      return toast.error("Upload a blog banner to publish it.");
    }

    if (!title.length) {
      return toast.error("Write blog a title to publish it.");
    }

    /*
      .save() là một phương thức của EditorJS để lấy nội dung hiện tại mà người dùng đã viết trong trình soạn thảo.
      Nó trả về một Promise chứa object
    */

    try {
      await textEditor.isReady; // Đảm bảo trình soạn thảo đã sẵn sàng
      const content = await textEditor.save(); // Lấy nội dung hiện tại từ editor

      if (content.blocks.length) {
        setBlog((prev) => ({ ...prev, content }));
        setEditorState("publish");
      } else {
        toast.error("Write something in your blog to publish it.");
      }
    } catch (err) {
      console.error("Error:", err);
      toast.error("Editor is not ready yet!");
    }
  };

  //==========================================================================================

  const handleSaveDraft = async (event) => {
    if (event.target.className.includes("disable")) {
      return;
    }

    if (!title.length) {
      return toast.error("Write blog title before saving it as a draft");
    }

    const loadingToast = toast.loading("Saving Draft...");
    event.target.classList.add("disable");

    try {
      await textEditor.isReady;
      const content = await textEditor.save();

      const blogObj = {
        title,
        banner,
        des,
        tags,
        content,
        draft: true,
      };

      await axios.post(
        import.meta.env.VITE_SERVER_DOMAIN + "/create-blog",
        { ...blogObj, id: blog_id },
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        }
      );

      event.target.classList.remove("disable");
      toast.dismiss(loadingToast);
      toast.success("Saved 👌");
      finishEditing();

      setTimeout(() => {
        navigate("/dashboard/blogs?tab=draft");
      }, 500);
    } catch (error) {
      event.target.classList.remove("disable");
      toast.dismiss(loadingToast);

      return toast.error(error.response?.data?.error || "Something went wrong!");
    }
  };

  //=====================================================================================

  const formatTime = (time) =>
    new Date(time).toLocaleString([], { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

  const saveStatus = saveFailed
    ? "Autosave is off: this browser can't store the draft"
    : savedAt && `Autosaved on this device · ${formatTime(savedAt)}`;

  return (
    <>
      <nav className="navbar">
        <Link className="flex-none" to="/" aria-label={`${SITE_NAME}, home`}>
          <Logo nameClassName="max-sm:hidden" />
        </Link>

        <div className="max-md:hidden w-full min-w-0">
          <p className="text-black line-clamp-1">{title.length ? title : "New Blog"}</p>
          {saveStatus && <p className="text-[13px] text-dark-grey line-clamp-1">{saveStatus}</p>}
        </div>

        <div className="flex gap-4 ml-auto">
          <button onClick={handlePublish} className="btn-primary py-2">
            Publish
          </button>

          <button onClick={handleSaveDraft} className="btn-light py-2">
            Save Draft
          </button>
        </div>
      </nav>

      <Toaster />

      <AnimationWrapper>
        <section>
          <div className="mx-auto max-w-[900px] w-full">
            {saveStatus && <p className="md:hidden text-[13px] text-dark-grey mb-3">{saveStatus}</p>}

            {restoredAt && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl bg-tint-blue px-4 py-3 mb-4"
              >
                <p className="text-ink-blue">
                  Restored your unsaved changes from {formatTime(restoredAt)}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Discard these unsaved changes? This can't be undone.")) discardLocalDraft();
                  }}
                  className="font-medium text-ink-blue underline underline-offset-4"
                >
                  Discard changes
                </button>
              </div>
            )}

            <div className="relative aspect-video hover:opacity-80 bg-white border-4 border-grey ">
              <label htmlFor="uploadBanner">
                <img
                  onError={handleError}
                  className="z-20 w-full h-full object-cover"
                  src={banner}
                />

                <input
                  id="uploadBanner"
                  type="file"
                  accept=".png, .jpg, .jpeg"
                  hidden
                  onChange={handleBannerUpload}
                />
              </label>
            </div>

            <textarea
              defaultValue={title}
              className="text-4xl font-medium w-full h-20 outline-none resize-none mt-10 leading-tight placeholder:opacity-40 bg-white"
              placeholder="Blog Title"
              onKeyDown={handleTitleKeyDown}
              onChange={handleTitleChange}
            ></textarea>

            <hr className="w-full opacity-10 my-5" />

            <div className="font-sans" id="textEditor"></div>
          </div>
        </section>
      </AnimationWrapper>
    </>
  );
};

export default BlogEditor;
