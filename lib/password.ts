import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

// scrypt is built into Node, memory-hard, and needs no native dependency.
// Cost parameters are stored inside each hash, so they can be raised later
// without breaking existing passwords.
const HASH_ALGORITHM = "scrypt";
const COST = 2 ** 15; // ≈32 MB per hash: slow for an attacker, fine for a sign-in
const BLOCK_SIZE = 8;
const PARALLELISM = 1;
const KEY_LENGTH_IN_BYTES = 64;
const SALT_LENGTH_IN_BYTES = 16;
const MAX_MEMORY_IN_BYTES = 64 * 1024 * 1024;

function deriveKey(password: string, salt: Buffer, options: ScryptOptions) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH_IN_BYTES, options, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

/** Returns "scrypt$cost$blockSize$parallelism$salt$hash", salt and hash in base64. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH_IN_BYTES);
  const derivedKey = await deriveKey(password, salt, {
    N: COST,
    r: BLOCK_SIZE,
    p: PARALLELISM,
    maxmem: MAX_MEMORY_IN_BYTES,
  });
  return [
    HASH_ALGORITHM,
    COST,
    BLOCK_SIZE,
    PARALLELISM,
    salt.toString("base64"),
    derivedKey.toString("base64"),
  ].join("$");
}

export async function isPasswordCorrect(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [algorithm, cost, blockSize, parallelism, saltBase64, hashBase64] =
    storedHash.split("$");
  if (algorithm !== HASH_ALGORITHM || !saltBase64 || !hashBase64) return false;

  const expectedKey = Buffer.from(hashBase64, "base64");
  const derivedKey = await deriveKey(password, Buffer.from(saltBase64, "base64"), {
    N: Number(cost),
    r: Number(blockSize),
    p: Number(parallelism),
    maxmem: MAX_MEMORY_IN_BYTES,
  });

  // Constant-time comparison, so response timing reveals nothing about the hash.
  return (
    derivedKey.length === expectedKey.length &&
    timingSafeEqual(derivedKey, expectedKey)
  );
}
