import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { DEMO_PASSWORD, isDemoMode } from "@/lib/demo-mode";
import { addDaysToIsoDate, businessTodayServiceDate } from "@/lib/operating-date";
import { hashPassword } from "@/modules/masters/account-service";
import { defaultCodeItems, defaultTimeSlots } from "@/modules/masters/code-schema";
import { defaultOpsDailyIncentiveSeeds, defaultOpsMonthlyIncentiveSeeds } from "@/modules/masters/course-schema";
import { defaultRooms } from "@/modules/masters/room-schema";

type MonthSpec = {
  monthKey: string;
  startDate: string;
  endDate: string;
  daysInMonth: number;
};

function toDateUtc(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

function monthSpecFor(year: number, monthIndex0: number): MonthSpec {
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
  const ym = `${year}-${String(monthIndex0 + 1).padStart(2, "0")}`;
  return {
    monthKey: ym,
    startDate: `${ym}-01`,
    endDate: `${ym}-${String(daysInMonth).padStart(2, "0")}`,
    daysInMonth
  };
}

function previousMonthSpec(year: number, monthIndex0: number): MonthSpec {
  if (monthIndex0 === 0) {
    return monthSpecFor(year - 1, 11);
  }
  return monthSpecFor(year, monthIndex0 - 1);
}

function assertSafeDemoDatabase() {
  const url = `${process.env.DATABASE_URL ?? ""} ${process.env.DIRECT_DATABASE_URL ?? ""}`.toLowerCase();
  if (url.includes("psdb.cloud") || url.includes("planetscale") || url.includes("rapid-forest-91070214")) {
    throw new Error("Refusing to run demo seed against a production database URL.");
  }
}

export type DemoSeedSummary = {
  today: string;
  currentMonthKey: string;
  previousMonthKey: string;
  employees: number;
  accounts: number;
  customers: number;
  calls: number;
  expenses: number;
  notices: number;
  requests: number;
};

const DEMO_COURSES = [
  {
    code: "A",
    name: "60분 아로마 바디 마사지",
    durationMinutes: 60,
    basePrice: 900000,
    requiresSecondTherapist: false,
    tvDisplayName: "A 아로마60",
    therapistRate: 300000
  },
  {
    code: "C",
    name: "90분 스페셜 바디+풋 케어",
    durationMinutes: 90,
    basePrice: 1400000,
    requiresSecondTherapist: false,
    tvDisplayName: "C 스페셜90",
    therapistRate: 450000
  },
  {
    code: "D",
    name: "90분 2:1 VIP 시그니처",
    durationMinutes: 90,
    basePrice: 2400000,
    requiresSecondTherapist: true,
    tvDisplayName: "D 2:1 90",
    therapistRate: 500000
  }
] as const;

const DEMO_OPS_EMPLOYEES = [
  {
    displayName: "팀장 민수",
    staffCode: "OPS-LEAD-001",
    position: "팀장",
    shiftType: "전체",
    baseSalary: 24000000,
    phone: "090-110-2001",
    hireDate: "2024-03-01",
    sortOrder: 10
  },
  {
    displayName: "카운터 지은",
    staffCode: "OPS-COUNTER-DAY-001",
    position: "카운터",
    shiftType: "주간",
    baseSalary: 13000000,
    phone: "090-110-2002",
    hireDate: "2024-06-15",
    sortOrder: 20
  },
  {
    displayName: "카운터 Lan",
    staffCode: "OPS-COUNTER-NIGHT-001",
    position: "카운터",
    shiftType: "야간",
    baseSalary: 13000000,
    phone: "090-110-2003",
    hireDate: "2024-09-01",
    sortOrder: 30
  },
  {
    displayName: "웨이터 Huy",
    staffCode: "OPS-WAITER-DAY-001",
    position: "웨이터",
    shiftType: "주간",
    baseSalary: 9500000,
    phone: "090-110-2004",
    hireDate: "2025-01-10",
    sortOrder: 40
  },
  {
    displayName: "웨이터 Tuấn",
    staffCode: "OPS-WAITER-NIGHT-001",
    position: "웨이터",
    shiftType: "야간",
    baseSalary: 9500000,
    phone: "090-110-2005",
    hireDate: "2025-02-01",
    sortOrder: 50
  }
] as const;

const DEMO_THERAPISTS = [
  { code: "THR-001", name: "01 Linh", phone: "091-201-0001", hireDate: "2024-04-01", sortOrder: 10 },
  { code: "THR-002", name: "02 Mai", phone: "091-201-0002", hireDate: "2024-05-12", sortOrder: 20 },
  { code: "THR-003", name: "03 Ngọc", phone: "091-201-0003", hireDate: "2024-06-20", sortOrder: 30 },
  { code: "THR-004", name: "04 Vy", phone: "091-201-0004", hireDate: "2024-07-08", sortOrder: 40 },
  { code: "THR-005", name: "05 Trang", phone: "091-201-0005", hireDate: "2024-08-19", sortOrder: 50 },
  { code: "THR-006", name: "06 Nhi", phone: "091-201-0006", hireDate: "2024-09-05", sortOrder: 60 },
  { code: "THR-007", name: "07 Thảo", phone: "091-201-0007", hireDate: "2024-10-14", sortOrder: 70 },
  { code: "THR-008", name: "08 Yến", phone: "091-201-0008", hireDate: "2024-11-01", sortOrder: 80 },
  { code: "THR-009", name: "09 My", phone: "091-201-0009", hireDate: "2025-01-15", sortOrder: 90 },
  { code: "THR-010", name: "10 Phương", phone: "091-201-0010", hireDate: "2025-02-20", sortOrder: 100 },
  { code: "THR-011", name: "11 Hà", phone: "091-201-0011", hireDate: "2025-03-10", sortOrder: 110 },
  { code: "THR-012", name: "12 Chi", phone: "091-201-0012", hireDate: "2025-04-02", sortOrder: 120 }
] as const;

const DEMO_CUSTOMERS = [
  {
    name: "김지훈",
    phone: "090-812-3301",
    memo: "푸미흥 거주 · 주 2회 방문 단골",
    preferenceNote: "어깨·목 집중, 아로마 라벤더 오일 선호 / Tập trung vai gáy, thích tinh dầu oải hương"
  },
  {
    name: "박서준",
    phone: "090-812-3302",
    memo: "출장 고객 · 카톡 예약 선호",
    preferenceNote: "중간 압력, 따뜻한 생강차 제공 / Lực vừa, chuẩn bị trà gừng ấm"
  },
  {
    name: "Nguyễn Minh Tuấn",
    phone: "093-451-8820",
    memo: "Khách quen Quận 1 · đặt qua Zalo",
    preferenceNote: "Thích phòng yên tĩnh, giảm điều hòa / 조용한 객실, 에어컨 약하게"
  },
  {
    name: "이현우",
    phone: "090-812-3304",
    memo: "골프 모임 일행 단골",
    preferenceNote: "종아리·허리 위주, 강한 압 / Tập trung bắp chân và lưng, lực mạnh"
  },
  {
    name: "Trần Thu Hà",
    phone: "098-774-1105",
    memo: "Khách VIP gói 90 phút",
    preferenceNote: "Nhạy cảm vùng cổ, lực nhẹ / 목 부위 민감, 약한 압 요청"
  },
  {
    name: "Kenji Sato",
    phone: "090-443-9921",
    memo: "District 1 hotel guest · WhatsApp",
    preferenceNote: "No oil on face, hot towel extra / 얼굴 오일 제외, 핫타월 추가"
  },
  {
    name: "최민석",
    phone: "090-812-3307",
    memo: "텔레그램 야간 예약 단골",
    preferenceNote: "풋 케어 20분 이상 선호 / Ưu tiên chăm sóc chân trên 20 phút"
  },
  {
    name: "Wang Wei",
    phone: "091-662-7740",
    memo: "WeChat booking · business traveler",
    preferenceNote: "Firm pressure on back / 등 위주 강한 압"
  },
  {
    name: "Lê Hoàng Nam",
    phone: "097-319-4402",
    memo: "Đặt qua điện thoại",
    preferenceNote: "Hay đi cùng bạn 2 người / 지인 2인 동반 방문 잦음"
  },
  {
    name: "정다은",
    phone: "090-812-3310",
    memo: "생일 할인 이용 고객",
    preferenceNote: "레몬그라스 오일, 발 마사지 약하게 / Tinh dầu sả, lực chân nhẹ"
  }
] as const;

export async function resetAndSeedDemoDatabase(options: { now?: Date; force?: boolean } = {}): Promise<DemoSeedSummary> {
  if (!options.force && !isDemoMode()) {
    throw new Error("Demo reset is only allowed when NEXT_PUBLIC_DEMO_MODE=true.");
  }
  assertSafeDemoDatabase();

  const now = options.now ?? new Date();
  const todayIso = businessTodayServiceDate(now);
  const [todayYear, todayMonthNum, todayDayNum] = todayIso.split("-").map(Number);
  const currentMonth = monthSpecFor(todayYear, todayMonthNum - 1);
  const prevMonth = previousMonthSpec(todayYear, todayMonthNum - 1);

  // 1. Wipe all tables in strict FK child -> parent order.
  await prisma.therapistNoticeRecipient.deleteMany();
  await prisma.therapistNotice.deleteMany();
  await prisma.therapistInternalMemo.deleteMany();
  await prisma.therapistRequest.deleteMany();
  await prisma.payoutConfirmationEvent.deleteMany();
  await prisma.therapistDailySettlementPaymentHistory.deleteMany();
  await prisma.therapistDailySettlementPayment.deleteMany();
  await prisma.serviceCallStatusHistory.deleteMany();
  await prisma.serviceCallAssignment.deleteMany();
  await prisma.serviceCall.deleteMany();
  await prisma.dailyExpense.deleteMany();
  await prisma.opsAttendance.deleteMany();
  await prisma.therapistAttendance.deleteMany();
  await prisma.plannedWorkingDay.deleteMany();
  await prisma.monthlyClosing.deleteMany();
  await prisma.migrationVerificationIssueHistory.deleteMany();
  await prisma.migrationVerificationIssue.deleteMany();
  await prisma.loginAttempt.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.therapistCourseRate.deleteMany();
  await prisma.coursePolicy.deleteMany();
  await prisma.opsDailyIncentiveRule.deleteMany();
  await prisma.opsMonthlyIncentiveRule.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.course.deleteMany();
  await prisma.room.deleteMany();
  await prisma.codeItem.deleteMany();
  await prisma.timeSlot.deleteMany();
  await prisma.operatingMonth.deleteMany();
  await prisma.userAccount.deleteMany();
  await prisma.employee.deleteMany();

  // 2. Operating Months: previous month (검토중) & current month (작성중).
  // listOperatingMonths() sorts monthKey DESC, so currentMonth is always selected by default!
  const [prevMonthRow, currentMonthRow] = await Promise.all([
    prisma.operatingMonth.create({
      data: {
        monthKey: prevMonth.monthKey,
        startDate: toDateUtc(prevMonth.startDate),
        endDate: toDateUtc(prevMonth.endDate),
        status: "검토중"
      }
    }),
    prisma.operatingMonth.create({
      data: {
        monthKey: currentMonth.monthKey,
        startDate: toDateUtc(currentMonth.startDate),
        endDate: toDateUtc(currentMonth.endDate),
        status: "작성중"
      }
    })
  ]);

  // 3. Master data: Rooms, CodeItems, TimeSlots, Incentive rules.
  await prisma.room.createMany({
    data: defaultRooms.map((room) => ({
      displayName: room.displayName,
      migrationReferenceName: room.migrationReferenceName,
      sortOrder: room.sortOrder,
      isActive: true
    }))
  });
  const rooms = await prisma.room.findMany({ orderBy: { sortOrder: "asc" } });
  const roomByName = (token: string) => rooms.find((r) => r.displayName.includes(token)) ?? rooms[0];

  await prisma.codeItem.createMany({
    data: defaultCodeItems.map((item) => ({
      codeType: item.codeType,
      code: item.code,
      displayName: item.displayName,
      sortOrder: item.sortOrder,
      isSystemDefault: true,
      isActive: true
    }))
  });

  await prisma.timeSlot.createMany({
    data: defaultTimeSlots.map((slot) => ({
      value: slot.value,
      sortOrder: slot.sortOrder,
      isActive: true
    }))
  });

  await prisma.opsDailyIncentiveRule.createMany({
    data: defaultOpsDailyIncentiveSeeds.map((rule) => ({
      thresholdCallCount: rule.thresholdCallCount,
      personalAmount: rule.personalAmount,
      effectiveFromMonth: prevMonth.monthKey,
      effectiveToMonth: null,
      isActive: true
    }))
  });

  await prisma.opsMonthlyIncentiveRule.createMany({
    data: defaultOpsMonthlyIncentiveSeeds.map((rule) => ({
      thresholdCallCount: rule.thresholdCallCount,
      totalAmount: rule.totalAmount,
      leadShare: rule.leadShare,
      counterTeamShare: rule.counterTeamShare,
      waiterTeamShare: rule.waiterTeamShare,
      effectiveFromMonth: prevMonth.monthKey,
      effectiveToMonth: null,
      isActive: true
    }))
  });

  // 4. Courses & Policies (neutral spa course names).
  const courseMap = new Map<string, { id: string; code: string; rate: number }>();
  for (const spec of DEMO_COURSES) {
    const course = await prisma.course.create({
      data: { code: spec.code, isActive: true }
    });
    await prisma.coursePolicy.create({
      data: {
        courseId: course.id,
        name: spec.name,
        durationMinutes: spec.durationMinutes,
        basePrice: spec.basePrice,
        requiresSecondTherapist: spec.requiresSecondTherapist,
        tvDisplayName: spec.tvDisplayName,
        effectiveFromMonth: prevMonth.monthKey,
        effectiveToMonth: null,
        isActive: true
      }
    });
    courseMap.set(spec.code, { id: course.id, code: spec.code, rate: spec.therapistRate });
  }

  // 5. Employees (5 ops + 12 therapists).
  await prisma.employee.createMany({
    data: [
      ...DEMO_OPS_EMPLOYEES.map((emp) => ({
        displayName: emp.displayName,
        staffCode: emp.staffCode,
        employeeGroup: "OPERATIONS",
        position: emp.position,
        shiftType: emp.shiftType,
        baseSalary: emp.baseSalary,
        phone: emp.phone,
        hireDate: toDateUtc(emp.hireDate),
        employmentStatus: "재직",
        sortOrder: emp.sortOrder,
        isActive: true
      })),
      ...DEMO_THERAPISTS.map((emp) => ({
        displayName: emp.name,
        staffCode: emp.code,
        employeeGroup: "THERAPIST",
        position: "마사지사",
        shiftType: null,
        baseSalary: 0,
        phone: emp.phone,
        hireDate: toDateUtc(emp.hireDate),
        employmentStatus: "재직",
        sortOrder: emp.sortOrder,
        isActive: true
      }))
    ]
  });

  const allEmployees = await prisma.employee.findMany({ orderBy: [{ employeeGroup: "asc" }, { sortOrder: "asc" }] });
  const opsEmployees = allEmployees.filter((e) => e.employeeGroup === "OPERATIONS");
  const therapists = allEmployees.filter((e) => e.employeeGroup === "THERAPIST");
  const empByCode = (code: string) => allEmployees.find((e) => e.staffCode === code)!;

  // Therapist course rates for all 12 therapists across A, C, D.
  await prisma.therapistCourseRate.createMany({
    data: therapists.flatMap((therapist) =>
      DEMO_COURSES.map((spec) => ({
        therapistId: therapist.id,
        courseId: courseMap.get(spec.code)!.id,
        amount: spec.therapistRate,
        effectiveFromMonth: prevMonth.monthKey,
        effectiveToMonth: null,
        isActive: true
      }))
    )
  });

  // 6. Demo User Accounts (hash once for fast seeding).
  const sharedPasswordHash = await hashPassword(DEMO_PASSWORD);
  const demoAccountSpecs = [
    {
      accountId: "demo_admin",
      email: "admin@demo.lotusspa.local",
      role: "administrator",
      staffCode: "OPS-LEAD-001"
    },
    {
      accountId: "demo_counter",
      email: "counter@demo.lotusspa.local",
      role: "counter",
      staffCode: "OPS-COUNTER-DAY-001"
    },
    {
      accountId: "demo_therapist",
      email: "thr001@therapist.internal",
      role: "therapist",
      staffCode: "THR-001"
    },
    {
      accountId: "demo_mai",
      email: "thr002@therapist.internal",
      role: "therapist",
      staffCode: "THR-002"
    },
    {
      accountId: "demo_ngoc",
      email: "thr003@therapist.internal",
      role: "therapist",
      staffCode: "THR-003"
    }
  ] as const;

  const accountById = new Map<string, string>();
  for (const spec of demoAccountSpecs) {
    const created = await prisma.userAccount.create({
      data: {
        accountId: spec.accountId,
        email: spec.email,
        passwordHash: sharedPasswordHash,
        role: spec.role,
        employeeId: empByCode(spec.staffCode).id,
        isActive: true,
        passwordChangeRequired: false
      }
    });
    accountById.set(spec.accountId, created.id);
  }
  const adminAccountId = accountById.get("demo_admin")!;

  // 7. Customers.
  await prisma.customer.createMany({
    data: DEMO_CUSTOMERS.map((c) => ({
      name: c.name,
      phone: c.phone,
      memo: c.memo,
      preferenceNote: c.preferenceNote
    }))
  });
  const customers = await prisma.customer.findMany({ orderBy: { createdAt: "asc" } });

  // 8. Planned Working Days (rolling window: today - 14 .. today + 10).
  const plannedRows: Array<{
    employeeId: string;
    workDate: Date;
    planStatus: string;
    plannedStartTime: string | null;
  }> = [];

  // Choose a special day-off 2-day window for THR-001 (e.g., today + 4..5 or past if late in month)
  const linhSpecialDayOff1 = addDaysToIsoDate(todayIso, 4);
  const linhSpecialDayOff2 = addDaysToIsoDate(todayIso, 5);

  for (let offset = -14; offset <= 10; offset++) {
    const dateIso = addDaysToIsoDate(todayIso, offset);
    const workDate = toDateUtc(dateIso);
    const dayOfWeek = workDate.getUTCDay();

    for (let idx = 0; idx < therapists.length; idx++) {
      const therapist = therapists[idx];
      // Keep THR-001 working today & recent days, off on special day-off window.
      let isOff = false;
      if (idx === 0) {
        isOff = dateIso === linhSpecialDayOff1 || dateIso === linhSpecialDayOff2;
      } else if (offset === 0) {
        // Today: 10 therapists working, 2 off (indices 10, 11).
        isOff = idx >= 10;
      } else {
        isOff = (dayOfWeek + idx) % 7 === 0;
      }

      plannedRows.push({
        employeeId: therapist.id,
        workDate,
        planStatus: isOff ? "휴무" : "근무 예정",
        plannedStartTime: isOff ? null : idx % 3 === 0 ? "11:30" : idx % 3 === 1 ? "12:00" : "13:00"
      });
    }

    for (let idx = 0; idx < opsEmployees.length; idx++) {
      const ops = opsEmployees[idx];
      const isOff = offset !== 0 && (dayOfWeek + idx) % 7 === 6;
      plannedRows.push({
        employeeId: ops.id,
        workDate,
        planStatus: isOff ? "휴무" : "근무 예정",
        plannedStartTime: null
      });
    }
  }
  await prisma.plannedWorkingDay.createMany({ data: plannedRows });

  // 9. Therapist Attendances & Ops Attendances for currentMonth (days 1..today) and last 5 days of prevMonth.
  const therapistAttendanceRows: Array<{
    operatingMonthId: string;
    attendanceDate: Date;
    employeeId: string;
    checkInMinute: number;
    checkInMethod: string;
    checkOutMinute: number | null;
    checkOutMethod: string | null;
    standbyMinutes: number | null;
    isFullAttendanceRecognized: boolean;
    isActive: boolean;
  }> = [];

  const opsAttendanceRows: Array<{
    operatingMonthId: string;
    attendanceDate: Date;
    employeeId: string;
    statusCode: string;
    isActive: boolean;
  }> = [];

  // Missing checkout date for 01 Linh (so /therapist shows the missing-checkout notice + correction dialog!)
  const linhMissingCheckoutDay = todayDayNum >= 3 ? todayDayNum - 2 : todayDayNum >= 2 ? todayDayNum - 1 : null;

  // Seed currentMonth day 1 .. yesterday
  for (let day = 1; day < todayDayNum; day++) {
    const dateIso = `${currentMonth.monthKey}-${String(day).padStart(2, "0")}`;
    const attendanceDate = toDateUtc(dateIso);

    for (let idx = 0; idx < therapists.length; idx++) {
      // Leave occasional days off so calendar looks realistic
      if (idx > 0 && (day + idx) % 7 === 0) continue;
      if (idx === 0 && day % 9 === 0 && day !== linhMissingCheckoutDay) continue;

      const isLinhMissingOut = idx === 0 && day === linhMissingCheckoutDay;
      const isLateDay = idx === 0 && day === Math.max(1, todayDayNum - 4);
      const checkInMinute = isLateDay ? 715 : idx % 3 === 0 ? 690 : 720; // 11:30 or 12:00 (late 11:55 vs 11:30)
      const checkOutMinute = isLinhMissingOut ? null : 1320 + (idx % 2) * 30; // 22:00 or 22:30
      const standbyMinutes = checkOutMinute === null ? null : (checkOutMinute - checkInMinute + 1440) % 1440;

      therapistAttendanceRows.push({
        operatingMonthId: currentMonthRow.id,
        attendanceDate,
        employeeId: therapists[idx].id,
        checkInMinute,
        checkInMethod: idx < 3 ? "직접" : "대리 입력",
        checkOutMinute,
        checkOutMethod: checkOutMinute === null ? null : idx < 3 ? "직접" : "대리 입력",
        standbyMinutes,
        isFullAttendanceRecognized: standbyMinutes !== null && standbyMinutes >= 600,
        isActive: true
      });
    }

    for (let idx = 0; idx < opsEmployees.length; idx++) {
      opsAttendanceRows.push({
        operatingMonthId: currentMonthRow.id,
        attendanceDate,
        employeeId: opsEmployees[idx].id,
        statusCode: (day + idx) % 7 === 6 ? "DAY_OFF" : "NORMAL",
        isActive: true
      });
    }
  }

  // Seed TODAY's attendance: therapists 01..10 checked in (checkOutMinute: null -> active shift!)
  for (let idx = 0; idx < 10; idx++) {
    const checkInMinute = idx === 0 ? 690 : idx % 2 === 0 ? 700 : 720;
    therapistAttendanceRows.push({
      operatingMonthId: currentMonthRow.id,
      attendanceDate: toDateUtc(todayIso),
      employeeId: therapists[idx].id,
      checkInMinute,
      checkInMethod: idx < 3 ? "직접" : "대리 입력",
      checkOutMinute: null,
      checkOutMethod: null,
      standbyMinutes: null,
      isFullAttendanceRecognized: false,
      isActive: true
    });
  }
  for (const ops of opsEmployees) {
    opsAttendanceRows.push({
      operatingMonthId: currentMonthRow.id,
      attendanceDate: toDateUtc(todayIso),
      employeeId: ops.id,
      statusCode: "NORMAL",
      isActive: true
    });
  }

  // Seed last 6 days of previous month so previous month view & reports are populated.
  for (let day = Math.max(1, prevMonth.daysInMonth - 5); day <= prevMonth.daysInMonth; day++) {
    const dateIso = `${prevMonth.monthKey}-${String(day).padStart(2, "0")}`;
    const attendanceDate = toDateUtc(dateIso);
    for (let idx = 0; idx < 8; idx++) {
      const checkInMinute = 700;
      const checkOutMinute = 1340;
      const standbyMinutes = (checkOutMinute - checkInMinute + 1440) % 1440;
      therapistAttendanceRows.push({
        operatingMonthId: prevMonthRow.id,
        attendanceDate,
        employeeId: therapists[idx].id,
        checkInMinute,
        checkInMethod: "직접",
        checkOutMinute,
        checkOutMethod: "직접",
        standbyMinutes,
        isFullAttendanceRecognized: standbyMinutes >= 600,
        isActive: true
      });
    }
  }

  await prisma.therapistAttendance.createMany({ data: therapistAttendanceRows });
  await prisma.opsAttendance.createMany({ data: opsAttendanceRows });

  // 10. Service Calls (Historical + Today + Upcoming) & Payout Confirmations.
  const serviceCallBatch: Array<{
    id: string;
    operatingMonthId: string;
    serviceDate: Date;
    startTime: string;
    actualEntryTime: string | null;
    actualEndTime: string | null;
    roomId: string | null;
    courseId: string;
    customerId: string | null;
    customerMemo: string | null;
    status: string;
    discountTypeCode: string | null;
    paymentMethodCode: string | null;
    bookingChannelCode: string | null;
    bookerName: string | null;
    bookerHandle: string | null;
    confirmationCode: string | null;
    visitRequest: string | null;
    note: string | null;
    partyId: string | null;
    partyPosition: number | null;
  }> = [];
  const assignmentBatch: Array<{
    serviceCallId: string;
    employeeId: string;
    assignmentRole: string;
    isActive: boolean;
  }> = [];

  function queueDemoCall(input: {
    operatingMonthId: string;
    serviceDate: string;
    startTime: string;
    actualEntryTime?: string | null;
    actualEndTime?: string | null;
    roomToken?: string | null;
    courseCode: "A" | "C" | "D";
    customerIndex?: number | null;
    customerMemo?: string | null;
    status: string;
    discountTypeCode?: string | null;
    paymentMethodCode?: string | null;
    bookingChannelCode?: string | null;
    bookerName?: string | null;
    bookerHandle?: string | null;
    confirmationCode?: string | null;
    visitRequest?: string | null;
    note?: string | null;
    partyId?: string | null;
    partyPosition?: number | null;
    therapist1Index?: number | null;
    therapist2Index?: number | null;
  }) {
    const id = `demo-call-${randomUUID()}`;
    const customer = input.customerIndex != null ? customers[input.customerIndex % customers.length] : null;
    const room = input.roomToken ? roomByName(input.roomToken) : null;
    const course = courseMap.get(input.courseCode)!;

    serviceCallBatch.push({
      id,
      operatingMonthId: input.operatingMonthId,
      serviceDate: toDateUtc(input.serviceDate),
      startTime: input.startTime,
      actualEntryTime: input.actualEntryTime ?? null,
      actualEndTime: input.actualEndTime ?? null,
      roomId: room?.id ?? null,
      courseId: course.id,
      customerId: customer?.id ?? null,
      customerMemo: input.customerMemo ?? customer?.name ?? null,
      status: input.status,
      discountTypeCode: input.discountTypeCode ?? null,
      paymentMethodCode: input.paymentMethodCode ?? null,
      bookingChannelCode: input.bookingChannelCode ?? null,
      bookerName: input.bookerName ?? customer?.name ?? null,
      bookerHandle: input.bookerHandle ?? null,
      confirmationCode: input.confirmationCode ?? (input.paymentMethodCode ? "Y" : "N"),
      visitRequest: input.visitRequest ?? null,
      note: input.note ?? null,
      partyId: input.partyId ?? null,
      partyPosition: input.partyPosition ?? null
    });

    if (input.therapist1Index != null) {
      assignmentBatch.push({
        serviceCallId: id,
        employeeId: therapists[input.therapist1Index % therapists.length].id,
        assignmentRole: "THERAPIST_1",
        isActive: true
      });
    }
    if (input.therapist2Index != null) {
      assignmentBatch.push({
        serviceCallId: id,
        employeeId: therapists[input.therapist2Index % therapists.length].id,
        assignmentRole: "THERAPIST_2",
        isActive: true
      });
    }
  }

  // 10a. Past 7 days in currentMonth (rich charts, settlements, call-king ranking, payouts)
  const historySlots = [
    { start: "12:00", entry: "12:05", end: "13:05", course: "A" as const, room: "101", pay: "CASH", chan: "WALK_IN" },
    { start: "13:30", entry: "13:30", end: "15:00", course: "C" as const, room: "201", pay: "CARD", chan: "KAKAOTALK" },
    { start: "15:00", entry: "15:05", end: "16:35", course: "C" as const, room: "202", pay: "BANK_TRANSFER", chan: "ZALO" },
    { start: "16:30", entry: "16:30", end: "17:30", course: "A" as const, room: "301", pay: "CASH", chan: "TELEGRAM" },
    { start: "18:30", entry: "18:35", end: "20:05", course: "D" as const, room: "401", pay: "CARD", chan: "WHATSAPP" },
    { start: "20:00", entry: "20:05", end: "21:35", course: "C" as const, room: "302", pay: "BANK_TRANSFER", chan: "PHONE" }
  ];

  const payoutEvents: Array<{
    unitType: string;
    operatingMonthId: string;
    serviceDate: Date;
    employeeId: string;
    eventType: string;
    amount: number;
    actorAccountId: string;
    occurredAt: Date;
  }> = [];

  const historyStartDay = Math.max(1, todayDayNum - 7);
  for (let day = historyStartDay; day < todayDayNum; day++) {
    const dateIso = `${currentMonth.monthKey}-${String(day).padStart(2, "0")}`;
    const dailyCommissionByEmp = new Map<string, number>();

    for (let s = 0; s < historySlots.length; s++) {
      const slot = historySlots[s];
      // Give 01 Linh (idx 0) and 02 Mai (idx 1) steady volume so call-king & payout views shine!
      const t1 = s === 0 || s === 4 ? 0 : (day + s) % 8;
      const t2 = slot.course === "D" ? (t1 === 1 ? 2 : 1) : null;
      queueDemoCall({
        operatingMonthId: currentMonthRow.id,
        serviceDate: dateIso,
        startTime: slot.start,
        actualEntryTime: slot.entry,
        actualEndTime: slot.end,
        roomToken: slot.room,
        courseCode: slot.course,
        customerIndex: day + s,
        status: "VISIT_COMPLETE",
        paymentMethodCode: slot.pay,
        bookingChannelCode: slot.chan,
        confirmationCode: "Y",
        therapist1Index: t1,
        therapist2Index: t2
      });

      const rate = courseMap.get(slot.course)!.rate;
      const emp1Id = therapists[t1].id;
      dailyCommissionByEmp.set(emp1Id, (dailyCommissionByEmp.get(emp1Id) ?? 0) + rate);
      if (t2 !== null) {
        const emp2Id = therapists[t2].id;
        dailyCommissionByEmp.set(emp2Id, (dailyCommissionByEmp.get(emp2Id) ?? 0) + rate);
      }
    }

    // Confirm payouts for days <= today - 2 (leave yesterday unconfirmed so admin can test confirming!)
    if (day <= todayDayNum - 2) {
      for (const [empId, amount] of dailyCommissionByEmp.entries()) {
        payoutEvents.push({
          unitType: "THERAPIST_DAILY",
          operatingMonthId: currentMonthRow.id,
          serviceDate: toDateUtc(dateIso),
          employeeId: empId,
          eventType: "confirm",
          amount,
          actorAccountId: adminAccountId,
          occurredAt: new Date(`${dateIso}T16:30:00.000Z`)
        });
      }
    }
  }

  // Previous month sample calls (last 4 days of previous month)
  for (let day = Math.max(1, prevMonth.daysInMonth - 3); day <= prevMonth.daysInMonth; day++) {
    const dateIso = `${prevMonth.monthKey}-${String(day).padStart(2, "0")}`;
    for (let s = 0; s < 4; s++) {
      const slot = historySlots[s];
      queueDemoCall({
        operatingMonthId: prevMonthRow.id,
        serviceDate: dateIso,
        startTime: slot.start,
        actualEntryTime: slot.entry,
        actualEndTime: slot.end,
        roomToken: slot.room,
        courseCode: slot.course,
        customerIndex: day + s,
        status: "VISIT_COMPLETE",
        paymentMethodCode: slot.pay,
        bookingChannelCode: slot.chan,
        confirmationCode: "Y",
        therapist1Index: s % 6
      });
    }
  }

  if (payoutEvents.length > 0) {
    await prisma.payoutConfirmationEvent.createMany({ data: payoutEvents });
  }

  // 10b. TODAY's calls — rich mix of statuses, all booking channels, 2:1 course, party, unassigned, and 01 Linh's calls!
  const partyGroupId = "demo-party-today-01";
  const todayCalls = [
    // Completed calls (4) — including 2 for 01 Linh so her today doneCount & payout are populated!
    {
      startTime: "11:30",
      actualEntryTime: "11:32",
      actualEndTime: "12:32",
      roomToken: "101",
      courseCode: "A" as const,
      customerIndex: 0,
      status: "VISIT_COMPLETE",
      paymentMethodCode: "CASH",
      bookingChannelCode: "KAKAOTALK",
      bookerName: "김지훈",
      bookerHandle: "@jihoon_hcm",
      confirmationCode: "Y",
      visitRequest: "어깨 집중 요청 / Tập trung vai",
      therapist1Index: 0
    },
    {
      startTime: "12:00",
      actualEntryTime: "12:05",
      actualEndTime: "13:35",
      roomToken: "201",
      courseCode: "C" as const,
      customerIndex: 2,
      status: "VISIT_COMPLETE",
      paymentMethodCode: "BANK_TRANSFER",
      bookingChannelCode: "ZALO",
      bookerName: "Nguyễn Minh Tuấn",
      bookerHandle: "0934518820",
      confirmationCode: "Y",
      therapist1Index: 1
    },
    {
      startTime: "13:00",
      actualEntryTime: "13:02",
      actualEndTime: "14:32",
      roomToken: "301",
      courseCode: "C" as const,
      customerIndex: 1,
      status: "VISIT_COMPLETE",
      paymentMethodCode: "CARD",
      discountTypeCode: "WEEKLY_RETURN",
      bookingChannelCode: "TELEGRAM",
      bookerName: "박서준",
      bookerHandle: "@seojun_vn",
      confirmationCode: "Y",
      visitRequest: "따뜻한 오일 사용 / Dùng dầu ấm",
      therapist1Index: 0
    },
    {
      startTime: "13:30",
      actualEntryTime: "13:30",
      actualEndTime: "14:30",
      roomToken: "102",
      courseCode: "A" as const,
      customerIndex: null,
      customerMemo: "워크인 1",
      bookerName: "워크인 1",
      status: "VISIT_COMPLETE",
      paymentMethodCode: "CASH",
      bookingChannelCode: "WALK_IN",
      confirmationCode: "Y",
      therapist1Index: 2
    },
    // Cleaning (1)
    {
      startTime: "14:00",
      actualEntryTime: "14:05",
      actualEndTime: "15:05",
      roomToken: "202",
      courseCode: "A" as const,
      customerIndex: 4,
      status: "CLEANING",
      paymentMethodCode: "CARD",
      bookingChannelCode: "ZALO",
      bookerName: "Trần Thu Hà",
      bookerHandle: "thuha.q1",
      confirmationCode: "Y",
      therapist1Index: 3
    },
    // No-show (1)
    {
      startTime: "15:00",
      roomToken: "103",
      courseCode: "A" as const,
      customerIndex: 7,
      status: "NO_SHOW",
      bookingChannelCode: "WECHAT",
      bookerName: "Wang Wei",
      bookerHandle: "wx_wangwei88",
      confirmationCode: "N",
      therapist1Index: 4
    },
    // In-use (3) — staggered late enough so floor plan & TV stay vibrant throughout the day!
    {
      startTime: "17:00",
      actualEntryTime: "17:05",
      roomToken: "101",
      courseCode: "C" as const,
      customerIndex: 5,
      status: "IN_USE",
      paymentMethodCode: "CARD",
      bookingChannelCode: "WHATSAPP",
      bookerName: "Kenji Sato",
      bookerHandle: "+81-90-4431",
      confirmationCode: "Y",
      visitRequest: "Extra hot towel / 핫타월 추가",
      therapist1Index: 5
    },
    {
      startTime: "19:30",
      actualEntryTime: "19:32",
      roomToken: "401",
      courseCode: "D" as const,
      customerIndex: 3,
      status: "IN_USE",
      paymentMethodCode: "CASH",
      bookingChannelCode: "KAKAOTALK",
      bookerName: "이현우",
      bookerHandle: "@hyunwoo_golf",
      confirmationCode: "Y",
      visitRequest: "2:1 VIP 코스 · 허리 위주 강한 압",
      therapist1Index: 1,
      therapist2Index: 2
    },
    {
      startTime: "21:30",
      actualEntryTime: "21:30",
      roomToken: "301",
      courseCode: "C" as const,
      customerIndex: 6,
      status: "IN_USE",
      paymentMethodCode: null,
      bookingChannelCode: "TELEGRAM",
      bookerName: "최민석",
      bookerHandle: "@minseok_tg",
      confirmationCode: "N",
      visitRequest: "발 마사지 20분 이상 / Chăm sóc chân kỹ",
      therapist1Index: 0
    },
    // Reserved — Party of 2 (20:00)
    {
      startTime: "20:00",
      roomToken: "201",
      courseCode: "C" as const,
      customerIndex: 8,
      status: "RESERVED",
      bookingChannelCode: "PHONE",
      bookerName: "Lê Hoàng Nam",
      bookerHandle: "097-319-4402",
      confirmationCode: "N",
      partyId: partyGroupId,
      partyPosition: 1,
      visitRequest: "2인 일행 · 옆방 배정 희망 / Đi 2 người, xếp phòng gần nhau",
      therapist1Index: 6
    },
    {
      startTime: "20:00",
      roomToken: "202",
      courseCode: "A" as const,
      customerIndex: null,
      customerMemo: "Lê Hoàng Nam 일행 2",
      bookerName: "Lê Hoàng Nam",
      bookerHandle: "097-319-4402",
      status: "RESERVED",
      bookingChannelCode: "PHONE",
      confirmationCode: "N",
      partyId: partyGroupId,
      partyPosition: 2,
      therapist1Index: 7
    },
    // Reserved — Unassigned (미지명, 21:00)
    {
      startTime: "21:00",
      roomToken: null,
      courseCode: "C" as const,
      customerIndex: 9,
      status: "RESERVED",
      discountTypeCode: "BIRTHDAY",
      bookingChannelCode: "KAKAOTALK",
      bookerName: "정다은",
      bookerHandle: "@daeun_spa",
      confirmationCode: "N",
      visitRequest: "미지명 예약 · 생일 할인 적용 예정",
      therapist1Index: null
    },
    // Reserved — Upcoming 2:1 for 01 Linh + 02 Mai (23:30, ensures nextCallInMinutes is live!)
    {
      startTime: "23:30",
      roomToken: "402",
      courseCode: "D" as const,
      customerIndex: 0,
      status: "RESERVED",
      bookingChannelCode: "TELEGRAM",
      bookerName: "김지훈",
      bookerHandle: "@jihoon_hcm",
      confirmationCode: "N",
      visitRequest: "2:1 시그니처 · 아로마 라벤더 / Gói 2:1, tinh dầu oải hương",
      therapist1Index: 0,
      therapist2Index: 1
    },
    // Canceled (1)
    {
      startTime: "16:00",
      roomToken: null,
      courseCode: "A" as const,
      customerIndex: 4,
      status: "CANCELED",
      bookingChannelCode: "ZALO",
      bookerName: "Trần Thu Hà",
      bookerHandle: "thuha.q1",
      confirmationCode: "N",
      note: "일정 변경으로 당일 취소",
      therapist1Index: 8
    }
  ];

  for (const callSpec of todayCalls) {
    queueDemoCall({
      operatingMonthId: currentMonthRow.id,
      serviceDate: todayIso,
      ...callSpec
    });
  }

  // 10c. Upcoming days within currentMonth (for /therapist 7-day schedule)
  for (let offset = 1; offset <= 3; offset++) {
    const futureIso = addDaysToIsoDate(todayIso, offset);
    if (!futureIso.startsWith(currentMonth.monthKey)) continue;

    queueDemoCall({
      operatingMonthId: currentMonthRow.id,
      serviceDate: futureIso,
      startTime: offset === 1 ? "14:00" : "16:30",
      roomToken: offset === 1 ? "201" : "301",
      courseCode: offset === 1 ? "C" : "D",
      customerIndex: offset,
      status: "RESERVED",
      bookingChannelCode: offset === 1 ? "KAKAOTALK" : "ZALO",
      bookerName: DEMO_CUSTOMERS[offset].name,
      visitRequest: offset === 1 ? "어깨·등 집중 케어 요청" : "2:1 VIP 예약 · 02 Mai와 함께 배정",
      therapist1Index: 0,
      therapist2Index: offset === 1 ? null : 1
    });

    queueDemoCall({
      operatingMonthId: currentMonthRow.id,
      serviceDate: futureIso,
      startTime: "18:00",
      roomToken: "102",
      courseCode: "A",
      customerIndex: offset + 3,
      status: "RESERVED",
      bookingChannelCode: "TELEGRAM",
      therapist1Index: 2
    });
  }

  await prisma.serviceCall.createMany({ data: serviceCallBatch });
  await prisma.serviceCallAssignment.createMany({ data: assignmentBatch });
  const totalCalls = serviceCallBatch.length;

  // 11. Daily Expenses (Cashbook tab & Today Dashboard).
  const leadId = empByCode("OPS-LEAD-001").id;
  const counterDayId = empByCode("OPS-COUNTER-DAY-001").id;
  const expenseSeeds = [
    {
      date: todayIso,
      amount: 450000,
      description: "아로마 오일 · 일회용 시트 보충 / Mua tinh dầu & ga trải",
      method: "cash",
      handler: counterDayId,
      note: "영수증 카운터 보관"
    },
    {
      date: todayIso,
      amount: 220000,
      description: "고객 웰컴 허브티 · 생수 구매 / Trà thảo mộc & nước suối",
      method: "cash",
      handler: counterDayId,
      note: null
    },
    {
      date: todayIso,
      amount: 1200000,
      description: "타월 세탁 업체 정산 / Thanh toán giặt khăn",
      method: "bank",
      handler: leadId,
      note: "계좌 이체 완료"
    }
  ];
  if (todayDayNum >= 2) {
    const yesterdayIso = addDaysToIsoDate(todayIso, -1);
    expenseSeeds.push({
      date: yesterdayIso,
      amount: 680000,
      description: "객실 소모품 및 디퓨저 교체 / Vật tư phòng & tinh dầu xông",
      method: "cash",
      handler: counterDayId,
      note: null
    });
  }

  await prisma.dailyExpense.createMany({
    data: expenseSeeds.map((e) => ({
      operatingMonthId: currentMonthRow.id,
      expenseDate: toDateUtc(e.date),
      amount: e.amount,
      description: e.description,
      method: e.method,
      handledByEmployeeId: e.handler,
      note: e.note,
      isActive: true
    }))
  });

  // 12. Therapist Notices (1 unread all-staff notice + 1 read personal notice for 01 Linh).
  const therapistWithAccounts = [therapists[0], therapists[1], therapists[2]];

  const allStaffNotice = await prisma.therapistNotice.create({
    data: {
      authorAccountId: adminAccountId,
      targetType: "전체",
      targetEmployeeId: null,
      body: "[공지 / Thông báo] 이번 주 주말 단체 예약이 많습니다. 출근 시 매장 화면의 4자리 출근 코드로 직접 출퇴근을 찍어 주세요. / Cuối tuần này có nhiều đoàn khách đặt trước, các bạn nhớ chấm công trực tiếp bằng mã 4 số trên màn hình quầy nhé.",
      sentAt: new Date(now.getTime() - 2 * 60 * 60 * 1000)
    }
  });
  await prisma.therapistNoticeRecipient.createMany({
    data: therapistWithAccounts.map((t, idx) => ({
      noticeId: allStaffNotice.id,
      employeeId: t.id,
      // Leave unread for 01 Linh (idx 0) so the unread badge "1" appears on her 공지 tab!
      readAt: idx === 0 ? null : new Date(now.getTime() - 45 * 60 * 1000)
    }))
  });

  const personalNotice = await prisma.therapistNotice.create({
    data: {
      authorAccountId: adminAccountId,
      targetType: "특정",
      targetEmployeeId: therapists[0].id,
      body: "Linh님, 어제 VIP 고객님께서 어깨 케어에 매우 만족하셨다고 후기를 남겨주셨습니다. 오늘도 파이팅하세요! / Cảm ơn Linh, khách VIP hôm qua rất hài lòng với bài massage vai.",
      sentAt: new Date(now.getTime() - 20 * 60 * 60 * 1000)
    }
  });
  await prisma.therapistNoticeRecipient.create({
    data: {
      noticeId: personalNotice.id,
      employeeId: therapists[0].id,
      readAt: new Date(now.getTime() - 18 * 60 * 60 * 1000)
    }
  });

  // 13. Therapist Requests (1 pending correction for admin inbox + 1 approved special day-off for 01 Linh's calendar).
  const requestTargetYesterday = todayDayNum >= 2 ? addDaysToIsoDate(todayIso, -1) : todayIso;
  await prisma.therapistRequest.create({
    data: {
      employeeId: therapists[1].id, // 02 Mai
      kind: "정정",
      targetDate: toDateUtc(requestTargetYesterday),
      requestedCheckInTime: "12:00",
      requestedCheckOutTime: "22:30",
      reason: "퇴근할 때 바빠서 출근 코드를 못 찍고 나갔습니다. / Quên chấm công ra ca tối qua.",
      status: "대기",
      resolvedByAccountId: null,
      resolvedAt: null
    }
  });

  await prisma.therapistRequest.create({
    data: {
      employeeId: therapists[0].id, // 01 Linh
      kind: "소중한날 휴가",
      targetDate: toDateUtc(linhSpecialDayOff1),
      requestedCheckInTime: null,
      requestedCheckOutTime: null,
      reason: "소중한날 휴가 등록 (데모 샘플)",
      status: "승인",
      resolvedByAccountId: adminAccountId,
      resolvedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000)
    }
  });

  await prisma.therapistRequest.create({
    data: {
      employeeId: therapists[0].id,
      kind: "소중한날 휴가",
      targetDate: toDateUtc(linhSpecialDayOff2),
      requestedCheckInTime: null,
      requestedCheckOutTime: null,
      reason: "소중한날 휴가 등록 (데모 샘플)",
      status: "승인",
      resolvedByAccountId: adminAccountId,
      resolvedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000)
    }
  });

  // 14. Therapist Internal Memos (manager-only, hidden from therapist portal).
  await prisma.therapistInternalMemo.createMany({
    data: [
      {
        employeeId: therapists[0].id,
        authorAccountId: adminAccountId,
        body: "한국어 기본 응대 가능 · VIP 단골 지명률 1위. 2:1 코스 호흡 좋음."
      },
      {
        employeeId: therapists[1].id,
        authorAccountId: adminAccountId,
        body: "강압 마사지 전문 · 주말 야간 근무 가능."
      }
    ]
  });

  // 15. Initial Audit Log entry so /audit isn't empty on first visit.
  await prisma.auditLog.create({
    data: {
      actorId: adminAccountId,
      action: "demo.sandbox_initialized",
      targetType: "operating_month",
      targetId: currentMonthRow.id,
      beforeValue: undefined,
      afterValue: {
        monthKey: currentMonth.monthKey,
        today: todayIso
      },
      reason: "데모 가상 데이터 자동 초기화"
    }
  });

  return {
    today: todayIso,
    currentMonthKey: currentMonth.monthKey,
    previousMonthKey: prevMonth.monthKey,
    employees: allEmployees.length,
    accounts: demoAccountSpecs.length,
    customers: customers.length,
    calls: totalCalls,
    expenses: expenseSeeds.length,
    notices: 2,
    requests: 3
  };
}
