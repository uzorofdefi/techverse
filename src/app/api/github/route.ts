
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

  try {
    const data = await githubGraphQL<{
      user: Record<string, unknown> | null;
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

    return NextResponse.json({
      success: true,
      year,
      from,
      to,
      coverage: "Publicly accessible GitHub activity",
      developer: data.user,
    });
  } catch (error) {
    console.error("GitHub API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve GitHub data." },
      { status: 502 }
    );
  }
}
