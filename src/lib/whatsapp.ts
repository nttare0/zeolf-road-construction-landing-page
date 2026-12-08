/** Format the customer's editable enquiry as a ready-to-review WhatsApp message. */
export function formatWhatsAppMessage(name: string, email: string, message: string): string {
  return `Hello Zeolf team,\n\n${message.trim()}\n\nKind regards,\n${name.trim()}\nEmail: ${email.trim()}`;
}
