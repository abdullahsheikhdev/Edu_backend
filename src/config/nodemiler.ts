import nodemiler from 'nodemailer';
import "dotenv/config";

const transporter = nodemiler.createTransport({

    host: "smtp-relay.brevo.com",
    port: 587,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS || process.env.SMTP_pass,
    }
})

export default transporter;