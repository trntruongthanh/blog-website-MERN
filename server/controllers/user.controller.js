import User from "../Schema/User.js";
import toSearchRegex from "../utils/searchRegex.js";

// Tìm kiếm người dùng
export const searchUsers = async (req, res) => {
  try {
    const { query } = req.body;
    const maxLimit = 50;

    const regex = toSearchRegex(query);

    const users = await User.find({
      $or: [{ "personal_info.username": regex }, { "personal_info.fullname": regex }],
    })
      .limit(maxLimit)
      .select("personal_info.fullname personal_info.username personal_info.profile_img -_id");

    return res.status(200).json({ users });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: error.message });
  }
};

// Lấy thông tin profile người dùng
export const getProfile = async (req, res) => {
  try {
    const { username } = req.body;

    const user = await User.findOne({
      "personal_info.username": username,
    }).select("-personal_info.password -google_auth -updatedAt -blogs");

    return res.status(200).json({ user });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ error: error.message });
  }
};
