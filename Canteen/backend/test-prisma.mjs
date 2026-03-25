import prisma from "./src/config/prisma.js";

const createBinder = () => {
  const values = [];
  return {
    bind(value) {
      values.push(value);
      return `$${values.length}`;
    },
    values,
  };
};

async function test() {
  const binder = createBinder();
  let where = "WHERE 1=1";

  const fromDate = new Date("2026-02-28T00:00:00.000Z");
  const toDate = new Date("2026-03-30T00:00:00.000Z");

  where += ` AND al.action_time >= ${binder.bind(fromDate)}`;
  where += ` AND al.action_time <= ${binder.bind(toDate)}`;

  // Simulate departmentId=0
  where += ` AND b.department_id = ${binder.bind(0)}`;

  const countSql = `
    SELECT COUNT(DISTINCT al.id)::int AS total
    FROM meeting_booking_audit_logs al
    LEFT JOIN meeting_bookings b ON b.id = al.booking_id
    ${where}
  `;

  try {
    const countRows = await prisma.$queryRawUnsafe(countSql, ...binder.values);
    console.log("SUCCESS:", countRows);
  } catch (e) {
    console.error("PRISMA ERROR:", e);
  } finally {
    await prisma.$disconnect();
  }
}

test();
