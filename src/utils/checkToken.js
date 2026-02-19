import jwt from "jsonwebtoken";

export function getTokenData(req) {
    const authHeader = req.headers.get("authorization");

    if (!authHeader) {
        return { error: "Authorization token must be provided." };
    }

    try {
        const decoded = jwt.verify(authHeader, process.env.SECRET_KEY);
        return { user: decoded };
    } catch (err) {
        return { error: "Invalid token." };
    }
}
