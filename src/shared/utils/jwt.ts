import jwt, { type JwtPayload } from "jsonwebtoken";

// Claims included in the authentication token
export interface TokenPayload {
  userId: string;
  email: string;
  isAdmin: boolean;
}

const getJwtSecret = (): string => process.env.JWT_SECRET ?? "development-secret";

// Create a signed token that expires after seven days
export const signToken = (payload: TokenPayload): string =>
  jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });

// Verify the signature and reject tokens with missing or invalid claims
export const verifyToken = (token: string): TokenPayload | null => {
  try {
    const decoded = jwt.verify(token, getJwtSecret());

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string" ||
      typeof decoded.email !== "string" ||
      typeof decoded.isAdmin !== "boolean"
    ) {
      return null;
    }

    return {
      userId: decoded.userId,
      email: decoded.email,
      isAdmin: decoded.isAdmin,
    };
  } catch {
    return null;
  }
};
