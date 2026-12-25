// Chỉ nhúng iframe từ các dịch vụ mà Editor hỗ trợ, link lạ thì hiện thành đường dẫn thường
const VIDEO_HOSTS = [
  "www.youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "player.twitch.tv",
  "clips.twitch.tv",
  "coub.com",
  "www.aparat.com",
];

const OTHER_HOSTS = [
  "codepen.io",
  "www.instagram.com",
  "platform.twitter.com",
  "twitframe.com",
  "www.facebook.com",
  "assets.pinterest.com",
  "imgur.com",
  "miro.com",
  "music.yandex.ru",
  "www.figma.com",
  "whimsical.com",
  "www.redditmedia.com",
];

const parseUrl = (url) => {
  try {
    const parsed = new URL(url);

    // Link http không hiện được trên trang https
    if (parsed.protocol === "http:") parsed.protocol = "https:";

    return parsed.protocol === "https:" ? parsed : null;
  } catch {
    return null;
  }
};

const Embed = ({ data: { service, source, embed, height, caption } }) => {
  const embedUrl = parseUrl(embed);
  const sourceUrl = parseUrl(source);

  const isVideo = VIDEO_HOSTS.includes(embedUrl?.hostname);
  const canEmbed = isVideo || OTHER_HOSTS.includes(embedUrl?.hostname);

  if (!canEmbed && !sourceUrl) return null;

  // Twitch bắt buộc khai báo tên miền của trang đang nhúng
  if (embedUrl?.hostname === "player.twitch.tv") {
    embedUrl.searchParams.set("parent", window.location.hostname);
  }

  return (
    <figure>
      {canEmbed ? (
        <iframe
          src={embedUrl.href}
          title={caption || `${service || "Embedded"} content`}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className={"w-full rounded-2xl bg-grey border-0 " + (isVideo ? "aspect-video" : "")}
          style={isVideo ? undefined : { height: Number(height) || 400 }}
        />
      ) : (
        <a href={sourceUrl.href} target="_blank" rel="noopener noreferrer" className="break-words">
          {sourceUrl.href}
        </a>
      )}

      {caption?.trim() ? (
        <figcaption
          className="text-center my-3 !text-base text-dark-grey"
          dangerouslySetInnerHTML={{ __html: caption }}
        />
      ) : null}
    </figure>
  );
};

export default Embed;
