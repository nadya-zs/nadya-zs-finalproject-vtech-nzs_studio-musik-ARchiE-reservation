import mongoose from 'mongoose';

export async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB terhubung');
  } catch (error) {
    console.error('Koneksi database gagal:', error.message);
    process.exit(1);
  }
}