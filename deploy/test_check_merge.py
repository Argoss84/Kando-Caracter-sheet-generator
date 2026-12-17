"""Offline checks for the GitHub merge gate."""

import unittest

if __package__:
    from .check_merge import is_main_merge
else:
    from check_merge import is_main_merge


class MergeTests(unittest.TestCase):
    repository = "owner/project"
    sha = "a" * 40
    base = {"ref": "main", "repo": {"full_name": repository}}
    merged = {"merged_at": "2026-12-17T15:20:49Z", "base": base, "merge_commit_sha": sha}

    def test_exact_merge_on_any_page_including_from_a_fork(self):
        fork = {**self.merged, "head": {"repo": {"full_name": "other/project"}}}
        pages = [[dict(self.merged, merged_at=None)], [fork]]
        self.assertTrue(is_main_merge(pages, self.repository, self.sha))

    def test_direct_push_or_unrelated_merge_cannot_publish(self):
        for page in (
            [],
            [dict(self.merged, merged_at=None)],
            [dict(self.merged, merge_commit_sha="b" * 40)],
            [dict(self.merged, base=dict(self.base, ref="other"))],
            [dict(self.merged, base=dict(self.base, repo={"full_name": "other/project"}))],
        ):
            with self.subTest(page=page):
                self.assertFalse(is_main_merge([page], self.repository, self.sha))
