import { z } from "zod";

const optionalDateString = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((value) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new Error("Ngày không hợp lệ");
    }
    return date;
  });

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(200).default(20),

  fromDate: optionalDateString,
  toDate: optionalDateString,

  groupBy: z.enum(["department", "organizer", "time", "meetingType"]).optional().default("time"),
  timeBucket: z.enum(["day", "week", "month"]).optional().default("day"),
  export: z.enum(["csv", "xlsx"]).optional().nullable(),

  roomId: z.string().trim().optional().nullable(),
  organizerId: z.string().trim().optional().nullable(),
  departmentId: z
    .union([z.coerce.number().int(), z.literal(""), z.null(), z.undefined()])
    .transform((value) => {
      if (value === "" || value === null || value === undefined) return null;
      return Number(value);
    }),
  meetingType: z.string().trim().optional().nullable(),
  action: z.string().trim().optional().nullable(),

  building: z.string().trim().optional().nullable(),
  floor: z
    .union([z.coerce.number().int(), z.literal(""), z.null(), z.undefined()])
    .transform((value) => {
      if (value === "" || value === null || value === undefined) return null;
      return Number(value);
    }),

  severity: z.string().trim().optional().nullable(),
  status: z.string().trim().optional().nullable(),
  incidentType: z.string().trim().optional().nullable(),
});

const query = {
  dateFrom: "2026-02-28",
  dateTo: "2026-03-30",
  roomId: "",
  departmentId: "",
  organizerId: "",
  meetingType: "",
  fromDate: "2026-02-28",
  toDate: "2026-03-30",
  page: "1",
  pageSize: "10"
};

const result = querySchema.safeParse(query);
if (!result.success) {
  console.log("ERROR:", result.error.issues);
} else {
  console.log("SUCCESS DATA:", JSON.stringify(result.data, null, 2));
}
