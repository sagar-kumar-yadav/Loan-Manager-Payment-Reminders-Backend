import { sendSMS } from "../services/twilio/twilioService.js";


export const sendSMSController = async (req, res) => {
  try {
    // Add more detailed validation
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({
        success: false,
        error: "Request body must be a JSON object",
      });
    }

    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        error: "Phone number is required in the request body",
      });
    }

    // Send the SMS
    const result = await sendSMS({
      body: "sagar 👋 Welcome to our service!",
      to: phoneNumber,
    });

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || "Failed to send SMS",
        code: result.code,
      });
    }

    return res.json({
      success: true,
      sid: result.sid,
      status: result.status,
    });
  } catch (error) {
    console.error("Controller error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
    });
  }
};
