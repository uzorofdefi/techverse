
"use client";

import { motion } from "framer-motion";
import { Activity, Flame, CalendarDays } from "lucide-react";

interface ContributionDay {
  date: string;
  contributionCount: number;
}

interface ActivityProps {
  year: number;
  weeks: {
    contributionDays: ContributionDay[];
  }[];
}

export default function ActivityVisual({
  year,
  weeks,
}: ActivityProps) {
  const days = weeks
    .flatMap((week) => week.contributionDays)
    .filter((day) => day.date.startsWith(`${year}-`))
    .sort((a, b) => a.date.localeCompare(b.date));

  const total = days.reduce(
    (sum, day) => sum + day.contributionCount,
    0
  );

  const activeDays = days.filter(
    (day) => day.contributionCount > 0
  ).length;

  let longestStreak = 0;
  let currentStreak = 0;
  let previousDate: number | null = null;

  days.forEach((day) => {
    const date = Date.parse(day.date);

    if (day.contributionCount > 0) {
      currentStreak =
        previousDate !== null &&
        date - previousDate === 86400000
          ? currentStreak + 1
          : 1;

      longestStreak = Math.max(
        longestStreak,
        currentStreak
      );
    } else {
      currentStreak = 0;
    }

    previousDate = date;
  });

  const months = Array.from(
    { length: 12 },
    (_, index) => ({
      name: new Date(year, index, 1).toLocaleString(
        "en",
        { month: "short" }
      ),
      total: days
        .filter(
          (day) =>
            Number(day.date.slice(5, 7)) === index + 1
        )
        .reduce(
          (sum, day) => sum + day.contributionCount,
          0
        ),
    })
  );

  const maximum = Math.max(
    1,
    ...months.map((month) => month.total)
  );

  function getColor(count: number) {
    if (count === 0) return "#211b32";
    if (count <= 2) return "#4c2889";
    if (count <= 5) return "#7c3aed";
    if (count <= 9) return "#a78bfa";
    return "#ddd6fe";
  }

  const stats = [
    {
      label: "Contributions",
      value: total,
      icon: Activity,
    },
    {
      label: "Active days",
      value: activeDays,
      icon: CalendarDays,
    },
    {
      label: "Longest streak",
      value: `${longestStreak} days`,
      icon: Flame,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">

      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.2 }}
            className="rounded-2xl border border-violet-400/10 bg-violet-500/5 p-4 md:p-6"
          >
            <stat.icon
              size={22}
              className="mx-auto mb-3 text-violet-400"
            />

            <p className="text-2xl font-bold text-violet-200 md:text-4xl">
              {stat.value}
            </p>

            <p className="mt-2 text-xs text-slate-400">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">

        <p className="mb-5 text-left text-xs tracking-widest text-violet-300">
          CONTRIBUTION FOOTPRINT
        </p>

        <div className="overflow-x-auto pb-3">
          <div className="flex min-w-max gap-1">

            {weeks.map((week, weekIndex) => (
              <div
                key={weekIndex}
                className="grid grid-rows-7 gap-1"
              >
                {Array.from({ length: 7 }, (_, weekday) => {
                  const day = week.contributionDays.find(
                    (item) =>
                      new Date(
                        `${item.date}T00:00:00Z`
                      ).getUTCDay() === weekday
                  );

                  const valid =
                    day?.date.startsWith(`${year}-`);

                  return (
                    <motion.div
                      key={weekday}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        delay: weekIndex * 0.025,
                      }}
                      title={
                        valid && day
                          ? `${day.date}: ${day.contributionCount} contributions`
                          : "Outside recorded period"
                      }
                      className="h-3 w-3 rounded-sm md:h-3.5 md:w-3.5"
                      style={{
                        backgroundColor:
                          valid && day
                            ? getColor(day.contributionCount)
                            : "transparent",
                      }}
                    />
                  );
                })}
              </div>
            ))}

          </div>
        </div>

        <div className="mt-3 flex items-center justify-end gap-2 text-xs text-slate-400">
          Less

          {[0, 2, 5, 9, 10].map((count) => (
            <span
              key={count}
              className="h-3 w-3 rounded-sm"
              style={{
                backgroundColor: getColor(count),
              }}
            />
          ))}

          More
        </div>

      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">

        <p className="mb-6 text-left text-xs tracking-widest text-violet-300">
          MONTHLY ACTIVITY
        </p>

        <div className="flex h-40 items-end gap-2 md:gap-4">

          {months.map((month, index) => (
            <div
              key={month.name}
              className="flex h-full min-w-0 flex-1 flex-col justify-end"
            >
              <p className="mb-2 text-xs text-violet-200">
                {month.total}
              </p>

              <motion.div
                initial={{ height: 0 }}
                animate={{
                  height: `${Math.max(
                    1,
                    (month.total / maximum) * 75
                  )}%`,
                }}
                transition={{
                  duration: 1,
                  delay: index * 0.08,
                }}
                className="rounded-t-md bg-linear-to-t from-violet-800 to-violet-300"
              />

              <p className="mt-3 text-[9px] text-slate-400 md:text-xs">
                {month.name}
              </p>
            </div>
          ))}

        </div>
      </div>

      <p className="text-xs text-slate-500">
        Based on recorded GitHub contributions.
        Current-year activity may be incomplete.
      </p>

    </div>
  );
}
