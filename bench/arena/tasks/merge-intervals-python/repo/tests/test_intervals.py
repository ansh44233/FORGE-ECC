import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from intervals import merge_intervals  # noqa: E402


class MergeIntervalsTest(unittest.TestCase):
    def test_overlapping(self):
        self.assertEqual(merge_intervals([[1, 3], [2, 6], [8, 10]]), [[1, 6], [8, 10]])

    def test_touching(self):
        self.assertEqual(merge_intervals([[1, 4], [4, 5]]), [[1, 5]])

    def test_contained(self):
        self.assertEqual(merge_intervals([[1, 10], [2, 3], [4, 5]]), [[1, 10]])

    def test_unsorted(self):
        self.assertEqual(merge_intervals([[5, 6], [1, 2], [2, 3]]), [[1, 3], [5, 6]])

    def test_does_not_mutate(self):
        data = [[3, 4], [1, 2]]
        merge_intervals(data)
        self.assertEqual(data, [[3, 4], [1, 2]])

    def test_empty(self):
        self.assertEqual(merge_intervals([]), [])


if __name__ == "__main__":
    unittest.main()
