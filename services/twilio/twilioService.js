import twilio from "twilio";
import dotenv from "dotenv";
dotenv.config();
// Initialize Twilio client with environment variables

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export const sendSMS = async ({ body, to, messagingServiceSid }) => {
  try {
    const message = await client.messages.create({
      body,
      messagingServiceSid:
        messagingServiceSid || process.env.TWILIO_MESSAGING_SERVICE_SID,
      to,
    });
    return {
      success: true,
      sid: message.sid,
      status: message.status,
      dateCreated: message.dateCreated,
    };
  } catch (error) {
    console.error("Twilio SMS error:", error);
    return {
      success: false,
      error: error.message,
      code: error.code,
    };
  }
};
// client.messages
//   .create({
//     body: "Ahoy 👋",
//     messagingServiceSid: "MG8625125948f1f711e9bdb87578e3a8ad",
//     to: "+18777804236",
//   })
//   .then((message) => console.log(message.sid));
