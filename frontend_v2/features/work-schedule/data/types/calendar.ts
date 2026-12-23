export type Week = { days: number[]; today: string };
export type HolidayInput = { date: string; name: string; description?: string | null };
export type Holiday = HolidayInput & { id: number };
export type Holidays = { items: Holiday[]; today: string };
export type HolidayChange = { id?: number; fields: HolidayInput } | { id: number; fields: null };
