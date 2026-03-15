import nodemailer from 'nodemailer';

export const sendEmailNotification = async (to, subject, text, html) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Raasi Computers" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.response);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

export const sendServiceAssignedEmail = (techEmail, serviceId, customerName) => {
  const subject = `New Service Assigned: ${serviceId}`;
  const text = `Hi, a new service has been assigned to you. Service ID: ${serviceId} for Customer: ${customerName}. Please check your dashboard.`;
  return sendEmailNotification(techEmail, subject, text);
};

export const sendServiceStatusEmail = (customerEmail, serviceId, status) => {
  const subject = `Service Status Updated: ${serviceId}`;
  const text = `Hi, the status of your service ${serviceId} has been updated to: ${status}.`;
  return sendEmailNotification(customerEmail, subject, text);
};

export const sendSpareApprovedEmail = (techEmail, serviceId, partName) => {
  const subject = `Spare Part Approved: ${serviceId}`;
  const text = `Hi, your request for ${partName} for service ${serviceId} has been approved.`;
  return sendEmailNotification(techEmail, subject, text);
};

export const sendServiceCompletedEmail = (customerEmail, serviceId) => {
  const subject = `Service Completed: ${serviceId}`;
  const text = `Great news! Your service ${serviceId} has been completed and is ready for pickup/delivery.`;
  return sendEmailNotification(customerEmail, subject, text);
};

export const sendLowStockAlert = (adminEmail, productName, currentQty) => {
  const subject = `Low Stock Alert: ${productName}`;
  const text = `Alert: The stock for ${productName} is low (Current Quantity: ${currentQty}). Please restock soon.`;
  return sendEmailNotification(adminEmail, subject, text);
};
