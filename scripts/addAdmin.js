import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Usage: node scripts/addAdmin.js <username> <password> [display name]
// Adds (or updates the password of) an admin. Other admins are left untouched.
// Credentials are passed on the command line so they are never stored in the repo.
const [username, password, name] = process.argv.slice(2);

const run = async () => {
  if (!username || !password) {
    console.error('Usage: node scripts/addAdmin.js <username> <password> [display name]');
    process.exit(1);
  }
  try {
    await connectDB();
    let admin = await Admin.findOne({ username });
    if (admin) {
      admin.password = password; // re-hashed by the pre-save hook
      if (name) admin.name = name;
      await admin.save();
      console.log(`Admin "${username}" already existed - password updated`);
    } else {
      await Admin.create({ username, password, name: name || username });
      console.log(`Admin "${username}" created`);
    }
    console.log(`Total admins: ${await Admin.countDocuments()}`);
  } catch (err) {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();
