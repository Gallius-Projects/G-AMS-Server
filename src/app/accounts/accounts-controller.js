import express from "express";
const accountsRouter = express.Router();
import accountsService from "./accounts-service.js";
import sendEmail from "../../middlewares/emailSender.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

accountsRouter.get("/getAllAccounts", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const search = req.query.search?.trim() || "";
    const status = req.query.status?.trim() || "";

    const fetchedAccounts = await accountsService.getAllAccounts(
      search,
      status,
    );

    res.json(fetchedAccounts);
  } catch (error) {
    next(error);
  }
});

accountsRouter.get("/getAccount/:uuid", async (req, res, next) => {
  try {
    const uuid = req.params.uuid;
    const fetchedAccount = await accountsService.getAccountById(uuid);

    res.json(fetchedAccount);
  } catch (error) {
    next(error);
  }
});

accountsRouter.post("/addAccount", async (req, res, next) => {
  try {
    const { username, password, roleId, status, employeeId } = req.body;

    if (!username || !password || !roleId || !status || !employeeId) {
      const error = new Error("All account fields are required");
      error.statusCode = 400;
      throw error;
    }

    const result = await accountsService.registerAccount(req.body);

    // if (result) {
    //   const html = `
    //       <div style="font-family: Arial, sans-serif; color: #222;">
    //         <h2 style="color: #0056b3;">
    //           Gallius Asset Management System - New Account Created
    //         </h2>
    //         <p>Dear User!</p>
    //         <p>
    //           Your account for the Gallius Asset Management System has been created by our
    //           administrative personnel. Please use the new account details provided
    //           below to access your account:
    //         </p>

    //         <div
    //           style="
    //             margin: 16px 0;
    //             padding: 12px;
    //             background: #e8f4fd;
    //             border-radius: 6px;
    //             border-left: 4px solid #0056b3;
    //             text-align: center;
    //           "
    //         >
    //           <p style="margin: 0; font-weight: bold; color: #0056b3;">
    //             🌐 Access the Web System through:
    //             <a href="http://192.168.130.64:3000"
    //               style="color: #0056b3; text-decoration: underline;">
    //               Gallius - Asset Management System
    //             </a>
    //           </p>
    //         </div>

    //         <div
    //           style="
    //             margin: 24px 0;
    //             padding: 20px;
    //             background: #f8f8f8;
    //             border-radius: 8px;
    //             border: 2px solid #0056b3;
    //           "
    //         >
    //           <h3 style="color: #0056b3; margin-top: 0; margin-bottom: 16px;">
    //             Account Details
    //           </h3>

    //           <table style="width: 100%; border-collapse: collapse;">
    //             <tr>
    //               <td style="padding: 8px 12px; font-weight: bold; color: #333; border-bottom: 1px solid #ddd;">
    //                 Username:
    //               </td>
    //               <td style="padding: 8px 12px; color: #666; border-bottom: 1px solid #ddd;">
    //                 ${result?.username || "N/A"}
    //               </td>
    //             </tr>
    //             <tr>
    //               <td style="padding: 8px 12px; font-weight: bold; color: #333;">
    //                 Password:
    //               </td>
    //               <td style="padding: 8px 12px;">
    //                 <span
    //                   style="
    //                     font-size: 1.2rem;
    //                     font-weight: bold;
    //                     letter-spacing: 1px;
    //                     color: #b71c1c;
    //                     font-family: monospace;
    //                     background: #fff3cd;
    //                     padding: 4px 8px;
    //                     border-radius: 4px;
    //                     border: 1px solid #ffeaa7;
    //                   "
    //                 >
    //                   ${data.password}
    //                 </span>
    //               </td>
    //             </tr>
    //             <tr>
    //               <td style="padding: 8px 12px; font-weight: bold; color: #333; border-bottom: 1px solid #ddd;">
    //                 Full Name:
    //               </td>
    //               <td style="padding: 8px 12px; color: #666; border-bottom: 1px solid #ddd;">
    //                 ${result?.employee?.firstName || ""} ${
    //                   result?.employee?.middleIntl
    //                     ? `${result?.employee?.middleIntl}. `
    //                     : ""
    //                 } ${result?.employee?.lastName || ""}
    //               </td>
    //             </tr>
    //             <tr>
    //               <td style="padding: 8px 12px; font-weight: bold; color: #333; border-bottom: 1px solid #ddd;">
    //                 Role:
    //               </td>
    //               <td style="padding: 8px 12px; color: #666; border-bottom: 1px solid #ddd;">
    //                 ${result?.role?.role || "N/A"}
    //               </td>
    //             </tr>
    //           </table>
    //         </div>

    //         <p>
    //           <strong>Important Instructions:</strong>
    //         </p>
    //         <ul>
    //           <li>
    //             <strong>Website Access:</strong> Visit
    //             <a href="http://gallius-ams.com"
    //                style="color: #0056b3; text-decoration: underline;">
    //               http://gallius-ams.com
    //             </a> to log in to your account
    //           </li>
    //           <li>
    //             This account was created by administrative personnel on:
    //             <strong>${new Date().toLocaleDateString()}</strong>
    //           </li>
    //           <li>Use this account credentials to log in to your account</li>
    //           <li>
    //             We recommend changing this account password after your first login
    //           </li>
    //           <li>Do not share this account details with anyone</li>
    //         </ul>

    //         <p>
    //           Thank you,
    //           <br />
    //           TSO Gallius Team
    //         </p>
    //       </div>
    //   `;

    //   // Email, subject, and HTML content
    //   await sendEmail(
    //     result?.email,
    //     "Gallius Asset Management System - New Account Created",
    //     html,
    //   );
    // }

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

accountsRouter.put("/updateAccount/:uuid", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const uuid = req.params.uuid;

    const result = await accountsService.updateAccount(uuid, req.body, user);

    // Remove the "password" property
    delete result.password;

    res.status(201).json({
      message: "Account updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

accountsRouter.put("/changePassword/:uuid", async (req, res, next) => {
  try {
    const uuid = req.params.uuid;

    const data = {};

    // Loop through the query parameters and add them to the filters object
    for (const [key, value] of Object.entries(req.body)) {
      if (value || value === 0) {
        if (key === "changePass") {
          data[key] = parseInt(value, 10);
        } else {
          data[key] = value;
        }
      }
    }

    const result = await accountsService.changePassword(uuid, data);
    if (result === 0) {
      throw new NotFoundError("Account not found");
    }

    // Create a new object without the "password" property
    const AccountData = { ...result };
    delete AccountData.password;

    res.status(201).json({
      message: "Account updated successfully",
      data: {
        ...AccountData,
      },
    });
  } catch (error) {
    next(error);
  }
});

accountsRouter.get("/getAllPositions", async (req, res, next) => {
  try {
    const fetchedPositions = await accountsService.getAllPositions();

    res.json(fetchedPositions);
  } catch (error) {
    next(error);
  }
});

accountsRouter.get("/send-otp", async (req, res, next) => {
  try {
    const { otp, email } = req.query;

    if (!otp || !email) {
      return res.status(400).json({ error: "OTP and email are required" });
    }

    const html = `
      <div style="font-family: Arial, sans-serif; color: #222;">
        <h2 style="color: #0056b3;">Gallius Asset Management System - One-Time Password (OTP)</h2>
        <p>Dear Account,</p>
        <p>You are attempting to access Asset Inventory Management System of Gallius. For your security, please use the One-Time Password (OTP) below to proceed:</p>
        
        <div
          style="
            margin: 16px 0;
            padding: 12px;
            background: #e8f4fd;
            border-radius: 6px;
            border-left: 4px solid #0056b3;
            text-align: center;
          "
        >
          <p style="margin: 0; font-weight: bold; color: #0056b3;">
            🌐 Access the Web System through: 
            <a href="https://gallius-ams.com" 
               style="color: #0056b3; text-decoration: underline;">
              https://gallius-ams.com
            </a>
          </p>
        </div>
        
        <div style="margin: 24px 0; padding: 16px; background: #f8f8f8; border-radius: 8px; text-align: center;">
          <span style="font-size: 2rem; font-weight: bold; letter-spacing: 8px; color: #b71c1c;">${otp}</span>
        </div>
        <p>This OTP is valid for a single use and will expire shortly. Do not share this code with anyone.</p>
        <p>If you did not request this code, please ignore this email or contact your system administrator.</p>
        <p>Thank you,<br/>Gallius TSO Team</p>
      </div>
    `;

    // Email, subject, and HTML content
    await sendEmail(email, "OTP Verification Code", html);

    return res
      .status(200)
      .json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    next(error);
  }
});

export default accountsRouter;
