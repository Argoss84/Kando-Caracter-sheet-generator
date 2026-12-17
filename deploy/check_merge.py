"""Check the pull requests returned by gh api --paginate --slurp for a main commit."""

import json
import os
import sys


def is_main_merge(pages, repository, sha):
    return any(
        pr["merged_at"]
        and pr["base"]["repo"]["full_name"] == repository
        and pr["base"]["ref"] == "main"
        and pr["merge_commit_sha"] == sha
        for page in pages
        for pr in page
    )


if __name__ == "__main__":
    merged = is_main_merge(
        json.load(sys.stdin), os.environ["GITHUB_REPOSITORY"], os.environ["GITHUB_SHA"]
    )
    if not merged:
        print("Aucune fusion correspondante sur main. Publication ignorée.", file=sys.stderr)
    print(f"merged={str(merged).lower()}")
