import mongoose from 'mongoose';
import Reservation from '../models/reservation.js';
import { rooms } from '../data/rooms.js';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

// Mengubah "14:30" menjadi 870 (menit sejak tengah malam)
const toMinutes = (time) => {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
};

// CREATE - membuat reservasi baru
export const createReservation = async (req, res) => {
  try {
    const { customerName, phone, room, date, startTime, endTime } = req.body || {};

    // Aturan 1: semua kolom wajib diisi
    if (!customerName || !phone || !room || !date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Semua kolom wajib diisi.'
      });
    }

    // Aturan 2: ruangan harus valid
    const selectedRoom = rooms.find((item) => item.name === room);
    if (!selectedRoom) {
      return res.status(400).json({
        success: false,
        message: 'Ruangan tidak tersedia. Pilih: Regular Room, Band Room, atau Recording Room.'
      });
    }

    // Aturan 3: format tanggal dan jam harus benar
    if (!dateRegex.test(date) || !timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return res.status(400).json({
        success: false,
        message: 'Format tanggal harus YYYY-MM-DD dan jam harus HH:MM.'
      });
    }

    // Aturan 4: jam selesai harus lebih besar dari jam mulai
    if (toMinutes(endTime) <= toMinutes(startTime)) {
      return res.status(400).json({
        success: false,
        message: 'Jam selesai harus lebih besar dari jam mulai.'
      });
    }

    // Aturan 7: jadwal tidak boleh bentrok (reservasi cancelled tidak dihitung)
    const sameDayReservations = await Reservation.find({
      room,
      date,
      status: { $ne: 'cancelled' }
    });

    const isConflict = sameDayReservations.some(
      (item) => startTime < item.endTime && endTime > item.startTime
    );

    if (isConflict) {
      return res.status(409).json({
        success: false,
        message: 'Jadwal bentrok dengan reservasi lain pada ruangan dan tanggal yang sama.'
      });
    }

    // Hitung total harga otomatis
    const hours = (toMinutes(endTime) - toMinutes(startTime)) / 60;
    const totalPrice = selectedRoom.pricePerHour * hours;

    const newReservation = await Reservation.create({
      customerName,
      phone,
      room,
      date,
      startTime,
      endTime,
      totalPrice
    });

    return res.status(201).json({
      success: true,
      message: 'Reservasi berhasil dibuat.',
      data: newReservation
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      error: error.message
    });
  }
};

// READ - menampilkan semua reservasi (bisa difilter lewat query parameter)
export const getReservations = async (req, res) => {
  try {
    const { room, status, date } = req.query;
    const filter = {};

    if (room) filter.room = room;
    if (date) filter.date = date;

    if (status) {
      if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status hanya boleh pending, confirmed, atau cancelled.'
        });
      }
      filter.status = status;
    }

    const reservations = await Reservation.find(filter).sort({ date: 1, startTime: 1 });

    return res.status(200).json({
      success: true,
      message: 'Daftar reservasi berhasil diambil.',
      total: reservations.length,
      data: reservations
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      error: error.message
    });
  }
};

// READ - menampilkan satu reservasi berdasarkan id
export const getReservationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Format id tidak valid.'
      });
    }

    const reservation = await Reservation.findById(id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservasi tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Detail reservasi berhasil diambil.',
      data: reservation
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      error: error.message
    });
  }
};

// UPDATE - mengganti seluruh data reservasi (PUT)
export const updateReservation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Format id tidak valid.'
      });
    }

    const existing = await Reservation.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Reservasi tidak ditemukan.'
      });
    }

    const { customerName, phone, room, date, startTime, endTime } = req.body || {};

    if (!customerName || !phone || !room || !date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Semua kolom wajib diisi.'
      });
    }

    const selectedRoom = rooms.find((item) => item.name === room);
    if (!selectedRoom) {
      return res.status(400).json({
        success: false,
        message: 'Ruangan tidak tersedia. Pilih: Regular Room, Band Room, atau Recording Room.'
      });
    }

    if (!dateRegex.test(date) || !timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      return res.status(400).json({
        success: false,
        message: 'Format tanggal harus YYYY-MM-DD dan jam harus HH:MM.'
      });
    }

    if (toMinutes(endTime) <= toMinutes(startTime)) {
      return res.status(400).json({
        success: false,
        message: 'Jam selesai harus lebih besar dari jam mulai.'
      });
    }

    // Cek bentrok dengan reservasi lain (reservasi ini sendiri tidak dihitung)
    const sameDayReservations = await Reservation.find({
      _id: { $ne: id },
      room,
      date,
      status: { $ne: 'cancelled' }
    });

    const isConflict = sameDayReservations.some(
      (item) => startTime < item.endTime && endTime > item.startTime
    );

    if (isConflict) {
      return res.status(409).json({
        success: false,
        message: 'Jadwal bentrok dengan reservasi lain pada ruangan dan tanggal yang sama.'
      });
    }

    const hours = (toMinutes(endTime) - toMinutes(startTime)) / 60;
    const totalPrice = selectedRoom.pricePerHour * hours;

    const updated = await Reservation.findByIdAndUpdate(
      id,
      { customerName, phone, room, date, startTime, endTime, totalPrice },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Reservasi berhasil diperbarui.',
      data: updated
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      error: error.message
    });
  }
};

// UPDATE - mengubah status reservasi saja (PATCH)
export const updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Format id tidak valid.'
      });
    }

    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status hanya boleh pending, confirmed, atau cancelled.'
      });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservasi tidak ditemukan.'
      });
    }

    // Kalau reservasi yang dibatalkan diaktifkan lagi, jadwalnya harus dicek bentrok lagi
    if (reservation.status === 'cancelled' && status !== 'cancelled') {
      const others = await Reservation.find({
        _id: { $ne: id },
        room: reservation.room,
        date: reservation.date,
        status: { $ne: 'cancelled' }
      });

      const isConflict = others.some(
        (item) => reservation.startTime < item.endTime && reservation.endTime > item.startTime
      );

      if (isConflict) {
        return res.status(409).json({
          success: false,
          message: 'Reservasi tidak bisa diaktifkan lagi karena jadwalnya sudah terisi.'
        });
      }
    }

    reservation.status = status;
    await reservation.save();

    return res.status(200).json({
      success: true,
      message: 'Status reservasi berhasil diperbarui.',
      data: reservation
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      error: error.message
    });
  }
};

// DELETE - menghapus reservasi
export const deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Format id tidak valid.'
      });
    }

    const deleted = await Reservation.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Reservasi tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Reservasi berhasil dihapus.',
      data: deleted
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
      error: error.message
    });
  }
};