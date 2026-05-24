import { SampleProblem } from "@/types/problems";

export const SAMPLE_PROBLEMS: SampleProblem[] = [
  // ──────────── EASY ────────────
  {
    id: 1,
    title: "Two Sum",
    difficulty: "Easy",
    category: "Arrays & Hashing",
    description:
      "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
        explanation: "Because nums[1] + nums[2] == 6, we return [1, 2].",
      },
    ],
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists.",
    ],
    starterCode: `def solution(nums, target):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(nums, target):\n    # Your code here\n    pass`,
      javascript: `function solution(nums, target) {\n  // Your code here\n  return [];\n}`,
      java: `import java.util.*;\n\npublic class Solution {\n    public int[] solution(int[] nums, int target) {\n        // Your code here\n        return new int[]{};\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> solution(vector<int>& nums, int target) {\n        // Your code here\n        return {};\n    }\n};`,
    },
  },
  {
    id: 2,
    title: "Palindrome Number",
    difficulty: "Easy",
    category: "Math",
    description:
      "Given an integer x, return true if x is a palindrome, and false otherwise.",
    examples: [
      {
        input: "x = 121",
        output: "True",
        explanation: "121 reads as 121 from left to right and from right to left.",
      },
      {
        input: "x = -121",
        output: "False",
        explanation: "From left to right, it reads -121. From right to left it becomes 121-.",
      },
    ],
    constraints: ["-2^31 <= x <= 2^31 - 1"],
    starterCode: `def solution(x):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(x):\n    # Your code here\n    pass`,
      javascript: `function solution(x) {\n  // Your code here\n  return false;\n}`,
      java: `public class Solution {\n    public boolean solution(int x) {\n        // Your code here\n        return false;\n    }\n}`,
      cpp: `class Solution {\npublic:\n    bool solution(int x) {\n        // Your code here\n        return false;\n    }\n};`,
    },
  },
  {
    id: 3,
    title: "Valid Parentheses",
    difficulty: "Easy",
    category: "Stack",
    description:
      "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.",
    examples: [
      {
        input: 's = "()"',
        output: "true",
        explanation: "The string is a single pair of matching parentheses.",
      },
      {
        input: 's = "(]"',
        output: "false",
        explanation: "The brackets do not match.",
      },
    ],
    constraints: [
      "1 <= s.length <= 10^4",
      "s consists of parentheses only '()[]{}'.",
    ],
    starterCode: `def solution(s):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(s):\n    # Your code here\n    pass`,
      javascript: `function solution(s) {\n  // Your code here\n  return false;\n}`,
      java: `import java.util.*;\n\npublic class Solution {\n    public boolean solution(String s) {\n        // Your code here\n        return false;\n    }\n}`,
      cpp: `#include <string>\n#include <stack>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool solution(string s) {\n        // Your code here\n        return false;\n    }\n};`,
    },
  },
  // ──────────── MEDIUM ────────────
  {
    id: 4,
    title: "3Sum",
    difficulty: "Medium",
    category: "Two Pointers",
    description:
      "Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0. The solution set must not contain duplicate triplets.",
    examples: [
      {
        input: "nums = [-1,0,1,2,-1,-4]",
        output: "[[-1,-1,2],[-1,0,1]]",
        explanation: "The distinct triplets are [-1,0,1] and [-1,-1,2].",
      },
      {
        input: "nums = [0,1,1]",
        output: "[]",
        explanation: "The only possible triplet does not sum up to 0.",
      },
      {
        input: "nums = [0,0,0]",
        output: "[[0,0,0]]",
        explanation: "The only possible triplet sums up to 0.",
      },
    ],
    constraints: [
      "3 <= nums.length <= 3000",
      "-10^5 <= nums[i] <= 10^5",
    ],
    starterCode: `def solution(nums):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(nums):\n    # Your code here\n    pass`,
      javascript: `function solution(nums) {\n  // Your code here\n  return [];\n}`,
      java: `import java.util.*;\n\npublic class Solution {\n    public List<List<Integer>> solution(int[] nums) {\n        // Your code here\n        return new ArrayList<>();\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<vector<int>> solution(vector<int>& nums) {\n        // Your code here\n        return {};\n    }\n};`,
    },
  },
  {
    id: 5,
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    category: "Sliding Window",
    description:
      "Given a string s, find the length of the longest substring without repeating characters.",
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The answer is "abc", with the length of 3.',
      },
      {
        input: 's = "bbbbb"',
        output: "1",
        explanation: 'The answer is "b", with the length of 1.',
      },
      {
        input: 's = "pwwkew"',
        output: "3",
        explanation: 'The answer is "wke", with the length of 3.',
      },
    ],
    constraints: [
      "0 <= s.length <= 5 * 10^4",
      "s consists of English letters, digits, symbols, and spaces.",
    ],
    starterCode: `def solution(s):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(s):\n    # Your code here\n    pass`,
      javascript: `function solution(s) {\n  // Your code here\n  return 0;\n}`,
      java: `import java.util.*;\n\npublic class Solution {\n    public int solution(String s) {\n        // Your code here\n        return 0;\n    }\n}`,
      cpp: `#include <string>\n#include <unordered_set>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solution(string s) {\n        // Your code here\n        return 0;\n    }\n};`,
    },
  },
  // ──────────── HARD ────────────
  {
    id: 6,
    title: "Median of Two Sorted Arrays",
    difficulty: "Hard",
    category: "Binary Search",
    description:
      "Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays. The overall run time complexity should be O(log (m+n)).",
    examples: [
      {
        input: "nums1 = [1,3], nums2 = [2]",
        output: "2.00000",
        explanation: "merged array = [1,2,3] and median is 2.",
      },
      {
        input: "nums1 = [1,2], nums2 = [3,4]",
        output: "2.50000",
        explanation: "merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5.",
      },
    ],
    constraints: [
      "nums1.length == m",
      "nums2.length == n",
      "0 <= m <= 1000",
      "0 <= n <= 1000",
      "1 <= m + n <= 2000",
      "-10^6 <= nums1[i], nums2[i] <= 10^6",
    ],
    starterCode: `def solution(nums1, nums2):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(nums1, nums2):\n    # Your code here\n    pass`,
      javascript: `function solution(nums1, nums2) {\n  // Your code here\n  return 0;\n}`,
      java: `public class Solution {\n    public double solution(int[] nums1, int[] nums2) {\n        // Your code here\n        return 0.0;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    double solution(vector<int>& nums1, vector<int>& nums2) {\n        // Your code here\n        return 0.0;\n    }\n};`,
    },
  },
  // ──────────── NEW PROBLEMS ────────────
  {
    id: 7,
    title: "Reverse Linked List",
    difficulty: "Easy",
    category: "Linked List",
    description:
      "Given the head of a singly linked list, reverse the list, and return the reversed list. The input is given as an array and expected output is a reversed array.",
    examples: [
      {
        input: "head = [1,2,3,4,5]",
        output: "[5,4,3,2,1]",
        explanation: "The linked list 1->2->3->4->5 becomes 5->4->3->2->1.",
      },
      {
        input: "head = [1,2]",
        output: "[2,1]",
        explanation: "The linked list 1->2 becomes 2->1.",
      },
    ],
    constraints: [
      "The number of nodes in the list is [0, 5000].",
      "-5000 <= Node.val <= 5000",
    ],
    starterCode: `def solution(head):\n    # head is a list, reverse it\n    pass`,
    starterCodes: {
      python: `def solution(head):\n    # head is a list, reverse it\n    pass`,
      javascript: `function solution(head) {\n  // head is an array, reverse it\n  return [];\n}`,
      java: `import java.util.*;\n\npublic class Solution {\n    public int[] solution(int[] head) {\n        // head is an array, reverse it\n        return new int[]{};\n    }\n}`,
      cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> solution(vector<int>& head) {\n        // head is a vector, reverse it\n        return {};\n    }\n};`,
    },
  },
  {
    id: 8,
    title: "Maximum Subarray",
    difficulty: "Medium",
    category: "Dynamic Programming",
    description:
      "Given an integer array nums, find the subarray with the largest sum, and return its sum.",
    examples: [
      {
        input: "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        output: "6",
        explanation: "The subarray [4,-1,2,1] has the largest sum 6.",
      },
      {
        input: "nums = [1]",
        output: "1",
        explanation: "The subarray [1] has the largest sum 1.",
      },
      {
        input: "nums = [5,4,-1,7,8]",
        output: "23",
        explanation: "The subarray [5,4,-1,7,8] has the largest sum 23.",
      },
    ],
    constraints: [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
    ],
    starterCode: `def solution(nums):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(nums):\n    # Your code here\n    pass`,
      javascript: `function solution(nums) {\n  // Your code here\n  return 0;\n}`,
      java: `public class Solution {\n    public int solution(int[] nums) {\n        // Your code here\n        return 0;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solution(vector<int>& nums) {\n        // Your code here\n        return 0;\n    }\n};`,
    },
  },
  {
    id: 9,
    title: "Climbing Stairs",
    difficulty: "Easy",
    category: "Dynamic Programming",
    description:
      "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
    examples: [
      {
        input: "n = 2",
        output: "2",
        explanation: "There are two ways: 1+1 and 2.",
      },
      {
        input: "n = 3",
        output: "3",
        explanation: "There are three ways: 1+1+1, 1+2, and 2+1.",
      },
    ],
    constraints: ["1 <= n <= 45"],
    starterCode: `def solution(n):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(n):\n    # Your code here\n    pass`,
      javascript: `function solution(n) {\n  // Your code here\n  return 0;\n}`,
      java: `public class Solution {\n    public int solution(int n) {\n        // Your code here\n        return 0;\n    }\n}`,
      cpp: `class Solution {\npublic:\n    int solution(int n) {\n        // Your code here\n        return 0;\n    }\n};`,
    },
  },
  {
    id: 10,
    title: "Binary Search",
    difficulty: "Easy",
    category: "Binary Search",
    description:
      "Given an array of integers nums which is sorted in ascending order, and an integer target, write a function to search target in nums. If target exists, then return its index. Otherwise, return -1.",
    examples: [
      {
        input: "nums = [-1,0,3,5,9,12], target = 9",
        output: "4",
        explanation: "9 exists in nums and its index is 4.",
      },
      {
        input: "nums = [-1,0,3,5,9,12], target = 2",
        output: "-1",
        explanation: "2 does not exist in nums so return -1.",
      },
    ],
    constraints: [
      "1 <= nums.length <= 10^4",
      "-10^4 < nums[i], target < 10^4",
      "All integers in nums are unique.",
      "nums is sorted in ascending order.",
    ],
    starterCode: `def solution(nums, target):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(nums, target):\n    # Your code here\n    pass`,
      javascript: `function solution(nums, target) {\n  // Your code here\n  return -1;\n}`,
      java: `public class Solution {\n    public int solution(int[] nums, int target) {\n        // Your code here\n        return -1;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solution(vector<int>& nums, int target) {\n        // Your code here\n        return -1;\n    }\n};`,
    },
  },
  {
    id: 11,
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    category: "Linked List",
    description:
      "You are given two sorted arrays list1 and list2. Merge them into one sorted array and return it.",
    examples: [
      {
        input: "list1 = [1,2,4], list2 = [1,3,4]",
        output: "[1,1,2,3,4,4]",
        explanation: "Merging [1,2,4] and [1,3,4] gives [1,1,2,3,4,4].",
      },
      {
        input: "list1 = [], list2 = [0]",
        output: "[0]",
        explanation: "Merging an empty list with [0] gives [0].",
      },
    ],
    constraints: [
      "0 <= list1.length, list2.length <= 50",
      "-100 <= values <= 100",
      "Both lists are sorted in non-decreasing order.",
    ],
    starterCode: `def solution(list1, list2):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(list1, list2):\n    # Your code here\n    pass`,
      javascript: `function solution(list1, list2) {\n  // Your code here\n  return [];\n}`,
      java: `import java.util.*;\n\npublic class Solution {\n    public int[] solution(int[] list1, int[] list2) {\n        // Your code here\n        return new int[]{};\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> solution(vector<int>& list1, vector<int>& list2) {\n        // Your code here\n        return {};\n    }\n};`,
    },
  },
  {
    id: 12,
    title: "Container With Most Water",
    difficulty: "Medium",
    category: "Two Pointers",
    description:
      "You are given an integer array height of length n. There are n vertical lines drawn. Find two lines that together with the x-axis form a container, such that the container contains the most water. Return the maximum amount of water a container can store.",
    examples: [
      {
        input: "height = [1,8,6,2,5,4,8,3,7]",
        output: "49",
        explanation: "The max area is between lines at index 1 and 8, area = min(8,7) * (8-1) = 49.",
      },
      {
        input: "height = [1,1]",
        output: "1",
        explanation: "The area is min(1,1) * (1-0) = 1.",
      },
    ],
    constraints: [
      "n == height.length",
      "2 <= n <= 10^5",
      "0 <= height[i] <= 10^4",
    ],
    starterCode: `def solution(height):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(height):\n    # Your code here\n    pass`,
      javascript: `function solution(height) {\n  // Your code here\n  return 0;\n}`,
      java: `public class Solution {\n    public int solution(int[] height) {\n        // Your code here\n        return 0;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solution(vector<int>& height) {\n        // Your code here\n        return 0;\n    }\n};`,
    },
  },
  {
    id: 13,
    title: "Group Anagrams",
    difficulty: "Medium",
    category: "Arrays & Hashing",
    description:
      "Given an array of strings strs, group the anagrams together. You can return the answer in any order.",
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
        explanation: "Anagrams are grouped together.",
      },
      {
        input: 'strs = [""]',
        output: '[[""]]',
        explanation: "An empty string is its own anagram.",
      },
    ],
    constraints: [
      "1 <= strs.length <= 10^4",
      "0 <= strs[i].length <= 100",
      "strs[i] consists of lowercase English letters.",
    ],
    starterCode: `def solution(strs):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(strs):\n    # Your code here\n    pass`,
      javascript: `function solution(strs) {\n  // Your code here\n  return [];\n}`,
      java: `import java.util.*;\n\npublic class Solution {\n    public List<List<String>> solution(String[] strs) {\n        // Your code here\n        return new ArrayList<>();\n    }\n}`,
      cpp: `#include <vector>\n#include <string>\n#include <unordered_map>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<vector<string>> solution(vector<string>& strs) {\n        // Your code here\n        return {};\n    }\n};`,
    },
  },
  {
    id: 14,
    title: "Product of Array Except Self",
    difficulty: "Medium",
    category: "Arrays & Hashing",
    description:
      "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i]. You must write an algorithm that runs in O(n) time and without using the division operation.",
    examples: [
      {
        input: "nums = [1,2,3,4]",
        output: "[24,12,8,6]",
        explanation: "answer[0]=2*3*4=24, answer[1]=1*3*4=12, etc.",
      },
      {
        input: "nums = [-1,1,0,-3,3]",
        output: "[0,0,9,0,0]",
        explanation: "Products computed excluding each element.",
      },
    ],
    constraints: [
      "2 <= nums.length <= 10^5",
      "-30 <= nums[i] <= 30",
      "The product of any prefix or suffix of nums fits in a 32-bit integer.",
    ],
    starterCode: `def solution(nums):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(nums):\n    # Your code here\n    pass`,
      javascript: `function solution(nums) {\n  // Your code here\n  return [];\n}`,
      java: `public class Solution {\n    public int[] solution(int[] nums) {\n        // Your code here\n        return new int[]{};\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> solution(vector<int>& nums) {\n        // Your code here\n        return {};\n    }\n};`,
    },
  },
  {
    id: 15,
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    category: "Sliding Window",
    description:
      "You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy and a single day to sell in the future. Return the maximum profit. If you cannot achieve any profit, return 0.",
    examples: [
      {
        input: "prices = [7,1,5,3,6,4]",
        output: "5",
        explanation: "Buy on day 2 (price=1) and sell on day 5 (price=6), profit=5.",
      },
      {
        input: "prices = [7,6,4,3,1]",
        output: "0",
        explanation: "No profitable transaction is possible.",
      },
    ],
    constraints: [
      "1 <= prices.length <= 10^5",
      "0 <= prices[i] <= 10^4",
    ],
    starterCode: `def solution(prices):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(prices):\n    # Your code here\n    pass`,
      javascript: `function solution(prices) {\n  // Your code here\n  return 0;\n}`,
      java: `public class Solution {\n    public int solution(int[] prices) {\n        // Your code here\n        return 0;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solution(vector<int>& prices) {\n        // Your code here\n        return 0;\n    }\n};`,
    },
  },
  {
    id: 16,
    title: "Trapping Rain Water",
    difficulty: "Hard",
    category: "Two Pointers",
    description:
      "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    examples: [
      {
        input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]",
        output: "6",
        explanation: "6 units of rain water are trapped.",
      },
      {
        input: "height = [4,2,0,3,2,5]",
        output: "9",
        explanation: "9 units of rain water are trapped.",
      },
    ],
    constraints: [
      "n == height.length",
      "1 <= n <= 2 * 10^4",
      "0 <= height[i] <= 10^5",
    ],
    starterCode: `def solution(height):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(height):\n    # Your code here\n    pass`,
      javascript: `function solution(height) {\n  // Your code here\n  return 0;\n}`,
      java: `public class Solution {\n    public int solution(int[] height) {\n        // Your code here\n        return 0;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solution(vector<int>& height) {\n        // Your code here\n        return 0;\n    }\n};`,
    },
  },
  {
    id: 17,
    title: "Merge Intervals",
    difficulty: "Medium",
    category: "Intervals",
    description:
      "Given an array of intervals where intervals[i] = [starti, endi], merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.",
    examples: [
      {
        input: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        output: "[[1,6],[8,10],[15,18]]",
        explanation: "[1,3] and [2,6] overlap, merged into [1,6].",
      },
      {
        input: "intervals = [[1,4],[4,5]]",
        output: "[[1,5]]",
        explanation: "[1,4] and [4,5] overlap at 4.",
      },
    ],
    constraints: [
      "1 <= intervals.length <= 10^4",
      "intervals[i].length == 2",
      "0 <= starti <= endi <= 10^4",
    ],
    starterCode: `def solution(intervals):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(intervals):\n    # Your code here\n    pass`,
      javascript: `function solution(intervals) {\n  // Your code here\n  return [];\n}`,
      java: `import java.util.*;\n\npublic class Solution {\n    public int[][] solution(int[][] intervals) {\n        // Your code here\n        return new int[][]{};\n    }\n}`,
      cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<vector<int>> solution(vector<vector<int>>& intervals) {\n        // Your code here\n        return {};\n    }\n};`,
    },
  },
  {
    id: 18,
    title: "Coin Change",
    difficulty: "Medium",
    category: "Dynamic Programming",
    description:
      "You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Return the fewest number of coins that you need to make up that amount. If that amount cannot be made up, return -1.",
    examples: [
      {
        input: "coins = [1,5,10], amount = 12",
        output: "3",
        explanation: "12 = 10 + 1 + 1",
      },
      {
        input: "coins = [2], amount = 3",
        output: "-1",
        explanation: "3 cannot be made with coins of denomination 2.",
      },
    ],
    constraints: [
      "1 <= coins.length <= 12",
      "1 <= coins[i] <= 2^31 - 1",
      "0 <= amount <= 10^4",
    ],
    starterCode: `def solution(coins, amount):\n    # Your code here\n    pass`,
    starterCodes: {
      python: `def solution(coins, amount):\n    # Your code here\n    pass`,
      javascript: `function solution(coins, amount) {\n  // Your code here\n  return -1;\n}`,
      java: `public class Solution {\n    public int solution(int[] coins, int amount) {\n        // Your code here\n        return -1;\n    }\n}`,
      cpp: `#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    int solution(vector<int>& coins, int amount) {\n        // Your code here\n        return -1;\n    }\n};`,
    },
  },
];
