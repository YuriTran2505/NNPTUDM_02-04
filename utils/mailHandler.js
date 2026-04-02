const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 25,
    secure: false,
    auth: {
        user: "",
        pass: "",
    },
});

module.exports = {
    sendMail: async function (to, url) {
        const info = await transporter.sendMail({
            from: 'hehehe@gmail.com',
            to: to,
            subject: "reset password URL",
            text: "click vao day de doi pass",
            html: "click vao <a href=" + url + ">day</a> de doi pass",
        });

        console.log("Message sent:", info.messageId);
    },

    sendPassword: async function (to, password) {
        const info = await transporter.sendMail({
            from: 'hehehe@gmail.com',
            to: to,
            subject: "Tài khoản của bạn",
            text: `Password của bạn là: ${password}`,
            html: `<p>Password của bạn là: <b>${password}</b></p>`
        });

        console.log("Send password to:", to);
    }
};