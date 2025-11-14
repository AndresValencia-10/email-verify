import { sendEmail } from '../mails/mailer.js'
import { catchError } from '../middlewares/catchError.js'

export const sayHi = catchError(async (req, res) => {
  const { name, email, phone, message } = req.body

  await sendEmail({
    to: email,
    subject: 'Hi there!',
    html: `
    <h1>Hello ${name}!</h1>
    <p>Thank you for reaching out. We have received your message:</p>
    <blockquote>${message}</blockquote>
    <p>We will get back to you shortly.</p>
    <ul>
      <li><strong>Name:</strong> ${name}</li>
      <li><strong>Email:</strong> ${email}</li>
      <li><strong>Phone:</strong> ${phone}</li>
    </ul>
    <p>Best regards,<br/>The Team</p>
    `
  })

  res.status(200).json({ message: 'Email sent successfully!' })
})