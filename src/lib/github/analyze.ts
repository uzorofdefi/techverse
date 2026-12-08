
interface ContributionDay {
  date: string;
  contributionCount: number;
}

export function analyzeActivity(days: ContributionDay[]) {
  const sorted = [...days].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const monthlyActivity = Array(12).fill(0) as number[];

  let longestStreak = 0;
  let currentStreak = 0;
  let activeDays = 0;
  let totalContributions = 0;
  let previousDate: string | null = null;

  for (const day of sorted) {
    const month = Number(day.date.slice(5, 7)) - 1;

    monthlyActivity[month] += day.contributionCount;
    totalContributions += day.contributionCount;

    if (day.contributionCount > 0) {
      activeDays++;

      const consecutive =
        previousDate !== null &&
        Date.parse(day.date) - Date.parse(previousDate)
          === 86400000;

      currentStreak = consecutive
        ? currentStreak + 1
        : 1;

      longestStreak = Math.max(
        longestStreak,
        currentStreak
      );
    } else {
      currentStreak = 0;
    }

    previousDate = day.date;
  }

  const months = [
    "January", "February", "March",
    "April", "May", "June",
    "July", "August", "September",
    "October", "November", "December"
  ];

  const highestActivity = Math.max(...monthlyActivity);

  const active = sorted.filter(
    day => day.contributionCount > 0
  );

  return {
    totalContributions,
    activeDays,
    longestStreak,

    mostActiveMonth:
      highestActivity > 0
        ? months[monthlyActivity.indexOf(highestActivity)]
        : null,

    firstContribution: active[0]?.date ?? null,

    latestContribution:
      active[active.length - 1]?.date ?? null,

    monthlyActivity: months.map((month, index) => ({
      month,
      contributions: monthlyActivity[index]
    }))
  };
}
