# Algorithms and data structures

## Complexity analysis
Big O notation describes how an algorithm's resource use grows as input size grows. It focuses on the dominant growth term and ignores constant factors. A loop over n items is typically O(n); two nested loops over n items are typically O(n squared). Binary search on sorted data halves the remaining search space on each step and takes O(log n) time. Complexity statements should name the measured resource, such as time or auxiliary space, and state assumptions about input size.

## Choosing common data structures
An array or dynamic array supports indexed access in O(1) time. Inserting or removing an element in the middle generally takes O(n) because later elements may need to shift. A hash table has average O(1) lookup, insertion, and removal under a good hash distribution, but collisions can make operations slower. A stack follows last in, first out order; a queue follows first in, first out order. A balanced search tree supports search, insertion, and removal in O(log n) time while maintaining sorted order.

## Sorting and searching
Binary search requires sorted data and repeatedly compares the target with the middle element, reducing the search interval by about half. Merge sort has O(n log n) time in best, average, and worst cases and usually uses O(n) auxiliary memory. Quicksort has average O(n log n) time but worst-case O(n squared) time with poor pivot choices. When explaining an algorithm, discuss correctness, time complexity, space complexity, and relevant input assumptions.
