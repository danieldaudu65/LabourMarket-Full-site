import { defaultimage } from "../assets";

const MessageBubble = ({ message, userId, partner, userImage }) => {
  const isMyMessage = message.sender_id === userId;


  const timeAgo = (timestamp) => {
    const now = Date.now();
    const diff = now - timestamp;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className={`flex bg-white ${isMyMessage ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex px-2 items-start gap-2 ${isMyMessage ? "flex-row-reverse" : "flex-row"
          }`}
      >
        {/* Avatar */}
        {isMyMessage ? (
          <img
            src={userImage || defaultimage}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <img
            src={partner?.profileImage || defaultimage}
            className="w-8 h-8 rounded-full"
          />
        )}

        {/* Message content */}
        <div className="ml-2">
          <div className="flex gap-3 items-center">
            <p className="text-sm text-white/70">
              {isMyMessage ? "You" : partner?.fullName || "Partner"}
            </p>


            {/* TOP time */}
          </div>

          <div
            className={`py-2 -mt-1 rounded-xl ${isMyMessage
              ? "bg-white text-black/50 border text-sm lg:text-[16px] border-gray-300 p-2 rounded-md"
              : "bg-[#0C67CD] text-white/50 rounded-tl-none"
              }`}
          >
            {message.img_urls && message.img_urls.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {message.img_urls.map((url, idx) => (
                  <img
                    key={idx}
                    src={url || defaultimage}
                    alt={`file-${idx}`}
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                ))}
              </div>
            ) : (
              <p className="whitespace-pre-wrap">{message.message}</p>
            )}

            {/* BOTTOM time */}
            <span className="block text-[8px] text-black/60 mt-1">
              {message.timestamp ? timeAgo(message.timestamp) : ""}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
