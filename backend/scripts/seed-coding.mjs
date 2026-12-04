import { connectDB } from '../src/config/db.js';
import CodingProblem from '../src/models/CodingProblem.model.js';
import mongoose from 'mongoose';

const starterCode = {
  python: 'import sys\n\ndef solve():\n    # Read input from stdin and print the required output.\n    data = sys.stdin.read().split()\n    # TODO: implement the solution\n\nif __name__ == "__main__":\n    solve()\n',
  javascript: 'const fs = require("fs");\nconst data = fs.readFileSync(0, "utf8").trim().split(/\\s+/);\n// TODO: implement the solution and print the required output\n',
  java: 'import java.io.*;\nimport java.util.*;\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    Scanner in = new Scanner(System.in);\n    // TODO: read input, solve the problem, and print the required output\n  }\n}\n',
  cpp: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  ios::sync_with_stdio(false);\n  cin.tie(nullptr);\n  // TODO: read input, solve the problem, and print the required output\n  return 0;\n}\n',
};

const problems = [
  {
    slug: 'two-sum', title: 'Two Sum', difficulty: 'easy', topics: ['arrays', 'hashing'],
    statement: 'Given n integers followed by a target, print the zero-based indices of two distinct values whose sum equals the target. A solution is guaranteed. Print the smaller index first. Input: n, then n integers, then target. Output: two indices separated by one space.',
    constraints: ['2 <= n <= 100000', 'Each value and target fits a signed 32-bit integer', 'Exactly one pair is correct'],
    publicTestCases: [
      { input: '4\n2 7 11 15\n9\n', expectedOutput: '0 1\n' },
      { input: '5\n3 2 4 8 5\n9\n', expectedOutput: '2 4\n' },
    ],
    hiddenTestCases: [
      { input: '4\n3 3 1 8\n6\n', expectedOutput: '0 1\n' },
      { input: '6\n-4 10 2 7 0 3\n6\n', expectedOutput: '0 1\n' },
    ],
  },
  {
    slug: 'reverse-string', title: 'Reverse a String', difficulty: 'easy', topics: ['strings'],
    statement: 'Read one line containing a string and print its characters in reverse order. The input contains no spaces and has at least one character.',
    constraints: ['1 <= string length <= 100000', 'Input contains printable non-space characters'],
    publicTestCases: [
      { input: 'placement\n', expectedOutput: 'tnemecalp\n' },
      { input: 'a\n', expectedOutput: 'a\n' },
    ],
    hiddenTestCases: [
      { input: 'level\n', expectedOutput: 'level\n' },
      { input: 'abcdef\n', expectedOutput: 'fedcba\n' },
    ],
  },
  {
    slug: 'contains-duplicate', title: 'Contains Duplicate', difficulty: 'easy', topics: ['arrays', 'hashing'],
    statement: 'Read n and then n integers. Print YES if any value occurs at least twice; otherwise print NO.',
    constraints: ['1 <= n <= 100000', 'Each value fits a signed 32-bit integer'],
    publicTestCases: [
      { input: '5\n1 2 3 1 5\n', expectedOutput: 'YES\n' },
      { input: '4\n8 3 6 1\n', expectedOutput: 'NO\n' },
    ],
    hiddenTestCases: [
      { input: '1\n-7\n', expectedOutput: 'NO\n' },
      { input: '6\n0 -2 4 9 -2 1\n', expectedOutput: 'YES\n' },
    ],
  },
  {
    slug: 'valid-palindrome', title: 'Valid Palindrome', difficulty: 'easy', topics: ['strings', 'two pointers'],
    statement: 'A string is a palindrome when, after ignoring characters that are not English letters or digits and ignoring letter case, it reads the same forward and backward. Read one line and print YES or NO.',
    constraints: ['1 <= input line length <= 100000', 'Input line contains printable ASCII characters'],
    publicTestCases: [
      { input: 'A man, a plan, a canal: Panama\n', expectedOutput: 'YES\n' },
      { input: 'race a car\n', expectedOutput: 'NO\n' },
    ],
    hiddenTestCases: [
      { input: '.,\n', expectedOutput: 'YES\n' },
      { input: 'No lemon, no melon!\n', expectedOutput: 'YES\n' },
    ],
  },
  {
    slug: 'maximum-subarray', title: 'Maximum Subarray Sum', difficulty: 'medium', topics: ['arrays', 'dynamic programming'],
    statement: 'Given n integers, find the largest sum of any non-empty contiguous subarray. Print that sum.',
    constraints: ['1 <= n <= 200000', 'Each value is between -10000 and 10000'],
    publicTestCases: [
      { input: '9\n-2 1 -3 4 -1 2 1 -5 4\n', expectedOutput: '6\n' },
      { input: '5\n5 4 -1 7 8\n', expectedOutput: '23\n' },
    ],
    hiddenTestCases: [
      { input: '4\n-8 -3 -6 -2\n', expectedOutput: '-2\n' },
      { input: '1\n0\n', expectedOutput: '0\n' },
    ],
  },
  {
    slug: 'merge-sorted-arrays', title: 'Merge Two Sorted Arrays', difficulty: 'medium', topics: ['arrays', 'two pointers'],
    statement: 'Read n and m, then a sorted array of n integers and a sorted array of m integers. Print all values in non-decreasing order, separated by spaces. Print a blank line if both arrays are empty.',
    constraints: ['0 <= n, m <= 100000', 'Each input array is sorted in non-decreasing order', 'Values fit a signed 32-bit integer'],
    publicTestCases: [
      { input: '3 3\n1 4 7\n2 3 8\n', expectedOutput: '1 2 3 4 7 8\n' },
      { input: '2 4\n1 9\n2 3 4 10\n', expectedOutput: '1 2 3 4 9 10\n' },
    ],
    hiddenTestCases: [
      { input: '0 3\n\n-2 0 5\n', expectedOutput: '-2 0 5\n' },
      { input: '3 0\n1 1 2\n\n', expectedOutput: '1 1 2\n' },
    ],
  },
].map((problem) => ({ ...problem, starterCode }));

try {
  await connectDB();
  for (const problem of problems) {
    await CodingProblem.updateOne({ slug: problem.slug }, { $set: problem }, { upsert: true, runValidators: true });
  }
  console.log(`Seeded or updated ${problems.length} coding problems; no records were deleted.`);
} finally {
  await mongoose.disconnect();
}
