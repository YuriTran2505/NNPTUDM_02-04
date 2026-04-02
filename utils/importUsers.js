const fs = require("fs");
const csv = require("csv-parser");
const bcrypt = require("bcrypt");

const userController = require("../controllers/users");
const roleModel = require("../schemas/roles");
const userModel = require("../schemas/users");

const { sendPassword } = require("./mailHandler");

// 🔑 Tạo password ngẫu nhiên 16 ký tự
function generatePassword(length = 16) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  let password = "";

  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return password;
}

async function importUsers(filePath) {
  try {
    const roleUser = await roleModel.findOne({ name: "USER" });

    if (!roleUser) {
      console.log("❌ Không có role USER trong database");
      return;
    }

    let users = [];
    let successCount = 0;
    let errorCount = 0;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        // Trim whitespace từ các trường
        if (row.username && row.email) {
          users.push({
            username: row.username.trim(),
            email: row.email.trim()
          });
        }
      })
      .on("end", async () => {
        console.log(`📋 Bắt đầu import ${users.length} user...`);

        for (let u of users) {
          try {
            // Kiểm tra user đã tồn tại
            const existingUser = await userModel.findOne({
              $or: [
                { username: u.username },
                { email: u.email }
              ]
            });

            if (existingUser) {
              console.log(`⚠️  ${u.username} - Tài khoản hoặc email đã tồn tại`);
              errorCount++;
              continue;
            }

            // Tạo password ngẫu nhiên
            const password = generatePassword(16);
            const hashedPassword = await bcrypt.hash(password, 10);

            // Tạo user mới
            const newUser = new userModel({
              username: u.username,
              password: hashedPassword,
              email: u.email,
              role: roleUser._id,
              status: true,
              fullName: ""
            });

            await newUser.save();

            // Gửi email password cho user
            await sendPassword(u.email, password);

            console.log(`✅ ${u.username} - Tạo tài khoản thành công`);
            successCount++;

          } catch (err) {
            console.log(`❌ ${u.username} - Lỗi: ${err.message}`);
            errorCount++;
          }
        }

        console.log(`\n🎉 Hoàn thành import!`);
        console.log(`✅ Thành công: ${successCount} user`);
        console.log(`❌ Lỗi: ${errorCount} user`);
      })
      .on("error", (error) => {
        console.log("❌ Lỗi đọc file:", error.message);
      });
  } catch (err) {
    console.log("❌ Lỗi nhập khẩu:", err.message);
  }
}

module.exports = { importUsers };