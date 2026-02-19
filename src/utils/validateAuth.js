import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export default function validateAuth(req) {
  let authorizationHeader = req.headers.get("Authorization");
  if (!authorizationHeader) {
    return { valid: false, message: "Authorization header is missing" };
  }
  if (authorizationHeader?.split(" ")[0] == "Bearer") {
    authorizationHeader = authorizationHeader.split(" ")[1];
  }
  let token = authorizationHeader;

  if (!token) {
    return { valid: false, message: "Token is missing" };
  }
  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.verifyUser = decoded;
    return { valid: true, user: decoded };
  } catch (error) {
    return { valid: false, message: "Invalid User token", error: error.message };
  }
}
