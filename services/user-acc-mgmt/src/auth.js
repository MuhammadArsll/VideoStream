import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function hashPassword(pw) {
  return bcrypt.hash(pw, 10);
}

export async function verifyPassword(pw, hash) {
  return bcrypt.compare(pw, hash);
}

export function createToken(user) {
  return jwt.sign(
    {
      user_id: user.id,
      tenant_id: user.tenant_id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: "2h" }
  );
}
