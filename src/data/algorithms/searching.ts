import type { Algorithm } from '../types';

export const searchingAlgorithms: Algorithm[] = [
  {
    id: 'linear-search',
    title: 'Linear Search',
    category: 'searching',
    difficulty: 'Beginner',
    summary:
      'Check each item one by one until the target is found or the list ends. It works on any list, sorted or not.',
    analogy:
      'You are looking for your keys in a messy room. You check each surface in turn — desk, sofa, shelf — until you spot them. No shortcuts, but it always works eventually.',
    howItWorks:
      'Linear search starts at the first element and compares it with the target. If they match, it returns that position. Otherwise it moves to the next element. If it reaches the end of the array without a match, it returns -1 to signal “not found”.',
    steps: [
      'Start at index 0.',
      'Compare the current value with the target.',
      'If they match, return the current index.',
      'Otherwise move to the next index.',
      'If the end is reached, return -1.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'Best case is a target at the very first index. Worst case is a missing target or one at the end. It needs no sorted input and no extra memory.',
    },
    useCases: [
      'Searching unsorted or constantly changing data',
      'Tiny collections where sorting overhead is not worth it',
      'Finding every match in a list',
    ],
    walkthrough: [
      {
        title: 'Walk the whole list',
        detail:
          'A single loop visits every index from 0 to length - 1. There is no jumping around and no requirement that the data is sorted.',
      },
      {
        title: 'Return immediately',
        detail:
          'As soon as a matching value is found, return its index. There is no reason to keep scanning.',
      },
      {
        title: 'The not-found signal',
        detail:
          'If the loop finishes, every value was checked and none matched. Returning -1 makes that clear to the caller.',
      },
    ],
    pseudocode: `procedure linearSearch(A, target)
  for i ← 0 to length(A) - 1 do
    if A[i] = target then
      return i
  return -1`,
    visualizer: { kind: 'search', data: [4, 8, 15, 16, 23, 42], target: 15 },
    tags: ['searching', 'unsorted', 'simple'],
    implementations: {
      python: {
        code: `def linear_search(arr, target):
    for i, value in enumerate(arr):
        if value == target:
            return i
    return -1

print(linear_search([4, 8, 15, 16, 23, 42], 15))`,
        notes: [
          { line: 2, text: 'enumerate gives us both the index and the value.' },
          { line: 3, text: 'Compare the current value with the target.' },
          { line: 4, text: 'A match means we can stop and return the position.' },
          { line: 5, text: 'The loop ended without a match, so the target is not here.' },
        ],
      },
      c: {
        code: `#include <stdio.h>

int linear_search(int arr[], int n, int target) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}

int main(void) {
    int arr[] = {4, 8, 15, 16, 23, 42};
    int index = linear_search(arr, 6, 15);
    printf("%d\\n", index);
    return 0;
}`,
        notes: [
          { line: 4, text: 'Check every element from left to right.' },
          { line: 6, text: 'Return immediately when the target is found.' },
          { line: 9, text: 'Return -1 when the value is missing.' },
        ],
      },
      javascript: {
        code: `function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}

console.log(linearSearch([4, 8, 15, 16, 23, 42], 15));`,
        notes: [
          { line: 2, text: 'Visit every index from the start to the end.' },
          { line: 3, text: 'Use strict equality so the comparison is predictable.' },
          { line: 5, text: '-1 is the conventional “not found” result.' },
        ],
      },
      typescript: {
        code: `function linearSearch(arr: number[], target: number): number {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}

console.log(linearSearch([4, 8, 15, 16, 23, 42], 15));`,
      },
      java: {
        code: `public class LinearSearch {
    public static int linearSearch(int[] arr, int target) {
        for (int i = 0; i < arr.length; i++) {
            if (arr[i] == target) return i;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] values = {4, 8, 15, 16, 23, 42};
        System.out.println(linearSearch(values, 15));
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
using namespace std;

int linearSearch(const vector<int>& arr, int target) {
    for (int i = 0; i < (int)arr.size(); ++i) {
        if (arr[i] == target) return i;
    }
    return -1;
}

int main() {
    vector<int> values = {4, 8, 15, 16, 23, 42};
    cout << linearSearch(values, 15) << endl;
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func linearSearch(arr []int, target int) int {
	for i, value := range arr {
		if value == target {
			return i
		}
	}
	return -1
}

func main() {
	fmt.Println(linearSearch([]int{4, 8, 15, 16, 23, 42}, 15))
}`,
      },
    },
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    category: 'searching',
    difficulty: 'Intermediate',
    summary:
      'On a sorted list, repeatedly halve the search space by comparing the target with the middle element. Far faster than checking every item.',
    analogy:
      'Finding a word in a dictionary: open it near the middle, decide whether your word comes before or after that page, and repeat with the remaining half. Each look throws away half the book.',
    howItWorks:
      'Binary search keeps two boundaries, low and high, that describe the part of the array that could still contain the target. It checks the middle. If the middle is the target, it is found. If the middle is too small, the target must be to the right, so low moves up. Otherwise high moves down. The search space halves each time, giving logarithmic performance.',
    steps: [
      'Set low to 0 and high to the last index.',
      'While low is less than or equal to high, find the middle index.',
      'If the middle value equals the target, return the middle index.',
      'If the middle value is smaller, move low to middle + 1.',
      'If the middle value is larger, move high to middle - 1.',
      'If the boundaries cross, the target is not present.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(log n)',
      worst: 'O(log n)',
      space: 'O(1)',
      note: 'Every comparison eliminates half of the remaining values. A sorted list of one million items needs at most about 20 comparisons. The array must be sorted first.',
    },
    useCases: [
      'Searching large sorted arrays and databases',
      'Finding insertion points in ordered data',
      'Version control tools locating the first broken commit',
    ],
    walkthrough: [
      {
        title: 'Keep an active window',
        detail:
          'low and high mark the only indices that can still contain the target. Everything outside that window has already been ruled out.',
      },
      {
        title: 'Check the middle',
        detail:
          'Using low + (high - low) / 2 avoids integer overflow in languages with fixed-size integers. The middle value splits the window into two halves.',
      },
      {
        title: 'Use the sorted order',
        detail:
          'If arr[mid] is too small, every index at or below mid is also too small, so low jumps past mid. The reverse happens when arr[mid] is too large.',
      },
      {
        title: 'Stop when the window closes',
        detail:
          'When low becomes greater than high there are no candidates left, which means the target is absent.',
      },
    ],
    pseudocode: `procedure binarySearch(A, target)
  low ← 0
  high ← length(A) - 1
  while low ≤ high do
    mid ← low + (high - low) / 2
    if A[mid] = target then
      return mid
    else if A[mid] < target then
      low ← mid + 1
    else
      high ← mid - 1
  return -1`,
    visualizer: {
      kind: 'search',
      data: [2, 5, 8, 12, 16, 23, 38, 56, 72],
      target: 23,
    },
    tags: ['searching', 'sorted', 'divide-and-conquer', 'logarithmic'],
    implementations: {
      python: {
        code: `def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(binary_search([2, 5, 8, 12, 16, 23, 38, 56, 72], 23))`,
        notes: [
          { line: 2, text: 'The search window starts as the whole array.' },
          { line: 3, text: 'Keep going while at least one candidate remains.' },
          { line: 4, text: 'Integer division finds the middle without overflow.' },
          { line: 6, text: 'The middle is too small, so drop the left half.' },
          { line: 8, text: 'The middle is too large, so drop the right half.' },
        ],
      },
      c: {
        code: `#include <stdio.h>

int binary_search(int arr[], int n, int target) {
    int low = 0;
    int high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main(void) {
    int arr[] = {2, 5, 8, 12, 16, 23, 38, 56, 72};
    printf("%d\\n", binary_search(arr, 9, 23));
    return 0;
}`,
        notes: [
          { line: 6, text: 'Use this mid formula to avoid integer overflow.' },
          { line: 7, text: 'Found the target at the middle index.' },
          { line: 8, text: 'Target is larger, so search the right half.' },
          { line: 9, text: 'Target is smaller, so search the left half.' },
        ],
      },
      javascript: {
        code: `function binarySearch(arr, target) {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}

console.log(binarySearch([2, 5, 8, 12, 16, 23, 38, 56, 72], 23));`,
        notes: [
          { line: 2, text: 'The active window begins at index 0.' },
          { line: 3, text: 'and ends at the final index.' },
          { line: 6, text: 'Halving the window is what makes this logarithmic.' },
          { line: 7, text: 'Found it? Return immediately.' },
          { line: 9, text: 'No candidates remain, so the target is not present.' },
        ],
      },
      typescript: {
        code: `function binarySearch(arr: number[], target: number): number {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}

console.log(binarySearch([2, 5, 8, 12, 16, 23, 38, 56, 72], 23));`,
      },
      java: {
        code: `public class BinarySearch {
    public static int binarySearch(int[] arr, int target) {
        int low = 0;
        int high = arr.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] values = {2, 5, 8, 12, 16, 23, 38, 56, 72};
        System.out.println(binarySearch(values, 23));
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& arr, int target) {
    int low = 0;
    int high = (int)arr.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> values = {2, 5, 8, 12, 16, 23, 38, 56, 72};
    cout << binarySearch(values, 23) << endl;
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func binarySearch(arr []int, target int) int {
	low, high := 0, len(arr)-1
	for low <= high {
		mid := low + (high-low)/2
		if arr[mid] == target {
			return mid
		}
		if arr[mid] < target {
			low = mid + 1
		} else {
			high = mid - 1
		}
	}
	return -1
}

func main() {
	fmt.Println(binarySearch([]int{2, 5, 8, 12, 16, 23, 38, 56, 72}, 23))
}`,
      },
    },
  },
];
