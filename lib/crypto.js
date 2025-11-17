import crypto from "crypto";

const ALGO = "aes-256-gcm";
const KEY = crypto.createHash("sha256")
    .update(String(process.env.SIGNATURE_ENC_SECRET || "dev-secret"))
    .digest(); // 32 bytes

export function encryptBuffer(plainBuffer) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGO, KEY, iv);
    const enc = Buffer.concat([cipher.update(plainBuffer), cipher.final()]);
    const tag = cipher.getAuthTag();
    return { iv, tag, data: enc };
}

// (optional) only if you ever need to view the stored image again
export function decryptBuffer({ iv, tag, data }) {
    const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]);
}
