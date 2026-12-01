import nodemailer from 'nodemailer';
import { createContactHandler } from '../lib/contact.mjs';
const transport = nodemailer.createTransport({
  host:'smtp.mail.ovh.net', port:465, secure:true,
  auth:{user:'contact@nexoslocal.fr', pass:process.env.CONTACT_SMTP_PASSWORD},
  connectionTimeout:8000, greetingTimeout:8000, socketTimeout:15000,
});
export default createContactHandler({
  configured:() => Boolean(process.env.CONTACT_SMTP_PASSWORD),
  send:message => transport.sendMail(message),
});
