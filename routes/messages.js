let express = require("express");
let router = express.Router();
let messageModel = require("../schemas/messages");
let userModel = require("../schemas/users");
const { checkLogin } = require("../utils/authHandler");
const multer = require("multer");
const path = require("path");
const mongoose = require("mongoose");

// Cấu hình multer để upload file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  }
});

const upload = multer({
  storage: storage
});

/**
 * GET /messages/:userID
 * Lấy toàn bộ message giữa user hiện tại và userID
 * Bao gồm cả message from user hiện tại to userID
 * và message from userID to user hiện tại
 */
router.get("/:userID", checkLogin, async (req, res) => {
  try {
    const currentUserId = req.user._id; // Từ checkLogin middleware
    const targetUserId = req.params.userID;

    // Kiểm tra user tồn tại
    const targetUser = await userModel.findOne({
      _id: targetUserId,
      isDeleted: false
    });

    if (!targetUser) {
      return res.status(404).send({ message: "User không tồn tại" });
    }

    // Lấy toàn bộ message giữa hai user theo cả chiều
    const messages = await messageModel
      .find({
        isDeleted: false,
        $or: [
          { from: currentUserId, to: targetUserId },
          { from: targetUserId, to: currentUserId }
        ]
      })
      .populate("from", "username email avatarUrl")
      .populate("to", "username email avatarUrl")
      .sort({ createdAt: 1 }); // Sắp xếp theo thời gian

    res.send({
      success: true,
      data: messages,
      count: messages.length
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /messages/:userID
 * Gửi message tới userID
 * - Nếu có file: type="file", text=file path
 * - Nếu là text: type="text", text=nội dung
 */
router.post("/:userID", checkLogin, upload.single("file"), async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const targetUserId = req.params.userID;
    const { messageText } = req.body;

    // Kiểm tra user nhận message tồn tại
    const targetUser = await userModel.findOne({
      _id: targetUserId,
      isDeleted: false
    });

    if (!targetUser) {
      return res.status(404).send({ message: "User nhận không tồn tại" });
    }

    // Kiểm tra có file hay không
    let messageContent;

    if (req.file) {
      // Nếu có file upload
      messageContent = {
        type: "file",
        text: req.file.path // Đường dẫn đến file
      };
    } else if (messageText) {
      // Nếu là text message
      messageContent = {
        type: "text",
        text: messageText
      };
    } else {
      return res.status(400).send({
        message: "Vui lòng cung cấp nội dung message hoặc upload file"
      });
    }

    // Tạo message mới
    const newMessage = new messageModel({
      from: currentUserId,
      to: targetUserId,
      messageContent: messageContent
    });

    await newMessage.save();

    // Populate để trả về đầy đủ thông tin
    await newMessage.populate("from", "username email avatarUrl");
    await newMessage.populate("to", "username email avatarUrl");

    res.status(201).send({
      success: true,
      message: "Gửi message thành công",
      data: newMessage
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /messages
 * Lấy message cuối cùng của mỗi conversation
 * Tức là message gần nhất từ/tới mỗi user mà user hiện tại đã nhắn tin
 */
router.get("/", checkLogin, async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const currentUserObjectId = mongoose.Types.ObjectId(currentUserId);

    // Lấy toàn bộ conversations của user hiện tại
    // Sử dụng aggregation pipeline để lấy message cuối cùng của mỗi conversation
    const conversations = await messageModel.aggregate([
      {
        // Filter message của user hiện tại (sent or received)
        $match: {
          isDeleted: false,
          $or: [
            { from: currentUserObjectId },
            { to: currentUserObjectId }
          ]
        }
      },
      {
        // Xác định opponent user
        $addFields: {
          opponent: {
            $cond: [
              { $eq: ["$from", currentUserObjectId] },
              "$to",
              "$from"
            ]
          }
        }
      },
      {
        // Sắp xếp theo thời gian để lấy message gần nhất
        $sort: { createdAt: -1 }
      },
      {
        // Group by opponent và lấy document đầu tiên (newest)
        $group: {
          _id: "$opponent",
          lastMessage: { $first: "$$ROOT" }
        }
      },
      {
        // Sắp xếp lại theo thời gian message mới nhất
        $sort: { "lastMessage.createdAt": -1 }
      },
      {
        // Lookup để lấy thông tin user
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userInfo"
        }
      },
      {
        // Unwind để flatten array
        $unwind: "$userInfo"
      },
      {
        // Project để format kết quả
        $project: {
          _id: 0,
          userId: "$_id",
          userInfo: {
            _id: "$userInfo._id",
            username: "$userInfo.username",
            email: "$userInfo.email",
            avatarUrl: "$userInfo.avatarUrl"
          },
          lastMessage: "$lastMessage.messageContent",
          messageId: "$lastMessage._id",
          messageTime: "$lastMessage.createdAt",
          isRead: "$lastMessage.isRead",
          from: "$lastMessage.from",
          to: "$lastMessage.to"
        }
      }
    ]);

    res.send({
      success: true,
      data: conversations,
      count: conversations.length
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
