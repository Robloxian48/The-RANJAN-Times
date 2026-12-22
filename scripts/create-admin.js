// Usage: DATABASE_URL=... JWT_SECRET=... node scripts/create-admin.js <username> <password> [email]
import bcrypt from 'bcryptjs';
import { sql, hmac, isAllowedAdmin } from '../api/_lib.js';
const [u, p, e] = process.argv.slice(2);
if (!u || !p || p.length < 8) { console.log('usage: create-admin <username> <password(8+)> [email]'); process.exit(1); }
if (!isAllowedAdmin(u)) { console.log('Only the approved admin usernames can be created.'); process.exit(1); }
const hash = await bcrypt.hash(p, 12);
const eh = e ? hmac(e.trim().toLowerCase()) : null;
await sql`INSERT INTO users (username, password_hash, email_hash, role) VALUES (${u}, ${hash}, ${eh}, 'admin')`;
console.log('Admin created:', u);
