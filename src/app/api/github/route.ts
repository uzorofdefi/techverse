import { checkRateLimit } from "@/lib/database/rate-limit";
import { getVisitorIdentifier } from "@/lib/database/visitor";
import {
  saveDeveloper,
  type GitHubDeveloper,
} from "@/lib/database/developers";

import { NextRequest, NextResponse } from "next/server";
import { githubGraphQL } from "@/lib/github/client";
import { GET_DEVELOPER_PROFILE } from "@/lib/github/queries";

export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams
    .get("username")
    ?.trim();

  const currentYear = new Date().getUTCFullYear();

  const year = Number(
    request.nextUrl.searchParams.get("year") || currentYear
  );

  if (
    !username ||
    !/^[a-zA-Z0-9-]{1,39}$/.test(username)
  ) {
    return NextResponse.json(
      { error: "Enter a valid GitHub username." },
      { status: 400 }
    );
  }

  if (
    !Number.isInteger(year) ||
    year < 2008 ||
    year > currentYear
  ) {
    return NextResponse.json(
      { error: "Invalid year." },
      { status: 400 }
    );
  }

  const from = `${year}-01-01T00:00:00Z`;

  const to =
    year === currentYear
      ? new Date().toISOString()
      : `${year}-12-31T23:59:59Z`;
const allowed = await checkRateLimit(
  "github",
  getVisitorIdentifier(request),
  15,
  60
);

if (!allowed) {
  return NextResponse.json(
    { error: "Too many requests. Please try again shortly." },
    {
      status: 429,
      headers: { "Retry-After": "60" },
    }
  );
}
  try {
    const data = await githubGraphQL<{
    user: (GitHubDeveloper & {
  contributionsCollection: GitHubContributions;
}) | null;
    }>(GET_DEVELOPER_PROFILE, {
      username,
      from,
      to,
    });

    if (!data.user) {
      return NextResponse.json(
        { error: "GitHub user not found." },
        { status: 404 }
      );
    }

   const savedDeveloper = await saveDeveloper(data.user);

const savedStats = await saveDeveloperStats(
  String(savedDeveloper.id),
  year,
  data.user.contributionsCollection
);

return NextResponse.json({
  success: true,
  year,
  from,
  to,
  coverage: "Publicly accessible GitHub activity",
  developer: data.user,
  database: {
    saved: true,
    developerId: savedDeveloper.id,
    statsId: savedStats.id,
  },
});

  } catch (error) {
    console.error("GitHub API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve GitHub data." },
      { status: 502 }
    );
  }
}
import {
  saveDeveloperStats,
  type GitHubContributions,
} from "@/lib/database/stats";