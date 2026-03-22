import { BsArrowLeft } from "react-icons/bs";
import { FaChevronLeft } from "react-icons/fa";
// import Image from "../components/Image"; // your custom Image component
import { useNavigate } from "react-router-dom";
import { defaultimage, s2 } from "../assets";

const MessageHeader = ({ partner }) => {
  const navigate = useNavigate();
  // console.log(partner);


  return (
    <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
      <div
        className="flex w-full items-center relative gap-4 cursor-pointer"
        onClick={() => navigate(-1)}
      >
        <div className="flex gap-2 absolute lg:hidden items-center text-[#F7A900] text-[10px] -top-2 left-0">
          <FaChevronLeft />
          <p>Back to Messages</p>
        </div>
        <div className="self-center lg:justify-between  lg:w-full lg:flex lg:flex-row  gap-2 my- scale-90 items-center flex m-auto">
          {/* <BsArrowLeft size={24} /> */}
          <div className="lg:flex flex gap-2 items-center lg:gap-2 ">

            <img
              src={partner.profileImage ? partner.profileImage : defaultimage}
              alt="profile"
              className="w-10 h-10 rounded-full"
            />

            {/* <img src={partner.profileImage || defaultimage} alt="" /> */}
            <div className="flex flex-col ">
              <h2 className="text-sm text-black font-semibold">{partner.fullName}</h2>
              <p className="text-sm text-[#0C67CD]">
                {partner.fullName.replace(/\s+/g, "").toLowerCase() || 'Service Provider'}
              </p>
            </div>
          </div>
          <p className="hidden lg:flex text-xs lg:text-black">
            Conversation Started: 02 Oct
          </p>
        </div>
      </div>
    </div>
  );
};

export default MessageHeader;
