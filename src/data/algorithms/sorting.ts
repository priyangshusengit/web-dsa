import type { Algorithm } from '../types';

export const sortingAlgorithms: Algorithm[] = [
  {
    id: 'bubble-sort',
    title: 'Bubble Sort',
    category: 'sorting',
    difficulty: 'Beginner',
    summary:
      'Repeatedly compare neighbouring values and swap them when they are out of order. The largest value “bubbles” to the end on every pass.',
    analogy:
      'Imagine a line of people ordered by height. You walk down the line comparing each pair of neighbours: if the taller person is on the left, they swap places. After one walk, the tallest person is at the end. Repeat until everyone is in order.',
    howItWorks:
      'Bubble sort makes several passes over the array. During a pass it compares every adjacent pair and swaps them if the left value is larger. After the first pass the biggest value is guaranteed to be at the last position, after the second pass the next biggest is in place, and so on. If a full pass happens with zero swaps, the array is already sorted and the algorithm stops early.',
    steps: [
      'Start at index 0 and compare the first two values.',
      'If the left value is greater than the right value, swap them.',
      'Move one position to the right and repeat until the end of the unsorted section.',
      'After each pass, shrink the unsorted section by one from the right.',
      'Stop when a pass makes no swaps, or when only one item remains.',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'The best case happens when the array is already sorted and the early-exit flag is used. Bubble sort is stable and in-place but rarely the fastest choice in practice.',
    },
    useCases: [
      'Teaching comparison-based sorting and algorithm analysis',
      'Sorting tiny arrays where simplicity matters more than speed',
      'Detecting whether an array is already sorted',
    ],
    walkthrough: [
      {
        title: 'Track the unsorted boundary',
        detail:
          'The outer loop runs from 0 to n - 2. After pass i, the last i + 1 items are already in their final positions, so the inner loop can stop earlier every time.',
      },
      {
        title: 'Compare neighbours',
        detail:
          'The inner loop reads arr[j] and arr[j + 1]. Swapping when the left value is larger pushes the largest remaining value towards the end of the array.',
      },
      {
        title: 'Early exit',
        detail:
          'The swapped flag records whether the pass changed anything. If nothing moved, the array must already be sorted, so the function returns immediately.',
      },
    ],
    pseudocode: `procedure bubbleSort(A)
  n ← length(A)
  for i ← 0 to n - 2 do
    swapped ← false
    for j ← 0 to n - 2 - i do
      if A[j] > A[j + 1] then
        swap A[j], A[j + 1]
        swapped ← true
    if swapped = false then
      break
  return A`,
    visualizer: { kind: 'bars', data: [5, 1, 4, 2, 8] },
    tags: ['sorting', 'in-place', 'stable', 'comparison'],
    implementations: {
      python: {
        code: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr

print(bubble_sort([5, 1, 4, 2, 8]))`,
        notes: [
          { line: 4, text: 'Reset the flag at the start of every pass.' },
          { line: 6, text: 'Compare the current value with its right-hand neighbour.' },
          { line: 7, text: 'Python can swap two values on one line without a temporary variable.' },
          { line: 9, text: 'If nothing swapped, the array is already sorted — stop early.' },
        ],
      },
      c: {
        code: `#include <stdbool.h>
#include <stdio.h>

void bubble_sort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}

int main(void) {
    int arr[] = {5, 1, 4, 2, 8};
    int n = 5;
    bubble_sort(arr, n);
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    return 0;
}`,
        notes: [
          { line: 5, text: 'C passes the array and its length separately.' },
          { line: 7, text: 'Track whether this pass made any swap.' },
          { line: 9, text: 'Use a temporary variable to swap values in C.' },
          { line: 16, text: 'Early exit avoids extra passes when already sorted.' },
        ],
      },
      javascript: {
        code: `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}

console.log(bubbleSort([5, 1, 4, 2, 8]));`,
        notes: [
          { line: 4, text: 'Did this pass change anything? We check that before another pass.' },
          { line: 6, text: 'Compare each pair of neighbours in the unsorted section.' },
          { line: 7, text: 'Array destructuring swaps both values in a single statement.' },
          { line: 11, text: 'No swaps means the array is sorted, so we leave the loop early.' },
        ],
      },
      typescript: {
        code: `function bubbleSort(arr: number[]): number[] {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}

console.log(bubbleSort([5, 1, 4, 2, 8]));`,
      },
      java: {
        code: `import java.util.Arrays;

public class BubbleSort {
    public static int[] bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < n - 1 - i; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    swapped = true;
                }
            }
            if (!swapped) break;
        }
        return arr;
    }

    public static void main(String[] args) {
        int[] values = {5, 1, 4, 2, 8};
        System.out.println(Arrays.toString(bubbleSort(values)));
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
using namespace std;

vector<int> bubbleSort(vector<int> arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; ++j) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
    return arr;
}

int main() {
    vector<int> values = {5, 1, 4, 2, 8};
    for (int value : bubbleSort(values)) cout << value << " ";
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func bubbleSort(arr []int) []int {
	n := len(arr)
	for i := 0; i < n-1; i++ {
		swapped := false
		for j := 0; j < n-1-i; j++ {
			if arr[j] > arr[j+1] {
				arr[j], arr[j+1] = arr[j+1], arr[j]
				swapped = true
			}
		}
		if !swapped {
			break
		}
	}
	return arr
}

func main() {
	fmt.Println(bubbleSort([]int{5, 1, 4, 2, 8}))
}`,
      },
    },
  },
  {
    id: 'selection-sort',
    title: 'Selection Sort',
    category: 'sorting',
    difficulty: 'Beginner',
    summary:
      'Find the smallest remaining value and place it at the front of the unsorted section. Repeat until the whole array is ordered.',
    analogy:
      'You have a hand of cards and want to arrange them. Scan the whole hand for the smallest card, move it to the far left, then scan the rest for the next smallest, and so on.',
    howItWorks:
      'Selection sort splits the array into a sorted prefix and an unsorted suffix. On each pass it scans the unsorted suffix to find the minimum value, then swaps that minimum into the first position of the suffix. The sorted prefix grows by one every pass, so after n - 1 passes the array is sorted.',
    steps: [
      'Treat the whole array as unsorted.',
      'Scan the unsorted section and remember the index of the smallest value.',
      'Swap that smallest value with the first item in the unsorted section.',
      'Move the boundary one position to the right.',
      'Repeat until only one item is left unsorted.',
    ],
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'Selection sort always scans the entire unsorted section, even when the array is already sorted. It performs at most n - 1 swaps, which is useful when writes are expensive.',
    },
    useCases: [
      'Situations where the cost of swapping is high',
      'Teaching the idea of maintaining a sorted prefix',
      'Small arrays with simple memory constraints',
    ],
    walkthrough: [
      {
        title: 'Assume the first item is the minimum',
        detail:
          'minIndex starts at i, the first position of the unsorted section. The inner loop then tries to beat that candidate.',
      },
      {
        title: 'Scan for a smaller value',
        detail:
          'Every remaining item is compared with arr[minIndex]. When a smaller value appears, its index becomes the new candidate.',
      },
      {
        title: 'Place the winner',
        detail:
          'After the scan, minIndex points at the smallest value in the unsorted section. One swap puts it at position i and grows the sorted prefix.',
      },
    ],
    pseudocode: `procedure selectionSort(A)
  n ← length(A)
  for i ← 0 to n - 2 do
    minIndex ← i
    for j ← i + 1 to n - 1 do
      if A[j] < A[minIndex] then
        minIndex ← j
    if minIndex ≠ i then
      swap A[i], A[minIndex]
  return A`,
    visualizer: { kind: 'bars', data: [29, 10, 14, 37, 13] },
    tags: ['sorting', 'in-place', 'selection', 'comparison'],
    implementations: {
      python: {
        code: `def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        if min_idx != i:
            arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr

print(selection_sort([29, 10, 14, 37, 13]))`,
        notes: [
          { line: 4, text: 'The first unsorted item is the initial candidate for the minimum.' },
          { line: 6, text: 'Only look at items that have not been placed yet.' },
          { line: 7, text: 'A smaller value takes over as the new minimum candidate.' },
          { line: 9, text: 'Swap the minimum into place. No swap is needed if it is already there.' },
        ],
      },
      c: {
        code: `#include <stdio.h>

void selection_sort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int min_index = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[min_index]) {
                min_index = j;
            }
        }
        int temp = arr[i];
        arr[i] = arr[min_index];
        arr[min_index] = temp;
    }
}

int main(void) {
    int arr[] = {29, 10, 14, 37, 13};
    int n = 5;
    selection_sort(arr, n);
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    return 0;
}`,
        notes: [
          { line: 5, text: 'Assume the current position holds the smallest value.' },
          { line: 7, text: 'Scan the rest of the array for a smaller value.' },
          { line: 11, text: 'Swap the smallest value into the current position.' },
        ],
      },
      javascript: {
        code: `function selectionSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIndex]) minIndex = j;
    }
    if (minIndex !== i) {
      [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
    }
  }
  return arr;
}

console.log(selectionSort([29, 10, 14, 37, 13]));`,
        notes: [
          { line: 4, text: 'Remember where the smallest value currently lives.' },
          { line: 6, text: 'Scan the rest of the unsorted section.' },
          { line: 7, text: 'Update the minimum index whenever a smaller value is found.' },
          { line: 9, text: 'Swap only when the minimum is not already in position i.' },
        ],
      },
      typescript: {
        code: `function selectionSort(arr: number[]): number[] {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIndex]) minIndex = j;
    }
    if (minIndex !== i) {
      [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
    }
  }
  return arr;
}

console.log(selectionSort([29, 10, 14, 37, 13]));`,
      },
      java: {
        code: `import java.util.Arrays;

public class SelectionSort {
    public static int[] selectionSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            int minIndex = i;
            for (int j = i + 1; j < n; j++) {
                if (arr[j] < arr[minIndex]) minIndex = j;
            }
            if (minIndex != i) {
                int temp = arr[i];
                arr[i] = arr[minIndex];
                arr[minIndex] = temp;
            }
        }
        return arr;
    }

    public static void main(String[] args) {
        int[] values = {29, 10, 14, 37, 13};
        System.out.println(Arrays.toString(selectionSort(values)));
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
using namespace std;

vector<int> selectionSort(vector<int> arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; ++i) {
        int minIndex = i;
        for (int j = i + 1; j < n; ++j) {
            if (arr[j] < arr[minIndex]) minIndex = j;
        }
        if (minIndex != i) swap(arr[i], arr[minIndex]);
    }
    return arr;
}

int main() {
    vector<int> values = {29, 10, 14, 37, 13};
    for (int value : selectionSort(values)) cout << value << " ";
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func selectionSort(arr []int) []int {
	n := len(arr)
	for i := 0; i < n-1; i++ {
		minIndex := i
		for j := i + 1; j < n; j++ {
			if arr[j] < arr[minIndex] {
				minIndex = j
			}
		}
		if minIndex != i {
			arr[i], arr[minIndex] = arr[minIndex], arr[i]
		}
	}
	return arr
}

func main() {
	fmt.Println(selectionSort([]int{29, 10, 14, 37, 13}))
}`,
      },
    },
  },
  {
    id: 'insertion-sort',
    title: 'Insertion Sort',
    category: 'sorting',
    difficulty: 'Beginner',
    summary:
      'Grow a sorted section one item at a time by inserting each new value into its correct place — just like sorting playing cards in your hand.',
    analogy:
      'Hold a few sorted cards in one hand. Pick up the next card and slide it left until it sits after a smaller card and before a larger one. Your hand stays sorted at every step.',
    howItWorks:
      'Insertion sort starts with the first element as a sorted section. It takes the next value — called the key — and shifts every larger value in the sorted section one position to the right, then drops the key into the gap. After each iteration the sorted section contains one more value. It is fast for small or nearly sorted arrays.',
    steps: [
      'Treat the first element as a sorted section of length 1.',
      'Take the next unsorted value as the key.',
      'Shift every larger value in the sorted section one slot to the right.',
      'Insert the key into the empty slot.',
      'Repeat until every value has been inserted.',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'Best case is a nearly sorted array: each key only needs one comparison. Insertion sort is stable, in-place, and often used as the base case inside faster divide-and-conquer sorts.',
    },
    useCases: [
      'Small arrays and almost-sorted data',
      'The base case inside hybrid sorts such as Timsort',
      'Online sorting where values arrive one at a time',
    ],
    walkthrough: [
      {
        title: 'Pick up the key',
        detail:
          'The loop begins at index 1 because a single item is always sorted. arr[i] is the value we are about to insert.',
      },
      {
        title: 'Make room',
        detail:
          'The while loop walks left while values are larger than the key, copying each one one slot to the right. This opens a gap for the key.',
      },
      {
        title: 'Drop it in',
        detail:
          'When the loop stops, j is either -1 or points at a value smaller than key. The key belongs at j + 1.',
      },
    ],
    pseudocode: `procedure insertionSort(A)
  for i ← 1 to length(A) - 1 do
    key ← A[i]
    j ← i - 1
    while j ≥ 0 and A[j] > key do
      A[j + 1] ← A[j]
      j ← j - 1
    A[j + 1] ← key
  return A`,
    visualizer: { kind: 'bars', data: [8, 3, 5, 1, 9, 2] },
    tags: ['sorting', 'in-place', 'stable', 'online'],
    implementations: {
      python: {
        code: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

print(insertion_sort([8, 3, 5, 1, 9, 2]))`,
        notes: [
          { line: 2, text: 'Start at 1 because a one-item array is already sorted.' },
          { line: 3, text: 'Save the value we are inserting before it gets overwritten.' },
          { line: 5, text: 'Keep shifting larger values right while they are bigger than the key.' },
          { line: 8, text: 'Place the key in the gap that the shifts created.' },
        ],
      },
      c: {
        code: `#include <stdio.h>

void insertion_sort(int arr[], int n) {
    for (int i = 1; i < n; i++) {
        int current = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > current) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = current;
    }
}

int main(void) {
    int arr[] = {8, 3, 5, 1, 9, 2};
    int n = 6;
    insertion_sort(arr, n);
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    return 0;
}`,
        notes: [
          { line: 4, text: 'Take the next card/value to insert.' },
          { line: 7, text: 'Shift larger values one slot to the right.' },
          { line: 11, text: 'Drop the current value into its correct gap.' },
        ],
      },
      javascript: {
        code: `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}

console.log(insertionSort([8, 3, 5, 1, 9, 2]));`,
        notes: [
          { line: 2, text: 'The sorted section starts at the first item.' },
          { line: 3, text: 'Copy the key because later writes will overwrite arr[i].' },
          { line: 5, text: 'Shift bigger values one position to the right.' },
          { line: 9, text: 'Insert the key into the gap that remains.' },
        ],
      },
      typescript: {
        code: `function insertionSort(arr: number[]): number[] {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}

console.log(insertionSort([8, 3, 5, 1, 9, 2]));`,
      },
      java: {
        code: `import java.util.Arrays;

public class InsertionSort {
    public static int[] insertionSort(int[] arr) {
        for (int i = 1; i < arr.length; i++) {
            int key = arr[i];
            int j = i - 1;
            while (j >= 0 && arr[j] > key) {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
        }
        return arr;
    }

    public static void main(String[] args) {
        int[] values = {8, 3, 5, 1, 9, 2};
        System.out.println(Arrays.toString(insertionSort(values)));
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
using namespace std;

vector<int> insertionSort(vector<int> arr) {
    for (int i = 1; i < (int)arr.size(); ++i) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            --j;
        }
        arr[j + 1] = key;
    }
    return arr;
}

int main() {
    vector<int> values = {8, 3, 5, 1, 9, 2};
    for (int value : insertionSort(values)) cout << value << " ";
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func insertionSort(arr []int) []int {
	for i := 1; i < len(arr); i++ {
		key := arr[i]
		j := i - 1
		for j >= 0 && arr[j] > key {
			arr[j+1] = arr[j]
			j--
		}
		arr[j+1] = key
	}
	return arr
}

func main() {
	fmt.Println(insertionSort([]int{8, 3, 5, 1, 9, 2}))
}`,
      },
    },
  },
];
