export const GET_DEVELOPER_PROFILE = `
  query DeveloperProfile(
    $username: String!
    $from: DateTime!
    $to: DateTime!
  ) {
    user(login: $username) {
      databaseId
      login
      name
      avatarUrl
      bio
      createdAt
      url

      followers {
        totalCount
      }

      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalPullRequestReviewContributions
        totalRepositoryContributions

        contributionCalendar {
          totalContributions

          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }

        commitContributionsByRepository(maxRepositories: 100) {
          repository {
            name
            nameWithOwner
            description
            url
            createdAt
            stargazerCount
            forkCount

            primaryLanguage {
              name
              color
            }
          }

          contributions {
            totalCount
          }
        }
      }
    }
  }
`;