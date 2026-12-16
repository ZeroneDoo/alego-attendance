import { attendanceService } from "../services/attendance.service";

export const attendanceRepository = {
  getAll: attendanceService.getAll,
  getById: attendanceService.getById,
  monitoring: attendanceService.monitoring,
  history: attendanceService.history,
  personalDetail: attendanceService.personalDetail,
  today: attendanceService.today,
  calendar: attendanceService.calendar,
  checkIn: attendanceService.checkIn,
  checkOut: attendanceService.checkOut,
  photoUrl: attendanceService.photoUrl,
};
