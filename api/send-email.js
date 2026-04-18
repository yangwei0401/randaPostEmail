// ============================================
// 🎀 Randa 点餐 - 邮件发送 API (Vercel Serverless)
// ============================================
// 部署后通过 POST https://你的域名.vercel.app/api/send-email 调用
// ============================================
const nodemailer = require('nodemailer');

module.exports = async (req, res) => {
  // 处理 CORS 预检请求
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: '仅支持 POST 请求' });
  }

  const { subject, content } = req.body;

  if (!subject || !content) {
    return res.status(400).json({ success: false, error: '缺少 subject 或 content' });
  }

  // ============================================
  // ⚠️ SMTP 配置 - 通过 Vercel 环境变量设置（更安全）
  //    或直接在此处硬编码（仅个人使用可以）
  // ============================================
  const smtpHost = process.env.SMTP_HOST || 'smtp.qq.com';       // ← 你的 SMTP 服务器
  const smtpPort = process.env.SMTP_PORT || 465;
  const smtpUser = process.env.SMTP_USER || 'your-email@qq.com'; // ← 你的发件邮箱
  const smtpPass = process.env.SMTP_PASS || 'your-auth-code';    // ← 你的授权码
  const mailTo   = process.env.MAIL_TO   || 'himoo@live.com';    // ← 收件邮箱

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number(smtpPort),
    secure: true,
    auth: { user: smtpUser, pass: smtpPass },
  });

  try {
    const result = await transporter.sendMail({
      from: `"Randa 点餐 🎀" <${smtpUser}>`,
      to: mailTo,
      subject: subject,
      html: content,
    });
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(200).json({ success: true, messageId: result.messageId });
  } catch (error) {
    console.error('邮件发送失败:', error);
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(500).json({ success: false, error: error.message });
  }
};
