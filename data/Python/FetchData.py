
import os
import re
import json
import base64
import time
from datetime import datetime, timezone
from urllib.parse import urlparse

import requests
# ============================================================
# Below is the complete Python script to fetch all public repositories from your GitHub account, read their README files, collect technologies and images, identify first and last commit dates, and generate portfolio_projects.json in your required portfolio format.

# It also includes GitHub API authentication to avoid the low unauthenticated rate limit.
# ============================================================
# CONFIGURATION
# ============================================================

# https://github.com/settings/tokens?
# Create a token here:
# GitHub Personal Access TokensFor public repositories, a fine-grained token with read-only access to public repository metadata and contents is sufficient. Alternatively, a classic token can be generated without selecting scopes for public repositories.

# Do not share your token or commit it to GitHub.

USERNAME = "YourGithubUsername"  # Replace with your GitHub username.

# Recommended: Set GITHUB_TOKEN as an environment variable.
# Do not paste your token into a file that you commit to GitHub.
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "") #Create a personal access token on GitHub and set it as an environment variable for better rate limits.

OUTPUT_FILE = "portfolio_projects.json"

API_BASE = "https://api.github.com"

session = requests.Session()

session.headers.update({
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Portfolio-Repository-Fetcher"
})

if GITHUB_TOKEN:
    session.headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"


# ============================================================
# GITHUB API HELPER
# ============================================================

def github_get(url, params=None, raw=False):
    headers = {}

    if raw:
        headers["Accept"] = "application/vnd.github.raw+json"

    response = session.get(
        url,
        params=params,
        headers=headers,
        timeout=30
    )

    if response.status_code in (403, 429):
        remaining = response.headers.get("X-RateLimit-Remaining")
        reset = response.headers.get("X-RateLimit-Reset")

        details = response.text[:500]

        if reset:
            reset_time = datetime.fromtimestamp(
                int(reset),
                tz=timezone.utc
            ).astimezone().strftime("%Y-%m-%d %H:%M:%S %Z")

            details += f"\nRate limit resets at: {reset_time}"

        raise Exception(
            f"GitHub API error: {response.status_code}"
            f"\nRemaining requests: {remaining}"
            f"\nDetails: {details}"
        )

    if response.status_code in (404, 409):
        return None

    response.raise_for_status()

    return response


# ============================================================
# FETCH ALL REPOSITORIES
# ============================================================

def fetch_all_repositories():
    repositories = []

    page = 1

    while True:
        print(f"Fetching repository page {page}...")

        response = github_get(
            f"{API_BASE}/users/{USERNAME}/repos",
            params={
                "type": "owner",
                "per_page": 100,
                "page": page,
                "sort": "updated",
                "direction": "desc"
            }
        )

        if response is None:
            break

        data = response.json()

        if not data:
            break

        repositories.extend(data)

        if len(data) < 100:
            break

        page += 1

    print(f"\nTotal repositories found: {len(repositories)}")

    return repositories


# ============================================================
# FETCH README
# ============================================================

def fetch_readme(repo):
    owner = repo["owner"]["login"]
    name = repo["name"]

    url = f"{API_BASE}/repos/{owner}/{name}/readme"

    response = github_get(url, raw=True)

    if response is None:
        return ""

    # The API may return the raw README or JSON metadata.
    content_type = response.headers.get("Content-Type", "")

    if "application/json" in content_type:
        data = response.json()

        if data.get("content"):
            try:
                return base64.b64decode(
                    data["content"]
                ).decode("utf-8", errors="replace")
            except Exception:
                return ""

    return response.text


# ============================================================
# FETCH PROGRAMMING LANGUAGES
# ============================================================

def fetch_languages(repo):
    owner = repo["owner"]["login"]
    name = repo["name"]

    response = github_get(
        f"{API_BASE}/repos/{owner}/{name}/languages"
    )

    if response is None:
        return []

    languages = response.json()

    return sorted(
        languages.keys(),
        key=lambda item: languages[item],
        reverse=True
    )


# ============================================================
# EXTRACT README DESCRIPTION
# ============================================================

def clean_markdown(text):
    if not text:
        return ""

    text = re.sub(r"!\[.*?\]\(.*?\)", "", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"[*_~#]", "", text)
    text = re.sub(r"\s+", " ", text)

    return text.strip()


def extract_readme_description(readme):
    if not readme:
        return ""

    lines = readme.splitlines()

    ignored_headings = {
        "installation",
        "getting started",
        "usage",
        "requirements",
        "contributing",
        "license",
        "screenshots",
        "features",
        "tech stack",
        "technologies",
        "technologies used",
        "built with",
        "contents",
        "table of contents"
    }

    # Prefer the first meaningful paragraph after a heading.
    for index, line in enumerate(lines):
        heading = re.match(r"^\s{0,3}#{1,6}\s+(.+)", line)

        if heading:
            heading_text = clean_markdown(
                heading.group(1)
            ).lower()

            if heading_text in ignored_headings:
                continue

            for next_line in lines[index + 1:]:
                candidate = next_line.strip()

                if not candidate:
                    continue

                if candidate.startswith("#"):
                    break

                if candidate.startswith(("```", "![", "<img")):
                    continue

                if candidate.startswith(("-", "*", "|")):
                    continue

                description = clean_markdown(candidate)

                if len(description) > 30:
                    return description[:1000]

    # Fallback: first meaningful paragraph.
    for line in lines:
        candidate = line.strip()

        if not candidate:
            continue

        if candidate.startswith(("#", "![", "<img", "```", "-", "*")):
            continue

        description = clean_markdown(candidate)

        if len(description) > 30:
            return description[:1000]

    return ""


# ============================================================
# EXTRACT README TECHNOLOGIES
# ============================================================

def extract_readme_technologies(readme):
    if not readme:
        return []

    technologies = set()

    patterns = [
        r"(?im)^#{1,6}\s*(?:tech stack|technologies used|technologies|built with|tools used)\s*$"
    ]

    lines = readme.splitlines()

    for pattern in patterns:
        matches = list(re.finditer(pattern, readme))

        for match in matches:
            start_line = readme[:match.start()].count("\n") + 1

            for line in lines[start_line:start_line + 15]:
                if re.match(r"^\s*#{1,6}\s+", line):
                    break

                cleaned = clean_markdown(line)

                if not cleaned:
                    continue

                parts = re.split(r"[,|•;]", cleaned)

                for part in parts:
                    value = part.strip(" -*\t")

                    if 1 <= len(value) <= 40:
                        technologies.add(value)

    return sorted(technologies)


# ============================================================
# EXTRACT README IMAGES
# ============================================================

def extract_readme_images(readme, repo):
    if not readme:
        return []

    owner = repo["owner"]["login"]
    name = repo["name"]
    branch = repo.get("default_branch") or "main"

    images = []

    # Markdown images.
    markdown_pattern = (
        r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)'
    )

    for alt, image_url in re.findall(markdown_pattern, readme):
        image_url = image_url.strip()

        if image_url.startswith("http://") or image_url.startswith("https://"):
            final_url = image_url

        elif image_url.startswith("data:"):
            continue

        else:
            image_url = image_url.lstrip("./")

            final_url = (
                f"https://raw.githubusercontent.com/"
                f"{owner}/{name}/{branch}/{image_url}"
            )

        images.append({
            "url": final_url,
            "alt": alt.strip()
        })

    # HTML images.
    html_pattern = r'<img[^>]+src=["\']([^"\']+)["\'][^>]*>'

    for image_url in re.findall(
        html_pattern,
        readme,
        flags=re.IGNORECASE
    ):
        image_url = image_url.strip()

        if image_url.startswith(("http://", "https://")):
            final_url = image_url
        elif image_url.startswith("data:"):
            continue
        else:
            image_url = image_url.lstrip("./")

            final_url = (
                f"https://raw.githubusercontent.com/"
                f"{owner}/{name}/{branch}/{image_url}"
            )

        images.append({
            "url": final_url,
            "alt": ""
        })

    # Remove duplicate URLs while preserving order.
    unique_images = []
    seen = set()

    for image in images:
        if image["url"] not in seen:
            seen.add(image["url"])
            unique_images.append(image)

    return unique_images


# ============================================================
# FETCH FIRST AND LAST COMMIT DATES
# ============================================================

def fetch_commit_dates(repo):
    owner = repo["owner"]["login"]
    name = repo["name"]

    url = f"{API_BASE}/repos/{owner}/{name}/commits"

    params = {
        "per_page": 1,
        "page": 1
    }

    response = github_get(url, params=params)

    if response is None:
        return None, None

    first_page_data = response.json()

    if not first_page_data:
        return None, None

    first_page_link = response.links.get("last", {}).get("url")

    last_page = 1

    if first_page_link:
        parsed = urlparse(first_page_link)

        from urllib.parse import parse_qs

        query = parse_qs(parsed.query)

        if query.get("page"):
            last_page = int(query["page"][0])

    # The first chronological commit is usually the last page
    # of this newest-first API listing.
    last_response = github_get(
        url,
        params={
            "per_page": 1,
            "page": last_page
        }
    )

    if last_response is None:
        return None, None

    oldest_commits = last_response.json()

    if not oldest_commits:
        return None, None

    newest_date = first_page_data[0]["commit"]["committer"]["date"]
    oldest_date = oldest_commits[0]["commit"]["committer"]["date"]

    start_date = datetime.fromisoformat(
        oldest_date.replace("Z", "+00:00")
    ).strftime("%Y-%m")

    end_date = datetime.fromisoformat(
        newest_date.replace("Z", "+00:00")
    ).strftime("%Y-%m")

    return start_date, end_date


# ============================================================
# CREATE PROJECT JSON
# ============================================================

def create_project(repo, index):
    print(f"\nProcessing: {repo['name']}")

    readme = fetch_readme(repo)

    languages = fetch_languages(repo)

    readme_technologies = extract_readme_technologies(readme)

    technologies = list(dict.fromkeys(
        languages + readme_technologies
    ))

    images = extract_readme_images(readme, repo)

    readme_description = extract_readme_description(readme)

    github_description = repo.get("description") or ""

    short_description = (
        github_description
        or readme_description
        or None
    )

    description = (
        readme_description
        or github_description
        or None
    )

    start_date, end_date = fetch_commit_dates(repo)

    owner = repo["owner"]["login"]
    name = repo["name"]

    homepage = repo.get("homepage") or None

    project = {
        "id": f"project-{index:03d}",

        "isSample": False,

        "title": repo["name"],

        "shortDescription": short_description,

        "description": description,

        "categoryId": None,

        "coverImage": (
            images[0]["url"] if images else ""
        ),

        "imageAlt": (
            images[0]["alt"] if images else ""
        ),

        "gallery": [
            image["url"] for image in images[1:]
        ],

        "technologies": technologies,

        "relatedSkillIds": [],

        "role": None,

        "contributions": [],

        "links": {
            "github": repo["html_url"],
            "live": homepage,
            "documentation": (
                f"https://github.com/{owner}/{name}#readme"
                if readme else None
            )
        },

        "status": (
            "archived" if repo.get("archived") else None
        ),

        "featured": False,

        "startDate": start_date,

        "endDate": end_date,

        "order": index,

        "enabled": True
    }

    return project


# ============================================================
# MAIN
# ============================================================

def main():
    print("=" * 60)
    print("GITHUB PORTFOLIO DATA FETCHER")
    print("=" * 60)

    if not GITHUB_TOKEN:
        print(
            "\nWARNING: No GitHub token found. "
            "Unauthenticated API limits may be reached."
        )

    repositories = fetch_all_repositories()

    projects = []

    for index, repo in enumerate(repositories, start=1):
        try:
            project = create_project(repo, index)

            projects.append(project)

            # Small delay to avoid sending requests too quickly.
            time.sleep(0.2)

        except requests.RequestException as error:
            print(f"Request error for {repo['name']}: {error}")

        except Exception as error:
            print(f"Error processing {repo['name']}: {error}")

    with open(
        OUTPUT_FILE,
        "w",
        encoding="utf-8"
    ) as file:
        json.dump(
            projects,
            file,
            indent=2,
            ensure_ascii=False
        )

    print("\n" + "=" * 60)
    print("FETCH COMPLETED")
    print("=" * 60)

    print(f"Total repositories: {len(repositories)}")
    print(f"Projects generated: {len(projects)}")
    print(f"Output file: {os.path.abspath(OUTPUT_FILE)}")


if __name__ == "__main__":
    main()




"""

Important notes
Commit dates: startDate is the oldest commit date and endDate is the newest commit date. These represent repository commit history, not necessarily when you personally started or finished the project.

Technologies: GitHub language statistics identify programming languages, not every framework or library. Additional technologies are extracted from README sections.

Images: README images are collected, but they are not automatically verified as suitable portfolio cover images.

Missing information: Unknown values remain null, [], or DIL1 rather than being invented.

Role and contributions: These remain empty because GitHub repository metadata alone cannot reliably establish your personal responsibilities.

One recommendation: Before importing the generated JSON into your portfolio, review role, contributions, categoryId, coverImage, and status manually. These fields need more context than GitHub can reliably provide.
"""