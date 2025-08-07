import express from "express";
import { sendSMSController } from "../controllers/smsController.js";
const router = express.Router();

// send sms || POST
router.post('/send-sms', sendSMSController)

export default router;