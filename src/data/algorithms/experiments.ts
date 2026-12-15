import type { Algorithm, Complexity, Difficulty, VisualizerConfig, WalkthroughItem } from '../types';

interface ExperimentSeed {
  id: string;
  title: string;
  coTag: string;
  difficulty: Difficulty;
  problem: string;
  approach: string;
  analogy: string;
  steps: string[];
  pseudocode: string;
  complexity: Complexity;
  useCases: string[];
  walkthrough: WalkthroughItem[];
  visualizer: VisualizerConfig;
  code: string;
  input: string;
  output: string;
  tags: string[];
}

function experiment(seed: ExperimentSeed): Algorithm {
  return {
    id: seed.id,
    title: seed.title,
    category: 'experiments',
    difficulty: seed.difficulty,
    summary: seed.problem,
    coTag: seed.coTag,
    realWorldUse: seed.useCases[0],
    analogy: seed.analogy,
    howItWorks: seed.approach,
    steps: seed.steps,
    complexity: seed.complexity,
    useCases: seed.useCases,
    walkthrough: seed.walkthrough,
    pseudocode: seed.pseudocode,
    visualizer: seed.visualizer,
    implementations: {
      c: {
        code: seed.code,
      },
    },
    tags: seed.tags,
    sampleInput: seed.input,
    expectedOutput: seed.output,
  };
}

export const experimentAlgorithms: Algorithm[] = [
  experiment({
    id: 'exp-1-add-two-numbers',
    title: 'EXP-1 · Add Two Numbers',
    coTag: 'CO1',
    difficulty: 'Beginner',
    problem: 'Write an algorithm and a matching C program that reads two integers from the user and prints their sum.',
    approach:
      'Read the two integers into variables a and b, compute sum = a + b, and print the result. This is a straight-line algorithm: every statement runs once in order.',
    analogy:
      'Adding two price tags at a shop counter: read both prices, add them once, and write the total on the bill.',
    steps: [
      'Start the algorithm.',
      'Read the first integer into a.',
      'Read the second integer into b.',
      'Compute sum = a + b.',
      'Print sum and stop.',
    ],
    pseudocode: `procedure AddTwo
  read a
  read b
  sum ← a + b
  print sum
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'Only two variables and one addition are needed, so the work does not grow with the input size.',
    },
    useCases: ['Adding totals in a small utility program', 'Learning input, variables, arithmetic, and output in C'],
    walkthrough: [
      {
        title: 'Read both values',
        detail: 'scanf("%d %d", &a, &b) stores the first integer in a and the second in b.',
      },
      {
        title: 'Add once',
        detail: 'The expression a + b is evaluated once and stored in the integer variable sum.',
      },
      {
        title: 'Print the result',
        detail: 'printf writes the label and the value in the same order required by the question.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read a = 12
Read b = 30
sum = 12 + 30 = 42
Print "Sum = 42"`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int a, b, sum;

    /* Read the two integers from standard input. */
    if (scanf("%d %d", &a, &b) != 2) {
        printf("Invalid input.\n");
        return 1;
    }

    /* Add the values and print the result. */
    sum = a + b;
    printf("Sum = %d\n", sum);
    return 0;
}`,
    input: `12 30`,
    output: "Sum = 42\n",
    tags: ['experiment', 'CO1', 'algorithm', 'input-output'],
  }),
  experiment({
    id: 'exp-1-largest-of-three',
    title: 'EXP-1 · Largest of Three Numbers',
    coTag: 'CO1',
    difficulty: 'Beginner',
    problem: 'Write an algorithm and a C program that reads three numbers and prints the largest one.',
    approach:
      'Compare the three values in sequence. Start by assuming the first value is the largest, then replace the assumption whenever a later value is bigger.',
    analogy:
      'Three runners finish a race. You keep the current champion and challenge them with each new runner until only the winner remains.',
    steps: [
      'Start and read three numbers a, b, and c.',
      'Set largest = a.',
      'If b is greater than largest, set largest = b.',
      'If c is greater than largest, set largest = c.',
      'Print largest and stop.',
    ],
    pseudocode: `procedure LargestOfThree
  read a, b, c
  largest ← a
  if b > largest then largest ← b
  if c > largest then largest ← c
  print largest
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'Exactly two comparisons are required for three values, so time and space are constant.',
    },
    useCases: ['Choosing the highest of three scores', 'Learning nested comparison logic in C'],
    walkthrough: [
      {
        title: 'Assume the first is largest',
        detail: 'The variable largest starts as a, giving the comparisons a safe reference value.',
      },
      {
        title: 'Challenge with b and c',
        detail: 'Each value is compared once with the current champion; a bigger value replaces it.',
      },
      {
        title: 'Handle ties',
        detail: 'Using strict greater-than comparisons keeps the first of equal values, which is still a correct largest value.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read a = 17, b = 42, c = 29
largest = 17
42 > 17, so largest = 42
29 > 42 is false, so largest stays 42
Print "Largest = 42"`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int a, b, c, largest;

    if (scanf("%d %d %d", &a, &b, &c) != 3) {
        printf("Invalid input.\n");
        return 1;
    }

    largest = a;
    if (b > largest) {
        largest = b;
    }
    if (c > largest) {
        largest = c;
    }

    printf("Largest = %d\n", largest);
    return 0;
}`,
    input: `17 42 29`,
    output: "Largest = 42\n",
    tags: ['experiment', 'CO1', 'algorithm', 'decision'],
  }),
  experiment({
    id: 'exp-1-quadratic-roots',
    title: 'EXP-1 · Roots of a Quadratic Equation',
    coTag: 'CO1',
    difficulty: 'Intermediate',
    problem: 'Write an algorithm and a C program to find all real and complex roots of ax² + bx + c = 0.',
    approach:
      'Compute the discriminant d = b² − 4ac. A small Newton-method square-root helper avoids depending on the math library. Then branch on whether d is positive, zero, or negative.',
    analogy:
      'The discriminant is a traffic signal: positive means two real exits, zero means the two exits meet at one point, and negative means the roots turn into a complex pair.',
    steps: [
      'Start and read coefficients a, b, and c.',
      'If a is zero, report that the equation is not quadratic.',
      'Compute d = b² − 4ac.',
      'If d > 0, print two distinct real roots using the quadratic formula.',
      'If d = 0, print the single repeated real root.',
      'If d < 0, print the complex conjugate pair.',
    ],
    pseudocode: `procedure Quadratic
  read a, b, c
  if a = 0 then print "not quadratic"; stop
  d ← b² − 4ac
  if d > 0 then
     x1 ← (−b + √d) / (2a)
     x2 ← (−b − √d) / (2a)
  else if d = 0 then x1 ← −b / (2a)
  else
     real ← −b / (2a)
     imag ← √(−d) / (2a)
  print roots
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'The formula uses a fixed number of arithmetic operations; the Newton square-root helper runs a fixed 30 iterations.',
    },
    useCases: ['Solving projectile and engineering equations', 'Learning branching with floating-point values'],
    walkthrough: [
      {
        title: 'Find the discriminant',
        detail: 'd = b * b - 4 * a * c decides how many real roots exist.',
      },
      {
        title: 'Avoid -lm',
        detail: 'newton_sqrt improves an initial guess 30 times, so the program links without the math library.',
      },
      {
        title: 'Three output cases',
        detail: 'Positive d prints two real roots, zero prints one repeated root, and negative d prints a ± bi.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read a = 1, b = -3, c = 2
d = (-3)² - 4(1)(2) = 1
d > 0, so there are two real roots
x1 = (3 + 1) / 2 = 2.0000
x2 = (3 - 1) / 2 = 1.0000`,
    },
    code: String.raw`#include <stdio.h>

/* Newton's method: sqrt(value) without linking the math library. */
static double newton_sqrt(double value) {
    double guess = value > 1.0 ? value : 1.0;
    int i;

    if (value <= 0.0) {
        return 0.0;
    }
    for (i = 0; i < 30; i++) {
        guess = 0.5 * (guess + value / guess);
    }
    return guess;
}

int main(void) {
    double a, b, c, d, root, real, imag;

    if (scanf("%lf %lf %lf", &a, &b, &c) != 3) {
        printf("Invalid input.\n");
        return 1;
    }
    if (a == 0.0) {
        printf("Not a quadratic equation (a must not be zero).\n");
        return 1;
    }

    d = b * b - 4.0 * a * c;

    if (d > 0.0) {
        root = newton_sqrt(d);
        printf("Two distinct real roots:\n");
        printf("x1 = %.4f\n", (-b + root) / (2.0 * a));
        printf("x2 = %.4f\n", (-b - root) / (2.0 * a));
    } else if (d == 0.0) {
        printf("One repeated real root:\n");
        printf("x = %.4f\n", -b / (2.0 * a));
    } else {
        real = -b / (2.0 * a);
        imag = newton_sqrt(-d) / (2.0 * a);
        if (imag < 0.0) {
            imag = -imag;
        }
        printf("Two complex roots:\n");
        printf("x1 = %.4f + %.4fi\n", real, imag);
        printf("x2 = %.4f - %.4fi\n", real, imag);
    }
    return 0;
}`,
    input: `1 -3 2`,
    output: "Two distinct real roots:\nx1 = 2.0000\nx2 = 1.0000\n",
    tags: ['experiment', 'CO1', 'algorithm', 'math', 'branches'],
  }),
  experiment({
    id: 'exp-1-factorial-algorithm',
    title: 'EXP-1 · Factorial Algorithm',
    coTag: 'CO1',
    difficulty: 'Beginner',
    problem: 'Write an algorithm and a C program that computes n! for a non-negative integer n.',
    approach:
      'Multiply the running product by every integer from 2 through n. The product starts at 1 because multiplying by 1 leaves it unchanged.',
    analogy:
      'Arranging n books on a shelf: the first book has n possible positions, the next has n − 1, and so on, so the choices multiply.',
    steps: [
      'Start and read n.',
      'If n is negative, report that factorial is undefined.',
      'Set fact = 1.',
      'For i = 2 to n, set fact = fact × i.',
      'Print fact and stop.',
    ],
    pseudocode: `procedure Factorial
  read n
  if n < 0 then print "undefined"; stop
  fact ← 1
  for i ← 2 to n do
     fact ← fact × i
  print fact
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'The loop performs n − 1 multiplications and uses one accumulator variable.',
    },
    useCases: ['Counting permutations and combinations', 'Learning accumulator loops in C'],
    walkthrough: [
      {
        title: 'Start at one',
        detail: 'fact = 1 is the identity for multiplication; starting at 0 would make every result zero.',
      },
      {
        title: 'Multiply upward',
        detail: 'The loop multiplies 2, then 3, then 4, and so on up to n.',
      },
      {
        title: 'Choose a safe type',
        detail: 'unsigned long long holds 20! exactly; the program rejects larger values to avoid overflow.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read n = 5
fact = 1
i = 2: fact = 1 × 2 = 2
i = 3: fact = 2 × 3 = 6
i = 4: fact = 6 × 4 = 24
i = 5: fact = 24 × 5 = 120
Print "Factorial of 5 = 120"`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, i;
    unsigned long long fact = 1;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 0) {
        printf("Factorial is not defined for negative numbers.\n");
        return 1;
    }
    if (n > 20) {
        printf("Please enter n <= 20 to avoid overflow.\n");
        return 1;
    }

    for (i = 2; i <= n; i++) {
        fact = fact * (unsigned long long)i;
    }

    printf("Factorial of %d = %llu\n", n, fact);
    return 0;
}`,
    input: `5`,
    output: "Factorial of 5 = 120\n",
    tags: ['experiment', 'CO1', 'algorithm', 'loops'],
  }),
  experiment({
    id: 'exp-1-prime-check',
    title: 'EXP-1 · Check a Prime Number',
    coTag: 'CO1',
    difficulty: 'Beginner',
    problem: 'Write an algorithm and a C program that checks whether a given integer n is prime.',
    approach:
      'A prime has exactly two positive divisors: 1 and itself. Test divisors from 2 up to the square root of n; if any divides n exactly, it is not prime.',
    analogy:
      'Testing whether a number of tiles can form a rectangle. If no width from 2 up to the square root fits, the only rectangle is 1 × n, so the number is prime.',
    steps: [
      'Start and read n.',
      'If n is less than 2, report that it is not prime.',
      'Set divisor i = 2.',
      'While i × i is at most n, check whether n is divisible by i.',
      'If a divisor is found, report not prime; otherwise report prime.',
    ],
    pseudocode: `procedure IsPrime
  read n
  if n < 2 then return false
  i ← 2
  while i × i ≤ n do
     if n mod i = 0 then return false
     i ← i + 1
  return true
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(√n)',
      worst: 'O(√n)',
      space: 'O(1)',
      note: 'Only divisors up to √n need testing, so a 32-bit integer needs at most about 46,341 checks.',
    },
    useCases: ['Cryptography and key generation', 'Learning early-exit loops and divisibility'],
    walkthrough: [
      {
        title: 'Reject small values',
        detail: '0 and 1 are not prime, and negative numbers are rejected by the n < 2 check.',
      },
      {
        title: 'Stop at the square root',
        detail: 'If n has a factor larger than √n, it must also have a smaller partner factor.',
      },
      {
        title: 'Use a wider loop guard',
        detail: 'Both n and i use long long, so i * i cannot overflow while testing divisors.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read n = 29
Check i = 2: 29 % 2 != 0
Check i = 3: 29 % 3 != 0
Check i = 4: 29 % 4 != 0
Check i = 5: 29 % 5 != 0
i = 6 would be 36 > 29, so stop
Print "29 is a prime number."`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    long long n, i;
    int is_prime = 1;
    int scanned;

    scanned = scanf("%lld", &n);
    if (scanned == EOF) {
        printf("No input provided. Enter a number in STDIN.\n");
        return 0;
    }
    if (scanned != 1) {
        printf("Invalid input.\n");
        return 0;
    }
    if (n < 2) {
        printf("%lld is not a prime number.\n", n);
        return 0;
    }

    for (i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            is_prime = 0;
            break;
        }
    }

    if (is_prime) {
        printf("%lld is a prime number.\n", n);
    } else {
        printf("%lld is not a prime number.\n", n);
    }
    return 0;
}`,
    input: `29`,
    output: "29 is a prime number.\n",
    tags: ['experiment', 'CO1', 'algorithm', 'math', 'loops'],
  }),
  experiment({
    id: 'exp-1-fibonacci-series',
    title: 'EXP-1 · Fibonacci Series Algorithm',
    coTag: 'CO1',
    difficulty: 'Beginner',
    problem: 'Write an algorithm and a C program that prints the first n terms of the Fibonacci series.',
    approach:
      'Keep the two previous terms in variables a and b. Print a, compute the next term as a + b, then shift the pair forward for the next iteration.',
    analogy:
      'A rabbit population where each new pair is the sum of the previous two pairs. You only need to remember the last two counts.',
    steps: [
      'Start and read the number of terms n.',
      'If n is not positive, report invalid input.',
      'Set a = 0 and b = 1.',
      'Repeat n times: print a, then set next = a + b, a = b, b = next.',
      'Stop after the last term.',
    ],
    pseudocode: `procedure Fibonacci
  read n
  a ← 0
  b ← 1
  for i ← 1 to n do
     print a
     next ← a + b
     a ← b
     b ← next
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'One loop iteration per term and only three integer variables are needed.',
    },
    useCases: ['Teaching iterative sequences', 'Modelling growth patterns in nature and finance'],
    walkthrough: [
      {
        title: 'Seed the sequence',
        detail: 'The first two terms are 0 and 1, stored in a and b.',
      },
      {
        title: 'Print before shifting',
        detail: 'The current a is printed, then the pair moves forward so no term is repeated or skipped.',
      },
      {
        title: 'Avoid recomputation',
        detail: 'Keeping only two values makes this O(n) instead of the exponential naive recursion.',
      },
    ],
    visualizer: {
      kind: 'dp-table',
      n: 10,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, i;
    unsigned long long a = 0, b = 1, next;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1) {
        printf("Please enter a positive number of terms.\n");
        return 1;
    }

    printf("Fibonacci series:");
    for (i = 0; i < n; i++) {
        printf(" %llu", a);
        next = a + b;
        a = b;
        b = next;
    }
    printf("\n");
    return 0;
}`,
    input: `10`,
    output: "Fibonacci series: 0 1 1 2 3 5 8 13 21 34\n",
    tags: ['experiment', 'CO1', 'algorithm', 'loops', 'sequences'],
  }),

  experiment({
    id: 'exp-2-name-and-age',
    title: 'EXP-2 · Print Name and Age',
    coTag: 'CO2',
    difficulty: 'Beginner',
    problem: 'Translate the algorithm into a C program that reads a name and an age, then prints both values.',
    approach:
      'Read the name as a full line with fgets so spaces are preserved, remove the trailing newline, then read the integer age with scanf and print both fields.',
    analogy:
      'Filling a label with two separate boxes: one wide box for the name and one small box for the age.',
    steps: [
      'Start the program.',
      'Read the name into a character array with fgets.',
      'Remove the newline character from the name.',
      'Read the age as an integer.',
      'Print the name and age on separate lines.',
    ],
    pseudocode: `procedure NameAndAge
  read name line
  remove trailing newline
  read age
  print "Name: " + name
  print "Age: " + age
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      note: 'The name is copied once, so time and space grow with the number of characters in the name.',
    },
    useCases: ['Reading user profiles', 'Learning safe string input in C'],
    walkthrough: [
      {
        title: 'Use fgets, not gets',
        detail: 'fgets receives the buffer size and cannot write past the end of the array.',
      },
      {
        title: 'Strip the newline',
        detail: 'strcspn finds the first \\r or \\n so the printed name does not break the line early.',
      },
      {
        title: 'Read the age separately',
        detail: 'scanf("%d", &age) skips leading whitespace and reads one integer.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read name = "Priyangshu Sen"
Remove the trailing newline
Read age = 21
Print "Name: Priyangshu Sen"
Print "Age: 21"`,
    },
    code: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char name[100];
    int age;

    /* Read the full name, including spaces. */
    if (fgets(name, sizeof name, stdin) == NULL) {
        return 1;
    }
    name[strcspn(name, "\r\n")] = '\0';

    /* Read the age after the name line. */
    if (scanf("%d", &age) != 1) {
        printf("Invalid age.\n");
        return 1;
    }

    printf("Name: %s\n", name);
    printf("Age: %d\n", age);
    return 0;
}`,
    input: `Priyangshu Sen
21`,
    output: "Name: Priyangshu Sen\nAge: 21\n",
    tags: ['experiment', 'CO2', 'input-output', 'strings'],
  }),
  experiment({
    id: 'exp-2-sum-two-numbers',
    title: 'EXP-2 · Sum of Two User Numbers',
    coTag: 'CO2',
    difficulty: 'Beginner',
    problem: 'Translate the algorithm into a C program that reads two numbers from the user and prints their sum.',
    approach:
      'Read two integers with a checked scanf call, add them in a separate variable, and print the result with a clear label.',
    analogy:
      'A cashier entering two item prices and letting the register add them before printing the bill.',
    steps: [
      'Start the program.',
      'Prompt the user for two integers.',
      'Read both values and verify that scanf converted two items.',
      'Compute sum = first + second.',
      'Print the sum.',
    ],
    pseudocode: `procedure UserSum
  read first
  read second
  sum ← first + second
  print sum
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'One addition and three integer variables give constant time and space.',
    },
    useCases: ['Point-of-sale totals', 'Learning checked user input in C'],
    walkthrough: [
      {
        title: 'Check the conversion count',
        detail: 'scanf returns the number of successfully converted values; it must be 2 here.',
      },
      {
        title: 'Store the result',
        detail: 'A separate sum variable keeps the input values available for debugging.',
      },
      {
        title: 'Print one line',
        detail: 'The output label makes the result easy to compare with the expected output.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read first = 25
Read second = 17
sum = 25 + 17 = 42
Print "Sum = 42"`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int first, second, sum;

    printf("Enter two integers: ");
    if (scanf("%d %d", &first, &second) != 2) {
        printf("\nInvalid input.\n");
        return 1;
    }

    sum = first + second;
    printf("Sum = %d\n", sum);
    return 0;
}`,
    input: `25 17`,
    output: "Enter two integers: Sum = 42\n",
    tags: ['experiment', 'CO2', 'input-output', 'arithmetic'],
  }),
  experiment({
    id: 'exp-2-simple-compound-interest',
    title: 'EXP-2 · Simple and Compound Interest',
    coTag: 'CO2',
    difficulty: 'Intermediate',
    problem: 'Compute simple interest and compound interest for a principal amount, annual rate, and number of years.',
    approach:
      'Read principal, rate, and integer years. Simple interest is P × R × T / 100. Compound interest is built by multiplying the amount by (1 + R/100) once per year, avoiding pow().',
    analogy:
      'Simple interest is a flat fee paid on the original deposit. Compound interest is a snowball: each year the interest is added to the snowball, so the next year earns interest too.',
    steps: [
      'Start and read principal, rate, and years.',
      'Compute simple interest = principal × rate × years / 100.',
      'Set amount = principal.',
      'Repeat once per year: amount = amount × (1 + rate / 100).',
      'Compound interest = amount − principal; print both results.',
    ],
    pseudocode: `procedure Interest
  read principal, rate, years
  simple ← principal × rate × years / 100
  amount ← principal
  for i ← 1 to years do
     amount ← amount × (1 + rate / 100)
  compound ← amount − principal
  print simple, compound
end procedure`,
    complexity: {
      best: 'O(t)',
      average: 'O(t)',
      worst: 'O(t)',
      space: 'O(1)',
      note: 'The compound loop runs once per year t; only a few floating-point variables are used.',
    },
    useCases: ['Bank deposit projections', 'Learning floating-point arithmetic and loops'],
    walkthrough: [
      {
        title: 'Simple interest first',
        detail: 'The formula uses the original principal for every year, so it grows linearly.',
      },
      {
        title: 'Compound by repeated multiplication',
        detail: 'Multiplying amount by (1 + rate / 100) each year gives the same result as pow without math.h.',
      },
      {
        title: 'Print two decimals',
        detail: 'The %.2f format keeps the money output consistent with the question.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read principal = 1000, rate = 5, years = 2
simple = 1000 × 5 × 2 / 100 = 100.00
amount year 1 = 1000 × 1.05 = 1050.00
amount year 2 = 1050 × 1.05 = 1102.50
compound = 1102.50 - 1000 = 102.50`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    double principal, rate;
    int years, i;
    double simple, amount, compound;

    if (scanf("%lf %lf %d", &principal, &rate, &years) != 3) {
        printf("Invalid input.\n");
        return 1;
    }
    if (principal < 0.0 || rate < 0.0 || years < 0) {
        printf("Principal, rate, and years must be non-negative.\n");
        return 1;
    }

    simple = principal * rate * years / 100.0;

    amount = principal;
    for (i = 0; i < years; i++) {
        amount = amount * (1.0 + rate / 100.0);
    }
    compound = amount - principal;

    printf("Simple Interest = %.2f\n", simple);
    printf("Compound Interest = %.2f\n", compound);
    return 0;
}`,
    input: `1000 5 2`,
    output: "Simple Interest = 100.00\nCompound Interest = 102.50\n",
    tags: ['experiment', 'CO2', 'arithmetic', 'loops'],
  }),

  experiment({
    id: 'exp-3-even-odd',
    title: 'EXP-3 · Even or Odd',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Use an if-else decision block to check whether an integer is even or odd.',
    approach:
      'The remainder operator n % 2 is zero for every even number and one or minus one for an odd number. Branch on that remainder and print the matching message.',
    analogy:
      'Pairing socks: if every sock has a partner, the count is even; one leftover sock means the count is odd.',
    steps: [
      'Start and read an integer n.',
      'Compute remainder = n % 2.',
      'If remainder is zero, print that n is even.',
      'Otherwise print that n is odd.',
      'Stop.',
    ],
    pseudocode: `procedure EvenOdd
  read n
  if n mod 2 = 0 then
     print n + " is even"
  else
     print n + " is odd"
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'One modulo operation and one branch are enough for any integer.',
    },
    useCases: ['Validating turn order in games', 'Learning if-else branching in C'],
    walkthrough: [
      {
        title: 'Remainder decides',
        detail: 'n % 2 is zero exactly when n is divisible by two.',
      },
      {
        title: 'Negative numbers work too',
        detail: 'C keeps the sign of the dividend, but zero is still zero, so the even test remains correct.',
      },
      {
        title: 'Two clear branches',
        detail: 'The if and else blocks print exactly one result.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read n = 42
remainder = 42 % 2 = 0
remainder is 0, so the number is even
Print "42 is even."`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }

    if (n % 2 == 0) {
        printf("%d is even.\n", n);
    } else {
        printf("%d is odd.\n", n);
    }
    return 0;
}`,
    input: `42`,
    output: "42 is even.\n",
    tags: ['experiment', 'CO3', 'decision', 'if-else'],
  }),
  experiment({
    id: 'exp-3-leap-year',
    title: 'EXP-3 · Leap Year Check',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Use an if-else decision block to check whether a year is a leap year.',
    approach:
      'A year is a leap year if it is divisible by 400, or divisible by 4 but not by 100. Combine those conditions with logical OR and AND.',
    analogy:
      'The calendar adds an extra day almost every four years, but skips century years unless they are divisible by 400.',
    steps: [
      'Start and read the year.',
      'If the year is not positive, report invalid input.',
      'If year % 400 is zero, it is a leap year.',
      'Otherwise, if year % 4 is zero and year % 100 is not zero, it is a leap year.',
      'Otherwise it is not a leap year.',
    ],
    pseudocode: `procedure LeapYear
  read year
  if year mod 400 = 0 then leap ← true
  else if year mod 4 = 0 and year mod 100 ≠ 0 then leap ← true
  else leap ← false
  print leap
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'At most three modulo operations are needed.',
    },
    useCases: ['Calendar and scheduling programs', 'Learning compound boolean conditions'],
    walkthrough: [
      {
        title: 'The 400 rule comes first',
        detail: 'Years such as 2000 are leap years even though they are divisible by 100.',
      },
      {
        title: 'The 100 rule',
        detail: 'Years such as 1900 are not leap years because they are divisible by 100 but not 400.',
      },
      {
        title: 'Short-circuit evaluation',
        detail: 'C stops evaluating an AND expression as soon as one side is false.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read year = 2024
2024 % 400 = 24, not zero
2024 % 4 = 0 and 2024 % 100 = 24, so leap = true
Print "2024 is a leap year."`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int year;

    if (scanf("%d", &year) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (year <= 0) {
        printf("Please enter a positive year.\n");
        return 1;
    }

    if (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)) {
        printf("%d is a leap year.\n", year);
    } else {
        printf("%d is not a leap year.\n", year);
    }
    return 0;
}`,
    input: `2024`,
    output: "2024 is a leap year.\n",
    tags: ['experiment', 'CO3', 'decision', 'calendar'],
  }),
  experiment({
    id: 'exp-3-toggle-case',
    title: 'EXP-3 · Toggle Upper and Lower Case',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Convert each alphabet in a string from upper case to lower case and vice versa, leaving digits and symbols unchanged.',
    approach:
      'Read a full line, then walk through it one character at a time. Use ctype.h helpers to detect letters and swap their case; leave every other character as it is.',
    analogy:
      'A light switch for each letter: if the light is on (upper case), turn it off (lower case), and if it is off, turn it on.',
    steps: [
      'Start and read a line of text.',
      'Remove the trailing newline.',
      'For each character, test whether it is upper case or lower case.',
      'Convert upper to lower and lower to upper; leave other characters unchanged.',
      'Print the converted string.',
    ],
    pseudocode: `procedure ToggleCase
  read text
  for each character c in text do
     if c is upper then c ← lower(c)
     else if c is lower then c ← upper(c)
  print text
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      note: 'Every character is visited once; the input buffer uses space proportional to the line length.',
    },
    useCases: ['Text formatting utilities', 'Learning character classification in C'],
    walkthrough: [
      {
        title: 'Cast before ctype calls',
        detail: 'Passing (unsigned char) avoids undefined behavior for negative char values.',
      },
      {
        title: 'Only letters change',
        detail: 'Digits, spaces, and punctuation fail both letter tests and are copied unchanged.',
      },
      {
        title: 'One pass',
        detail: 'The conversion happens in place, so no second string is needed.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read "CodeLearn 2026"
'C' is upper, so it becomes 'c'
'o' is lower, so it becomes 'O'
Continue for every letter, leaving the digits unchanged
Print "cODE lEARN 2026"`,
    },
    code: String.raw`#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char text[200];
    size_t i;

    if (fgets(text, sizeof text, stdin) == NULL) {
        return 1;
    }
    text[strcspn(text, "\r\n")] = '\0';

    for (i = 0; text[i] != '\0'; i++) {
        unsigned char ch = (unsigned char)text[i];
        if (isupper(ch)) {
            text[i] = (char)tolower(ch);
        } else if (islower(ch)) {
            text[i] = (char)toupper(ch);
        }
    }

    printf("Converted: %s\n", text);
    return 0;
}`,
    input: `CodeLearn 2026`,
    output: "Converted: cODElEARN 2026\n",
    tags: ['experiment', 'CO3', 'strings', 'decision'],
  }),

  experiment({
    id: 'exp-4-calculator-switch',
    title: 'EXP-4 · Calculator Using switch-case',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Read two integer operands and one operator, then perform +, -, *, /, or % using a switch statement. Handle division and modulo by zero.',
    approach:
      'Read the operands and operator, then dispatch on the operator with switch. Each case computes one result and breaks; the division and modulo cases check for a zero divisor first.',
    analogy:
      'A calculator keypad: pressing a key selects exactly one operation, and the display shows that operation’s result.',
    steps: [
      'Start and read two integers and one operator.',
      'Switch on the operator character.',
      'For +, -, and *, compute and print directly.',
      'For / and %, check the divisor before computing.',
      'For any other character, print an invalid-operator message.',
    ],
    pseudocode: `procedure Calculator
  read a, b, op
  switch op do
     case '+': result ← a + b
     case '-': result ← a - b
     case '*': result ← a × b
     case '/': if b = 0 then error else result ← a / b
     case '%': if b = 0 then error else result ← a mod b
     default: invalid operator
  print result
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'switch selects one branch directly; the arithmetic itself is constant time.',
    },
    useCases: ['Simple menu-driven programs', 'Learning switch-case and error checks'],
    walkthrough: [
      {
        title: 'Read the operator safely',
        detail: 'The space before %c in the scanf format skips whitespace before the operator.',
      },
      {
        title: 'One case per operator',
        detail: 'Each case ends with break so execution does not fall through into the next case.',
      },
      {
        title: 'Guard the divisor',
        detail: 'Both / and % print an error when b is zero instead of crashing the program.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read a = 12, b = 7, op = '*'
switch selects case '*'
result = 12 * 7 = 84
break leaves the switch
Print "Result = 84"`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int a, b;
    char op;

    if (scanf("%d %d %c", &a, &b, &op) != 3) {
        printf("Invalid input.\n");
        return 1;
    }

    switch (op) {
        case '+':
            printf("Result = %d\n", a + b);
            break;
        case '-':
            printf("Result = %d\n", a - b);
            break;
        case '*':
            printf("Result = %d\n", a * b);
            break;
        case '/':
            if (b == 0) {
                printf("Error: division by zero.\n");
            } else {
                printf("Result = %d\n", a / b);
            }
            break;
        case '%':
            if (b == 0) {
                printf("Error: modulo by zero.\n");
            } else {
                printf("Result = %d\n", a % b);
            }
            break;
        default:
            printf("Invalid operator.\n");
            break;
    }
    return 0;
}`,
    input: `12 7 *`,
    output: "Result = 84\n",
    tags: ['experiment', 'CO3', 'switch-case', 'calculator'],
  }),
  experiment({
    id: 'exp-4-valid-date',
    title: 'EXP-4 · Validate a Date',
    coTag: 'CO3',
    difficulty: 'Intermediate',
    problem: 'Check whether an entered day, month, and year form a valid date, including leap-year February.',
    approach:
      'Use switch on the month to choose the maximum allowed day. February uses 29 in a leap year and 28 otherwise. Then check the day range and the month range.',
    analogy:
      'A calendar has different numbers of boxes for each month. February is the only month whose box count changes between leap and ordinary years.',
    steps: [
      'Start and read day, month, and year.',
      'Check that the year is positive and the month is between 1 and 12.',
      'Use switch to set the maximum day for the month.',
      'For February, choose 29 if the year is leap, otherwise 28.',
      'If the day is between 1 and the maximum, the date is valid.',
    ],
    pseudocode: `procedure ValidDate
  read day, month, year
  if year < 1 or month < 1 or month > 12 then invalid
  max ← daysInMonth(month, year)
  if day < 1 or day > max then invalid
  print valid
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'A single switch and a few comparisons validate any date.',
    },
    useCases: ['Form validation on websites', 'Learning switch-case with leap-year logic'],
    walkthrough: [
      {
        title: 'Month decides the limit',
        detail: 'The switch assigns 31, 30, 29, or 28 to max_day before the day check.',
      },
      {
        title: 'February needs the year',
        detail: 'The same leap-year rule from EXP-3 determines whether day 29 is allowed.',
      },
      {
        title: 'Reject impossible values',
        detail: 'Month 13, day 0, and 31 April are all rejected by the range checks.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read day = 29, month = 2, year = 2024
month 2 selects February
2024 is a leap year, so max day = 29
29 is between 1 and 29
Print "29/2/2024 is a valid date."`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int day, month, year;
    int max_day;
    int leap;

    if (scanf("%d %d %d", &day, &month, &year) != 3) {
        printf("Invalid input.\n");
        return 1;
    }

    leap = (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);

    switch (month) {
        case 1:
        case 3:
        case 5:
        case 7:
        case 8:
        case 10:
        case 12:
            max_day = 31;
            break;
        case 4:
        case 6:
        case 9:
        case 11:
            max_day = 30;
            break;
        case 2:
            max_day = leap ? 29 : 28;
            break;
        default:
            max_day = 0;
            break;
    }

    if (year < 1 || month < 1 || month > 12 || day < 1 || day > max_day) {
        printf("%d/%d/%d is not a valid date.\n", day, month, year);
    } else {
        printf("%d/%d/%d is a valid date.\n", day, month, year);
    }
    return 0;
}`,
    input: `29 2 2024`,
    output: "29/2/2024 is a valid date.\n",
    tags: ['experiment', 'CO3', 'switch-case', 'calendar'],
  }),

  experiment({
    id: 'exp-5-sum-of-digits',
    title: 'EXP-5 · Sum of Digits',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Use a loop to find the sum of the digits of a given integer.',
    approach:
      'Repeatedly take the last digit with n % 10, add it to a running total, and remove that digit with n / 10. The loop stops when n becomes zero.',
    analogy:
      'Taking coins out of a stack one at a time and adding each coin to a jar until the stack is empty.',
    steps: [
      'Start and read the integer.',
      'Keep a copy of the original value for printing.',
      'Make the working value non-negative.',
      'While the value is greater than zero, add value % 10 to sum and divide value by 10.',
      'Print the sum using the original value.',
    ],
    pseudocode: `procedure DigitSum
  read n
  original ← n
  if n < 0 then n ← −n
  sum ← 0
  while n > 0 do
     sum ← sum + (n mod 10)
     n ← n / 10
  print sum
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(log n)',
      worst: 'O(log n)',
      space: 'O(1)',
      note: 'Each division by 10 removes one decimal digit, so the loop runs once per digit.',
    },
    useCases: ['Digit-based puzzles and checksums', 'Learning while loops with integer division'],
    walkthrough: [
      {
        title: 'Extract the last digit',
        detail: 'n % 10 gives the digit in the units position.',
      },
      {
        title: 'Drop the last digit',
        detail: 'n / 10 performs integer division and shifts the remaining digits right.',
      },
      {
        title: 'Negative values',
        detail: 'The working copy is made positive, while the original value is kept for the output label.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read n = 4729
digit 9: sum = 0 + 9 = 9, n = 472
digit 2: sum = 9 + 2 = 11, n = 47
digit 7: sum = 11 + 7 = 18, n = 4
digit 4: sum = 18 + 4 = 22, n = 0
Print "Sum of digits of 4729 = 22"`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, original;
    unsigned int value;
    int sum = 0;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }

    original = n;
    /* Convert safely, including the most negative int. */
    if (n < 0) {
        value = (unsigned int)(-(n + 1)) + 1u;
    } else {
        value = (unsigned int)n;
    }

    while (value > 0) {
        sum += (int)(value % 10u);
        value /= 10u;
    }

    printf("Sum of digits of %d = %d\n", original, sum);
    return 0;
}`,
    input: `4729`,
    output: "Sum of digits of 4729 = 22\n",
    tags: ['experiment', 'CO3', 'loops', 'digits'],
  }),
  experiment({
    id: 'exp-5-decimal-to-binary',
    title: 'EXP-5 · Decimal to Binary',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Use a loop to convert a non-negative decimal integer into its binary representation.',
    approach:
      'Repeatedly divide the number by 2 and store the remainder. The remainders are produced from least significant to most significant, so print the stored digits in reverse order.',
    analogy:
      'Packing a number into binary boxes: each division by two decides the next bit from right to left, then you read the boxes from left to right.',
    steps: [
      'Start and read a non-negative integer.',
      'If the number is zero, print 0 and stop.',
      'While the number is greater than zero, store number % 2 and divide the number by 2.',
      'Print the stored bits in reverse order.',
      'Stop.',
    ],
    pseudocode: `procedure DecimalToBinary
  read n
  if n = 0 then print 0; stop
  count ← 0
  while n > 0 do
     bits[count] ← n mod 2
     count ← count + 1
     n ← n / 2
  for i ← count − 1 down to 0 do print bits[i]
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(log n)',
      worst: 'O(log n)',
      space: 'O(log n)',
      note: 'One bit is produced per division by two, so both the loop and the bit array grow with log₂ n.',
    },
    useCases: ['Understanding binary representation', 'Learning arrays and reverse-order output'],
    walkthrough: [
      {
        title: 'Collect remainders',
        detail: 'Each n % 2 is one binary digit, starting with the least significant bit.',
      },
      {
        title: 'Divide by two',
        detail: 'n /= 2 removes the bit that was just stored.',
      },
      {
        title: 'Reverse before printing',
        detail: 'The last remainder collected is the most significant bit, so the output loop runs backwards.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read n = 45
45 % 2 = 1, n = 22
22 % 2 = 0, n = 11
11 % 2 = 1, n = 5
5 % 2 = 1, n = 2
2 % 2 = 0, n = 1
1 % 2 = 1, n = 0
Read bits backwards: 101101
Print "Binary of 45 = 101101"`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, original;
    unsigned int value;
    int bits[32];
    int count = 0;
    int i;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 0) {
        printf("Please enter a non-negative number.\n");
        return 1;
    }

    original = n;
    if (n == 0) {
        printf("Binary of 0 = 0\n");
        return 0;
    }

    value = (unsigned int)n;
    while (value > 0 && count < 32) {
        bits[count] = (int)(value % 2u);
        count++;
        value /= 2u;
    }

    printf("Binary of %d = ", original);
    for (i = count - 1; i >= 0; i--) {
        printf("%d", bits[i]);
    }
    printf("\n");
    return 0;
}`,
    input: `45`,
    output: "Binary of 45 = 101101\n",
    tags: ['experiment', 'CO3', 'loops', 'binary'],
  }),
  experiment({
    id: 'exp-5-gcd-two-numbers',
    title: 'EXP-5 · GCD of Two Numbers',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Use a loop to find the greatest common divisor of two input numbers.',
    approach:
      'Euclid’s algorithm replaces the pair (a, b) with (b, a % b) until b becomes zero. The remaining a is the greatest common divisor.',
    analogy:
      'Cutting two strips into the largest identical tiles: keep subtracting the shorter strip from the longer one until they match.',
    steps: [
      'Start and read two integers a and b.',
      'Make both values non-negative.',
      'While b is not zero, compute remainder = a % b, set a = b, and set b = remainder.',
      'Print a as the GCD.',
      'Stop.',
    ],
    pseudocode: `procedure GCD
  read a, b
  while b ≠ 0 do
     remainder ← a mod b
     a ← b
     b ← remainder
  print a
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(log min(a, b))',
      worst: 'O(log min(a, b))',
      space: 'O(1)',
      note: 'Each modulo step shrinks the pair; consecutive Fibonacci numbers give the worst case.',
    },
    useCases: ['Simplifying fractions', 'Scheduling repeating events'],
    walkthrough: [
      {
        title: 'Modulo shrinks the pair',
        detail: 'The remainder is always smaller than b, so the loop cannot run forever.',
      },
      {
        title: 'Shift the values',
        detail: 'The old divisor becomes the new dividend and the remainder becomes the new divisor.',
      },
      {
        title: 'Zero cases',
        detail: 'gcd(a, 0) is a; the program also reports that gcd(0, 0) is undefined.',
      },
    ],
    visualizer: {
      kind: 'numbers',
      a: 48,
      b: 18,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int a, b;
    unsigned int x, y, remainder;

    if (scanf("%d %d", &a, &b) != 2) {
        printf("Invalid input.\n");
        return 1;
    }

    if (a < 0) {
        x = (unsigned int)(-(a + 1)) + 1u;
    } else {
        x = (unsigned int)a;
    }
    if (b < 0) {
        y = (unsigned int)(-(b + 1)) + 1u;
    } else {
        y = (unsigned int)b;
    }

    if (x == 0u && y == 0u) {
        printf("GCD of 0 and 0 is undefined.\n");
        return 0;
    }

    while (y != 0u) {
        remainder = x % y;
        x = y;
        y = remainder;
    }

    printf("GCD of %d and %d = %u\n", a, b, x);
    return 0;
}`,
    input: `48 18`,
    output: "GCD of 48 and 18 = 6\n",
    tags: ['experiment', 'CO3', 'loops', 'gcd'],
  }),

  experiment({
    id: 'exp-6-star-triangle',
    title: 'EXP-6 · Star Triangle and Mirrored Triangle',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Print a right-angled star triangle and its right-aligned mirrored version for N rows (default N = 5).',
    approach:
      'The outer loop chooses the row. The normal triangle prints i stars. The mirrored version first prints N − i spaces and then i stars, so the stars line up on the right.',
    analogy:
      'Stacking blocks from the left edge, then repeating the stack against the right wall of a shelf.',
    steps: [
      'Start and read N.',
      'For row i = 1 to N, print i stars and a newline.',
      'Print a blank line.',
      'For row i = 1 to N, print N − i spaces, then i stars, then a newline.',
      'Stop.',
    ],
    pseudocode: `procedure StarTriangles
  read n
  for i ← 1 to n do
     print i stars
  print blank line
  for i ← 1 to n do
     print (n − i) spaces
     print i stars
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'The total number of printed characters is 1 + 2 + … + n for each triangle, which is O(n²).',
    },
    useCases: ['Practising nested loops', 'Terminal and console art'],
    walkthrough: [
      {
        title: 'Outer loop = row',
        detail: 'i runs from 1 to N and controls how many stars the row receives.',
      },
      {
        title: 'Inner loop = column',
        detail: 'The inner loop repeats the star or space character for the current row.',
      },
      {
        title: 'Mirror with spaces',
        detail: 'Printing N − i leading spaces pushes the stars to the right edge.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Right triangle:
*
**
***
****
*****

Mirrored right triangle:
    *
   **
  ***
 ****
*****`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, i, j;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1) {
        printf("Please enter a positive N.\n");
        return 1;
    }

    printf("Right triangle:\n");
    for (i = 1; i <= n; i++) {
        for (j = 1; j <= i; j++) {
            putchar('*');
        }
        putchar('\n');
    }

    printf("\nMirrored right triangle:\n");
    for (i = 1; i <= n; i++) {
        for (j = 1; j <= n - i; j++) {
            putchar(' ');
        }
        for (j = 1; j <= i; j++) {
            putchar('*');
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `5`,
    output: "Right triangle:\n*\n**\n***\n****\n*****\n\nMirrored right triangle:\n    *\n   **\n  ***\n ****\n*****\n",
    tags: ['experiment', 'CO3', 'patterns', 'nested-loops'],
  }),
  experiment({
    id: 'exp-6-number-pattern',
    title: 'EXP-6 · Number Pattern',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Print the number pattern 1 / 12 / 234 / 3456 / 45678 for N = 5 rows.',
    approach:
      'Row i starts at i and prints i consecutive numbers, ending at 2i − 1. An inner loop from i to 2i − 1 produces the required digits.',
    analogy:
      'Each row is a sliding window that starts one number later and contains one more number than the row above.',
    steps: [
      'Start and read N.',
      'For row i = 1 to N, set start = i.',
      'Print numbers from start to 2i − 1 without spaces.',
      'Move to the next line after each row.',
      'Stop.',
    ],
    pseudocode: `procedure NumberPattern
  read n
  for i ← 1 to n do
     for value ← i to 2i − 1 do
        print value
     print newline
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'Row i prints i values, so the total is n(n + 1) / 2 values.',
    },
    useCases: ['Practising loop bounds', 'Number-based console patterns'],
    walkthrough: [
      {
        title: 'Row start',
        detail: 'Row 1 starts at 1, row 2 at 2, and row 5 at 5.',
      },
      {
        title: 'Row end',
        detail: 'The upper bound 2i − 1 gives exactly i values for every row.',
      },
      {
        title: 'No separators',
        detail: 'The digits are printed directly next to each other, as required by the pattern.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `1
12
234
3456
45678`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, i, value;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1) {
        printf("Please enter a positive N.\n");
        return 1;
    }

    for (i = 1; i <= n; i++) {
        for (value = i; value <= 2 * i - 1; value++) {
            printf("%d", value);
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `5`,
    output: "1\n23\n345\n4567\n56789\n",
    tags: ['experiment', 'CO3', 'patterns', 'nested-loops'],
  }),
  experiment({
    id: 'exp-6-alphabet-pyramid',
    title: 'EXP-6 · Right-Aligned Alphabet Pyramid',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Print a right-aligned alphabet pyramid where row i contains the first i letters separated by spaces.',
    approach:
      'For row i, print N − i leading spaces, then print letters from a up to the i-th letter. A space is printed before every letter except the first in the row.',
    analogy:
      'A staircase of letters: each step starts further left and contains one more letter than the step above.',
    steps: [
      'Start and read N.',
      'For row i = 1 to N, print N − i spaces.',
      'Print letters a through the i-th letter, separated by single spaces.',
      'Print a newline after the row.',
      'Stop.',
    ],
    pseudocode: `procedure AlphabetPyramid
  read n
  for i ← 1 to n do
     print (n − i) spaces
     for j ← 0 to i − 1 do
        if j > 0 then print a space
        print letter (a + j)
     print newline
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'The printed rows contain 1 + 2 + … + n letters, plus their separating spaces.',
    },
    useCases: ['Learning character arithmetic', 'Practising aligned console output'],
    walkthrough: [
      {
        title: 'Leading spaces align the row',
        detail: 'N − i spaces push row i into a pyramid shape.',
      },
      {
        title: 'Character arithmetic',
        detail: 'The expression (char)(\'a\' + j) walks through the alphabet without a lookup table.',
      },
      {
        title: 'Spacing between letters',
        detail: 'The first letter has no leading space; every later letter gets one.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `    a
   a b
  a b c
 a b c d
a b c d e`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, i, j;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1 || n > 26) {
        printf("Please enter N between 1 and 26.\n");
        return 1;
    }

    for (i = 1; i <= n; i++) {
        for (j = 1; j <= n - i; j++) {
            putchar(' ');
        }
        for (j = 0; j < i; j++) {
            if (j > 0) {
                putchar(' ');
            }
            putchar((char)('a' + j));
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `5`,
    output: "    a\n   a b\n  a b c\n a b c d\na b c d e\n",
    tags: ['experiment', 'CO3', 'patterns', 'characters'],
  }),
  experiment({
    id: 'exp-6-parallelogram-stars',
    title: 'EXP-6 · Slanted Star Parallelogram',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Print N rows of N stars, shifting each row one space to the right to form a slanted parallelogram.',
    approach:
      'For each row i, print i leading spaces, then print N stars. The leading-space count grows by one per row, so the block leans to the right.',
    analogy:
      'A stack of identical cards where each card is pushed slightly to the right of the one above it.',
    steps: [
      'Start and read N.',
      'For row i = 0 to N − 1, print i spaces.',
      'Print N stars on the same line.',
      'Print a newline after the row.',
      'Stop.',
    ],
    pseudocode: `procedure Parallelogram
  read n
  for i ← 0 to n − 1 do
     print i spaces
     print n stars
     print newline
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'There are N rows and each row prints O(N) characters.',
    },
    useCases: ['Learning offsets in nested loops', 'Simple terminal graphics'],
    walkthrough: [
      {
        title: 'Row offset',
        detail: 'The outer loop variable i is also the number of leading spaces.',
      },
      {
        title: 'Fixed width',
        detail: 'Every row prints exactly N stars, so all rows have the same length.',
      },
      {
        title: 'Diagonal edge',
        detail: 'The increasing indentation creates the slanted left edge.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `*****
 *****
  *****
   *****
    *****`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, i, j;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1) {
        printf("Please enter a positive N.\n");
        return 1;
    }

    for (i = 0; i < n; i++) {
        for (j = 0; j < i; j++) {
            putchar(' ');
        }
        for (j = 0; j < n; j++) {
            putchar('*');
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `5`,
    output: "*****\n *****\n  *****\n   *****\n    *****\n",
    tags: ['experiment', 'CO3', 'patterns', 'nested-loops'],
  }),
  experiment({
    id: 'exp-6-binary-triangle',
    title: 'EXP-6 · Binary Triangle',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Print a binary triangle where each row alternates 0 and 1, and the first value alternates by row.',
    approach:
      'Row i starts with 1 when i is odd and 0 when i is even. Each subsequent value in the row flips between 0 and 1, producing the required alternating pattern.',
    analogy:
      'A row of light switches: the first switch follows the row number, and every next switch toggles the previous one.',
    steps: [
      'Start and read N.',
      'For row i = 1 to N, set value = 1 if i is odd, otherwise 0.',
      'Print i values, flipping value after each print.',
      'Print a newline after the row.',
      'Stop.',
    ],
    pseudocode: `procedure BinaryTriangle
  read n
  for i ← 1 to n do
     value ← i mod 2
     for j ← 1 to i do
        print value
        value ← 1 − value
     print newline
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'Row i prints i values, so the total is O(n²).',
    },
    useCases: ['Learning parity and toggling', 'Binary-themed console art'],
    walkthrough: [
      {
        title: 'Row parity chooses the start',
        detail: 'Odd rows start at 1 and even rows start at 0.',
      },
      {
        title: 'Toggle each step',
        detail: 'value = 1 - value flips between the only two possible digits.',
      },
      {
        title: 'Spaces between values',
        detail: 'Every value after the first is preceded by a space for readability.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `1
0 1
1 0 1
0 1 0 1
1 0 1 0 1`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, i, j, value;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1) {
        printf("Please enter a positive N.\n");
        return 1;
    }

    for (i = 1; i <= n; i++) {
        value = i % 2;
        for (j = 1; j <= i; j++) {
            if (j > 1) {
                putchar(' ');
            }
            printf("%d", value);
            value = 1 - value;
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `5`,
    output: "1\n0 1\n1 0 1\n0 1 0 1\n1 0 1 0 1\n",
    tags: ['experiment', 'CO3', 'patterns', 'binary'],
  }),
  experiment({
    id: 'exp-6-floyds-triangle',
    title: 'EXP-6 · Floyd’s Triangle',
    coTag: 'CO3',
    difficulty: 'Beginner',
    problem: 'Print Floyd’s triangle with consecutive natural numbers, where row i contains i numbers.',
    approach:
      'Keep one running counter starting at 1. For every row, print the next i values and increment the counter after each print.',
    analogy:
      'Dealing cards into rows: row one gets one card, row two gets the next two cards, and the deck counter never resets.',
    steps: [
      'Start and read N.',
      'Set value = 1.',
      'For row i = 1 to N, print i consecutive values, incrementing value each time.',
      'Print a newline after each row.',
      'Stop.',
    ],
    pseudocode: `procedure FloydTriangle
  read n
  value ← 1
  for i ← 1 to n do
     for j ← 1 to i do
        print value
        value ← value + 1
     print newline
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'The triangle prints n(n + 1) / 2 numbers and needs one counter.',
    },
    useCases: ['Practising nested loops', 'Number-pattern exercises'],
    walkthrough: [
      {
        title: 'One shared counter',
        detail: 'value is declared outside both loops and increases across rows.',
      },
      {
        title: 'Row length',
        detail: 'The inner loop runs exactly i times for row i.',
      },
      {
        title: 'Readable spacing',
        detail: 'A space is printed before every number except the first in each row.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `1
2 3
4 5 6
7 8 9 10
11 12 13 14 15`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, i, j, value = 1;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1) {
        printf("Please enter a positive N.\n");
        return 1;
    }

    for (i = 1; i <= n; i++) {
        for (j = 1; j <= i; j++) {
            if (j > 1) {
                putchar(' ');
            }
            printf("%d", value);
            value++;
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `5`,
    output: "1\n2 3\n4 5 6\n7 8 9 10\n11 12 13 14 15\n",
    tags: ['experiment', 'CO3', 'patterns', 'nested-loops'],
  }),
  experiment({
    id: 'exp-6-hourglass-stars',
    title: 'EXP-6 · Symmetric Star Hourglass',
    coTag: 'CO3',
    difficulty: 'Intermediate',
    problem: 'Print a symmetric hourglass made of stars. The source sheet is blurry, so this implementation uses the most reasonable symmetric hourglass interpretation (odd N, default 5).',
    approach:
      'The top half shrinks from N stars to one star by adding one leading space and removing two stars per row. The bottom half mirrors the top by running the same widths in reverse.',
    analogy:
      'An hourglass: sand starts wide at the top, narrows to the centre, then widens again at the bottom.',
    steps: [
      'Start and read N.',
      'If N is even, reduce it by one so the hourglass has a single centre star.',
      'Print the top half from N stars down to 1 star, adding one leading space per row.',
      'Print the bottom half from 3 stars back up to N stars.',
      'Stop.',
    ],
    pseudocode: `procedure Hourglass
  read n
  if n is even then n ← n − 1
  mid ← n / 2
  for i ← 0 to mid do
     print i spaces
     print (n − 2i) stars
  for i ← mid − 1 down to 0 do
     print i spaces
     print (n − 2i) stars
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'The two halves together print O(n²) star and space characters.',
    },
    useCases: ['Learning mirrored loop bounds', 'Creating symmetric ASCII art'],
    walkthrough: [
      {
        title: 'Assumption documented',
        detail: 'The blurry sheet is interpreted as a symmetric hourglass; even inputs are reduced to the nearest odd number.',
      },
      {
        title: 'Shrinking top half',
        detail: 'Row i has i leading spaces and N − 2i stars, so the star count drops by two.',
      },
      {
        title: 'Mirrored bottom half',
        detail: 'The second loop runs the same widths in reverse to complete the symmetry.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `*****
 ***
  *
 ***
*****`,
    },
    code: String.raw`#include <stdio.h>

int main(void) {
    int n, rows, mid, i, j;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1) {
        printf("Please enter a positive N.\n");
        return 1;
    }

    /* The symmetric hourglass needs an odd number of rows. */
    rows = (n % 2 == 0) ? n - 1 : n;
    if (rows < 1) {
        rows = 1;
    }
    mid = rows / 2;

    for (i = 0; i <= mid; i++) {
        for (j = 0; j < i; j++) {
            putchar(' ');
        }
        for (j = 0; j < rows - 2 * i; j++) {
            putchar('*');
        }
        putchar('\n');
    }
    for (i = mid - 1; i >= 0; i--) {
        for (j = 0; j < i; j++) {
            putchar(' ');
        }
        for (j = 0; j < rows - 2 * i; j++) {
            putchar('*');
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `5`,
    output: "*****\n ***\n  *\n ***\n*****\n",
    tags: ['experiment', 'CO3', 'patterns', 'ascii-art'],
  }),

  experiment({
    id: 'exp-7-prime-series-function',
    title: 'EXP-7 · Prime Series with a Function',
    coTag: 'CO5',
    difficulty: 'Intermediate',
    problem: 'Find and print all prime numbers from 1 to n using a function and call by value.',
    approach:
      'Write isPrime(value) as a separate function. main passes each candidate by value; the function checks divisibility up to the square root and returns 1 or 0.',
    analogy:
      'A quality-control station: each candidate number is sent to the station, inspected independently, and returns a pass or fail sticker.',
    steps: [
      'Start and read n.',
      'For each value from 2 to n, call isPrime(value).',
      'Inside isPrime, reject values below 2.',
      'Test divisors from 2 up to the square root; return 0 if any divides the value.',
      'Return 1 for primes, and print every value that passes.',
    ],
    pseudocode: `function isPrime(value)
  if value < 2 then return false
  for i ← 2 while i × i ≤ value do
     if value mod i = 0 then return false
  return true

procedure PrimeSeries
  read n
  for value ← 1 to n do
     if isPrime(value) then print value
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n√n)',
      worst: 'O(n√n)',
      space: 'O(1)',
      note: 'Each candidate costs O(√value), so testing all values up to n costs O(n√n) in the worst case.',
    },
    useCases: ['Generating prime lists for number theory', 'Learning call by value and helper functions'],
    walkthrough: [
      {
        title: 'Call by value',
        detail: 'isPrime receives a copy of value, so the function cannot change the caller’s loop variable.',
      },
      {
        title: 'Square-root bound',
        detail: 'A composite value must have a factor at or below its square root.',
      },
      {
        title: 'Clean printing',
        detail: 'A space is printed before each prime, giving one tidy line without a trailing space.',
      },
    ],
    visualizer: {
      kind: 'numbers',
      n: 20,
    },
    code: String.raw`#include <stdio.h>

/* Call by value: the function receives a copy of value. */
int isPrime(int value) {
    int i;
    if (value < 2) {
        return 0;
    }
    for (i = 2; (long long)i * i <= value; i++) {
        if (value % i == 0) {
            return 0;
        }
    }
    return 1;
}

int main(void) {
    int n, value;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1) {
        printf("Please enter a positive N.\n");
        return 1;
    }

    printf("Primes between 1 and %d:", n);
    for (value = 1; value <= n; value++) {
        if (isPrime(value)) {
            printf(" %d", value);
        }
    }
    printf("\n");
    return 0;
}`,
    input: `20`,
    output: "Primes between 1 and 20: 2 3 5 7 11 13 17 19\n",
    tags: ['experiment', 'CO5', 'functions', 'call-by-value', 'primes'],
  }),
  experiment({
    id: 'exp-7-fibonacci-pointers',
    title: 'EXP-7 · Fibonacci with Pointers',
    coTag: 'CO5',
    difficulty: 'Intermediate',
    problem: 'Print the Fibonacci series using a function that updates two values through pointers (call by reference).',
    approach:
      'main owns two variables a and b. The function receives their addresses, prints the current a, computes the next value, and updates both variables through the pointers.',
    analogy:
      'Two shared whiteboard markers: the function writes the next two values directly on the caller’s whiteboard instead of keeping private copies.',
    steps: [
      'Start and read the number of terms.',
      'Set a = 0 and b = 1 in main.',
      'Call fibonacci(n, &a, &b).',
      'Inside the function, print *a, compute next = *a + *b, then update *a and *b.',
      'Repeat for n terms; main sees the final updated values.',
    ],
    pseudocode: `procedure FibonacciRef(n, pointer a, pointer b)
  for i ← 1 to n do
     print *a
     next ← *a + *b
     *a ← *b
     *b ← next

procedure Main
  read n
  a ← 0
  b ← 1
  FibonacciRef(n, &a, &b)
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'The function performs one loop iteration per term and changes only two caller-owned variables.',
    },
    useCases: ['Demonstrating pointers and call by reference', 'Generating sequences without global state'],
    walkthrough: [
      {
        title: 'Pass addresses',
        detail: 'The call fibonacci(n, &a, &b) gives the function permission to modify main’s variables.',
      },
      {
        title: 'Dereference to read and write',
        detail: '*a reads the current term, and *a = *b writes the next value through the pointer.',
      },
      {
        title: 'No return value needed',
        detail: 'The updated values remain visible in main because they live in main’s stack frame.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `main: a = 0, b = 1
Print *a = 0; next = 0 + 1 = 1; *a = 1, *b = 1
Print *a = 1; next = 1 + 1 = 2; *a = 1, *b = 2
Print *a = 1; next = 1 + 2 = 3; *a = 2, *b = 3
Continue until 10 terms are printed
Print "Fibonacci series: 0 1 1 2 3 5 8 13 21 34"`,
    },
    code: String.raw`#include <stdio.h>

/* Call by reference: a and b point to main's variables. */
void fibonacci(int terms, unsigned long long *a, unsigned long long *b) {
    int i;
    for (i = 0; i < terms; i++) {
        unsigned long long next;
        if (i > 0) {
            putchar(' ');
        }
        printf("%llu", *a);
        next = *a + *b;
        *a = *b;
        *b = next;
    }
    putchar('\n');
}

int main(void) {
    int n;
    unsigned long long a = 0, b = 1;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 0) {
        printf("Please enter a non-negative number of terms.\n");
        return 1;
    }

    printf("Fibonacci series: ");
    fibonacci(n, &a, &b);
    return 0;
}`,
    input: `10`,
    output: "Fibonacci series: 0 1 1 2 3 5 8 13 21 34\n",
    tags: ['experiment', 'CO5', 'functions', 'pointers', 'call-by-reference'],
  }),

  experiment({
    id: 'exp-8-factorial-recursion',
    title: 'EXP-8 · Factorial Using Recursion',
    coTag: 'CO5',
    difficulty: 'Beginner',
    problem: 'Find the factorial of a given number using a recursive function.',
    approach:
      'The base case returns 1 for n ≤ 1. For larger n, the function returns n × factorial(n − 1), so the call stack unwinds with the product already built.',
    analogy:
      'A line of people passing a box back to the front: the last person starts the count at 1, and each person multiplies by their own number as the box returns.',
    steps: [
      'Start and read n.',
      'Reject negative n and values above 20.',
      'Call factorial(n).',
      'The function returns 1 when n is 0 or 1.',
      'Otherwise it returns n × factorial(n − 1); print the final result.',
    ],
    pseudocode: `function Factorial(n)
  if n ≤ 1 then return 1
  return n × Factorial(n − 1)

procedure Main
  read n
  print Factorial(n)
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      note: 'There are n nested calls, so the call stack uses O(n) space.',
    },
    useCases: ['Teaching base cases and stack unwinding', 'Combinatorics and permutation counts'],
    walkthrough: [
      {
        title: 'Base case stops the recursion',
        detail: 'factorial(1) returns 1 without making another call, so the stack cannot grow forever.',
      },
      {
        title: 'Work happens while unwinding',
        detail: 'Each waiting frame multiplies its own n by the value returned from the frame below.',
      },
      {
        title: 'Overflow guard',
        detail: '20! fits in unsigned long long; larger inputs are rejected before overflow.',
      },
    ],
    visualizer: {
      kind: 'recursion',
      n: 6,
    },
    code: String.raw`#include <stdio.h>

unsigned long long factorial(int n) {
    if (n <= 1) {
        return 1;
    }
    return (unsigned long long)n * factorial(n - 1);
}

int main(void) {
    int n;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 0) {
        printf("Factorial is not defined for negative numbers.\n");
        return 1;
    }
    if (n > 20) {
        printf("Please enter n <= 20 to avoid overflow.\n");
        return 1;
    }

    printf("Factorial of %d = %llu\n", n, factorial(n));
    return 0;
}`,
    input: `6`,
    output: "Factorial of 6 = 720\n",
    tags: ['experiment', 'CO5', 'recursion', 'factorial'],
  }),
  experiment({
    id: 'exp-8-pascal-triangle-recursion',
    title: 'EXP-8 · Pascal’s Triangle Using Recursion',
    coTag: 'CO5',
    difficulty: 'Intermediate',
    problem: 'Print the first N rows of Pascal’s triangle using a recursive function.',
    approach:
      'The value at row r and column c is 1 when c is 0 or c equals r. Every other entry is the sum of the two entries above it: pascal(r − 1, c − 1) + pascal(r − 1, c).',
    analogy:
      'Each brick in a triangular wall rests on the two bricks directly above it; the edge bricks are single supports and stay at 1.',
    steps: [
      'Start and read the number of rows N.',
      'For each row r from 0 to N − 1, print entries for c = 0 to r.',
      'Call pascal(r, c) for each entry.',
      'The base case returns 1 at the left and right edges.',
      'Otherwise return the sum of the two recursive entries above.',
    ],
    pseudocode: `function Pascal(row, col)
  if col = 0 or col = row then return 1
  return Pascal(row − 1, col − 1) + Pascal(row − 1, col)

procedure Main
  read n
  for row ← 0 to n − 1 do
     for col ← 0 to row do print Pascal(row, col)
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(2ⁿ)',
      worst: 'O(2ⁿ)',
      space: 'O(n)',
      note: 'The plain recursive definition recomputes overlapping entries; it is used here to demonstrate recursion, not for large N.',
    },
    useCases: ['Teaching recursive decomposition', 'Combinatorics and binomial coefficients'],
    walkthrough: [
      {
        title: 'Edges are always 1',
        detail: 'The base case col == 0 || col == row stops the recursion at the triangle edges.',
      },
      {
        title: 'Two recursive calls',
        detail: 'An interior value is the sum of the two values above it.',
      },
      {
        title: 'Call count grows quickly',
        detail: 'The same cell is recomputed many times, which is why the time complexity is exponential.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `1
1 1
1 2 1
1 3 3 1
1 4 6 4 1`,
    },
    code: String.raw`#include <stdio.h>

int pascal(int row, int col) {
    if (col == 0 || col == row) {
        return 1;
    }
    return pascal(row - 1, col - 1) + pascal(row - 1, col);
}

int main(void) {
    int n, row, col;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1 || n > 20) {
        printf("Please enter N between 1 and 20.\n");
        return 1;
    }

    for (row = 0; row < n; row++) {
        for (col = 0; col <= row; col++) {
            if (col > 0) {
                putchar(' ');
            }
            printf("%d", pascal(row, col));
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `5`,
    output: "1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1\n",
    tags: ['experiment', 'CO5', 'recursion', 'pascal'],
  }),

  experiment({
    id: 'exp-9-matrix-multiplication',
    title: 'EXP-9 · Matrix Multiplication',
    coTag: 'CO4',
    difficulty: 'Intermediate',
    problem: 'Multiply an r1 × c1 matrix by a c1 × c2 matrix and print the r1 × c2 product.',
    approach:
      'Read the shared inner dimension and both matrices. For every product cell (i, j), accumulate a[i][k] × b[k][j] over k from 0 to c1 − 1.',
    analogy:
      'Each product entry is a row of A meeting a column of B: multiply matching positions and add the results.',
    steps: [
      'Start and read r1, c1, and c2.',
      'Check that all dimensions are between 1 and 10.',
      'Read matrix A with r1 rows and c1 columns.',
      'Read matrix B with c1 rows and c2 columns.',
      'For each product cell, sum a[i][k] × b[k][j] over k, then print the result matrix.',
    ],
    pseudocode: `procedure MatrixMultiply
  read r1, c1, c2
  read matrix A[r1][c1]
  read matrix B[c1][c2]
  for i ← 0 to r1 − 1 do
     for j ← 0 to c2 − 1 do
        result[i][j] ← 0
        for k ← 0 to c1 − 1 do
           result[i][j] += A[i][k] × B[k][j]
  print result
end procedure`,
    complexity: {
      best: 'O(r1 × c1 × c2)',
      average: 'O(r1 × c1 × c2)',
      worst: 'O(r1 × c1 × c2)',
      space: 'O(r1 × c2)',
      note: 'Every output cell performs c1 multiplications and additions.',
    },
    useCases: ['Computer graphics transformations', 'Solving systems of linear equations'],
    walkthrough: [
      {
        title: 'Shared dimension',
        detail: 'The number of columns in A must equal the number of rows in B, which is why c1 is used twice.',
      },
      {
        title: 'Triple loop',
        detail: 'The outer two loops choose the output cell and the inner loop performs the dot product.',
      },
      {
        title: 'Zero before accumulating',
        detail: 'result[i][j] must be reset to 0 before adding the products.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Matrix A:
1 2
3 4
Matrix B:
5 6
7 8
result[0][0] = 1×5 + 2×7 = 19
result[0][1] = 1×6 + 2×8 = 22
result[1][0] = 3×5 + 4×7 = 43
result[1][1] = 3×6 + 4×8 = 50
Print the product matrix`,
    },
    code: String.raw`#include <stdio.h>

#define MAX 10

int main(void) {
    int r1, c1, c2;
    int i, j, k;
    int a[MAX][MAX], b[MAX][MAX], result[MAX][MAX];

    if (scanf("%d %d %d", &r1, &c1, &c2) != 3) {
        printf("Invalid input.\n");
        return 1;
    }
    if (r1 < 1 || c1 < 1 || c2 < 1 || r1 > MAX || c1 > MAX || c2 > MAX) {
        printf("Dimensions must be between 1 and %d.\n", MAX);
        return 1;
    }

    for (i = 0; i < r1; i++) {
        for (j = 0; j < c1; j++) {
            if (scanf("%d", &a[i][j]) != 1) {
                return 1;
            }
        }
    }
    for (i = 0; i < c1; i++) {
        for (j = 0; j < c2; j++) {
            if (scanf("%d", &b[i][j]) != 1) {
                return 1;
            }
        }
    }

    for (i = 0; i < r1; i++) {
        for (j = 0; j < c2; j++) {
            result[i][j] = 0;
            for (k = 0; k < c1; k++) {
                result[i][j] += a[i][k] * b[k][j];
            }
        }
    }

    printf("Product matrix:\n");
    for (i = 0; i < r1; i++) {
        for (j = 0; j < c2; j++) {
            if (j > 0) {
                putchar(' ');
            }
            printf("%d", result[i][j]);
        }
        putchar('\n');
    }
    return 0;
}`,
    input: `2 2 2
1 2
3 4
5 6
7 8`,
    output: "Product matrix:\n19 22\n43 50\n",
    tags: ['experiment', 'CO4', 'arrays', 'matrices'],
  }),
  experiment({
    id: 'exp-9-second-largest',
    title: 'EXP-9 · Second Largest Element',
    coTag: 'CO4',
    difficulty: 'Beginner',
    problem: 'Find the second largest distinct element of an unsorted array.',
    approach:
      'Scan the array once. Keep the largest and second largest values; when a new largest appears, the old largest becomes the second largest. Ignore duplicates of the largest.',
    analogy:
      'A high-jump competition: whenever a new record is set, the previous record becomes the second-best height.',
    steps: [
      'Start and read the array size and elements.',
      'Set largest and second to the smallest possible integer.',
      'For each element, if it is bigger than largest, move largest to second and update largest.',
      'Otherwise, if it is smaller than largest but bigger than second, update second.',
      'If second was never updated, report that no second largest exists.',
    ],
    pseudocode: `procedure SecondLargest
  read n and array A
  largest ← −∞
  second ← −∞
  for each value in A do
     if value > largest then
        second ← largest
        largest ← value
     else if value < largest and value > second then
        second ← value
  print second
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'One pass over the array is enough; only two extra variables are needed.',
    },
    useCases: ['Leaderboards and ranking systems', 'Learning single-pass array scans'],
    walkthrough: [
      {
        title: 'Move the old champion down',
        detail: 'When a new largest appears, the previous largest is automatically the best candidate for second.',
      },
      {
        title: 'Ignore duplicates',
        detail: 'The value < largest condition prevents a repeated maximum from becoming the second largest.',
      },
      {
        title: 'No second value',
        detail: 'If all elements are equal, second stays at INT_MIN and the program prints a clear message.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Array: 9 4 17 17 8 2
largest = 9, second = -∞
4 updates second to 4
17 updates second to 9 and largest to 17
The next 17 is ignored because it equals largest
8 and 2 do not beat second = 9
Print "Second largest element = 9"`,
    },
    code: String.raw`#include <stdio.h>
#include <limits.h>

#define MAX 100

int main(void) {
    int n, i;
    int arr[MAX];
    int largest, second;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 2 || n > MAX) {
        printf("Please enter between 2 and %d elements.\n", MAX);
        return 1;
    }
    for (i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) {
            printf("Invalid input.\n");
            return 1;
        }
    }

    largest = INT_MIN;
    second = INT_MIN;
    for (i = 0; i < n; i++) {
        if (arr[i] > largest) {
            second = largest;
            largest = arr[i];
        } else if (arr[i] < largest && arr[i] > second) {
            second = arr[i];
        }
    }

    if (second == INT_MIN) {
        printf("There is no second largest element.\n");
    } else {
        printf("Second largest element = %d\n", second);
    }
    return 0;
}`,
    input: `6
9 4 17 17 8 2`,
    output: "Second largest element = 9\n",
    tags: ['experiment', 'CO4', 'arrays', 'single-pass'],
  }),
  experiment({
    id: 'exp-9-palindrome-string',
    title: 'EXP-9 · Palindrome String',
    coTag: 'CO4',
    difficulty: 'Beginner',
    problem: 'Check whether a given string is a palindrome, ignoring case and non-alphanumeric characters.',
    approach:
      'Use two indexes, one at each end of the string. Skip non-alphanumeric characters, compare the remaining characters case-insensitively, and move both indexes inward.',
    analogy:
      'Reading a word from both ends at the same time; if every pair of facing letters matches, the word is symmetric.',
    steps: [
      'Start and read a line of text.',
      'Remove the trailing newline; handle an empty string.',
      'Set left = 0 and right = length − 1.',
      'Skip non-alphanumeric characters on both sides.',
      'Compare lower-case versions of the facing characters; mismatch means not a palindrome.',
    ],
    pseudocode: `procedure Palindrome
  read text
  left ← 0
  right ← length − 1
  while left < right do
     skip non-alphanumeric characters
     if lower(text[left]) ≠ lower(text[right]) then return false
     left ← left + 1
     right ← right − 1
  return true
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      note: 'Each character is visited at most once; the input string itself uses O(n) space.',
    },
    useCases: ['Text validation and word games', 'Learning two-pointer string algorithms'],
    walkthrough: [
      {
        title: 'Two pointers move inward',
        detail: 'left and right start at the ends and move toward the middle after every successful comparison.',
      },
      {
        title: 'Ignore punctuation',
        detail: 'The isalnum checks let phrases such as "A man, a plan, a canal: Panama" pass.',
      },
      {
        title: 'Case-insensitive compare',
        detail: 'Both characters are converted with tolower before the equality test.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read "madam"
left = 0 ('m'), right = 4 ('m') → match
left = 1 ('a'), right = 3 ('a') → match
left = 2 ('d'), right = 2 → pointers meet
Print "madam is a palindrome."`,
    },
    code: String.raw`#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char text[200];
    int left, right;
    int palindrome = 1;

    if (fgets(text, sizeof text, stdin) == NULL) {
        return 1;
    }
    text[strcspn(text, "\r\n")] = '\0';

    if (text[0] == '\0') {
        printf("Empty string is a palindrome.\n");
        return 0;
    }

    left = 0;
    right = (int)strlen(text) - 1;
    while (left < right) {
        while (left < right && !isalnum((unsigned char)text[left])) {
            left++;
        }
        while (left < right && !isalnum((unsigned char)text[right])) {
            right--;
        }
        if (tolower((unsigned char)text[left]) != tolower((unsigned char)text[right])) {
            palindrome = 0;
            break;
        }
        left++;
        right--;
    }

    if (palindrome) {
        printf("%s is a palindrome.\n", text);
    } else {
        printf("%s is not a palindrome.\n", text);
    }
    return 0;
}`,
    input: `madam`,
    output: "madam is a palindrome.\n",
    tags: ['experiment', 'CO4', 'strings', 'two-pointers'],
  }),
  experiment({
    id: 'exp-9-bubble-sort',
    title: 'EXP-9 · Bubble Sort',
    coTag: 'CO4',
    difficulty: 'Beginner',
    problem: 'Sort a list of elements in ascending order using bubble sort.',
    approach:
      'Repeatedly compare adjacent elements and swap them when they are out of order. After pass i, the largest i elements are locked at the end of the array.',
    analogy:
      'Bubbles rising through water: the largest values gradually move to the top (the end of the array) one swap at a time.',
    steps: [
      'Start and read the array size and elements.',
      'Repeat passes from 0 to n − 2.',
      'In each pass, compare every adjacent pair in the unsorted prefix.',
      'Swap the pair when the left value is larger.',
      'After the passes, print the sorted array.',
    ],
    pseudocode: `procedure BubbleSort
  read array A
  for i ← 0 to n − 2 do
     for j ← 0 to n − 2 − i do
        if A[j] > A[j + 1] then swap A[j], A[j + 1]
  print A
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'The plain version is O(n²); an early-exit flag can make an already sorted array O(n).',
    },
    useCases: ['Teaching comparison-based sorting', 'Small arrays where simplicity matters'],
    walkthrough: [
      {
        title: 'Adjacent comparisons',
        detail: 'Only neighbouring elements are compared, which is what makes bubble sort easy to trace.',
      },
      {
        title: 'Shrinking unsorted region',
        detail: 'Each pass fixes one more value at the end, so the inner loop can stop earlier.',
      },
      {
        title: 'In-place swaps',
        detail: 'A temporary variable swaps two elements without allocating another array.',
      },
    ],
    visualizer: {
      kind: 'bars',
      data: [64, 34, 25, 12, 22, 11],
    },
    code: String.raw`#include <stdio.h>

#define MAX 100

int main(void) {
    int n, i, j, temp;
    int arr[MAX];

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1 || n > MAX) {
        printf("Please enter between 1 and %d elements.\n", MAX);
        return 1;
    }
    for (i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) {
            printf("Invalid input.\n");
            return 1;
        }
    }

    for (i = 0; i < n - 1; i++) {
        for (j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }

    printf("Sorted array:");
    for (i = 0; i < n; i++) {
        printf(" %d", arr[i]);
    }
    printf("\n");
    return 0;
}`,
    input: `6
64 34 25 12 22 11`,
    output: "Sorted array: 11 12 22 25 34 64\n",
    tags: ['experiment', 'CO4', 'arrays', 'sorting', 'bubble-sort'],
  }),
  experiment({
    id: 'exp-9-selection-sort',
    title: 'EXP-9 · Selection Sort',
    coTag: 'CO4',
    difficulty: 'Beginner',
    problem: 'Sort a list of elements in ascending order using selection sort.',
    approach:
      'For each position i, scan the remaining suffix for the smallest value and swap it into position i. The prefix grows sorted from left to right.',
    analogy:
      'Choosing the shortest person from a line and moving them to the front, then repeating with the remaining people.',
    steps: [
      'Start and read the array size and elements.',
      'For i = 0 to n − 2, assume position i holds the minimum.',
      'Scan j from i + 1 to n − 1 and record the index of the smallest value.',
      'Swap the minimum into position i.',
      'Print the sorted array.',
    ],
    pseudocode: `procedure SelectionSort
  read array A
  for i ← 0 to n − 2 do
     minIndex ← i
     for j ← i + 1 to n − 1 do
        if A[j] < A[minIndex] then minIndex ← j
     swap A[i], A[minIndex]
  print A
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'The scan always examines the whole unsorted suffix, even when the array is already sorted.',
    },
    useCases: ['Sorting when the number of writes must be small', 'Teaching minimum-finding passes'],
    walkthrough: [
      {
        title: 'Find the minimum index',
        detail: 'The inner loop remembers where the smallest remaining value lives.',
      },
      {
        title: 'One swap per pass',
        detail: 'After the scan, a single swap places the minimum in its final position.',
      },
      {
        title: 'Sorted prefix grows',
        detail: 'Positions before i are already final and never change again.',
      },
    ],
    visualizer: {
      kind: 'bars',
      data: [29, 10, 14, 37, 13, 5],
    },
    code: String.raw`#include <stdio.h>

#define MAX 100

int main(void) {
    int n, i, j, minIndex, temp;
    int arr[MAX];

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1 || n > MAX) {
        printf("Please enter between 1 and %d elements.\n", MAX);
        return 1;
    }
    for (i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) {
            printf("Invalid input.\n");
            return 1;
        }
    }

    for (i = 0; i < n - 1; i++) {
        minIndex = i;
        for (j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIndex]) {
                minIndex = j;
            }
        }
        if (minIndex != i) {
            temp = arr[i];
            arr[i] = arr[minIndex];
            arr[minIndex] = temp;
        }
    }

    printf("Sorted array:");
    for (i = 0; i < n; i++) {
        printf(" %d", arr[i]);
    }
    printf("\n");
    return 0;
}`,
    input: `6
29 10 14 37 13 5`,
    output: "Sorted array: 5 10 13 14 29 37\n",
    tags: ['experiment', 'CO4', 'arrays', 'sorting', 'selection-sort'],
  }),
  experiment({
    id: 'exp-9-insertion-sort',
    title: 'EXP-9 · Insertion Sort',
    coTag: 'CO4',
    difficulty: 'Beginner',
    problem: 'Sort a list of elements in ascending order using insertion sort.',
    approach:
      'Grow a sorted prefix from left to right. For each new value, shift larger elements in the prefix one slot right and insert the value into the gap.',
    analogy:
      'Sorting playing cards in your hand: pick up the next card and slide it left until it sits in the correct order.',
    steps: [
      'Start and read the array size and elements.',
      'Treat the first element as a sorted prefix of length one.',
      'For i = 1 to n − 1, store key = arr[i].',
      'Shift every prefix value greater than key one position right.',
      'Insert key into the empty gap and print the sorted array.',
    ],
    pseudocode: `procedure InsertionSort
  read array A
  for i ← 1 to n − 1 do
     key ← A[i]
     j ← i − 1
     while j ≥ 0 and A[j] > key do
        A[j + 1] ← A[j]
        j ← j − 1
     A[j + 1] ← key
  print A
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
      note: 'Nearly sorted data needs very few shifts, while reverse-sorted data causes the maximum number of moves.',
    },
    useCases: ['Sorting small or nearly sorted arrays', 'Teaching incremental invariants'],
    walkthrough: [
      {
        title: 'Save the key',
        detail: 'key holds the value being inserted so shifting does not overwrite it.',
      },
      {
        title: 'Shift, do not swap',
        detail: 'Larger prefix values move one slot right until the correct gap appears.',
      },
      {
        title: 'Insert once',
        detail: 'After the while loop, arr[j + 1] is the only position where key belongs.',
      },
    ],
    visualizer: {
      kind: 'bars',
      data: [8, 3, 5, 1, 9, 2],
    },
    code: String.raw`#include <stdio.h>

#define MAX 100

int main(void) {
    int n, i, j, key;
    int arr[MAX];

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1 || n > MAX) {
        printf("Please enter between 1 and %d elements.\n", MAX);
        return 1;
    }
    for (i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) {
            printf("Invalid input.\n");
            return 1;
        }
    }

    for (i = 1; i < n; i++) {
        key = arr[i];
        j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }

    printf("Sorted array:");
    for (i = 0; i < n; i++) {
        printf(" %d", arr[i]);
    }
    printf("\n");
    return 0;
}`,
    input: `6
8 3 5 1 9 2`,
    output: "Sorted array: 1 2 3 5 8 9\n",
    tags: ['experiment', 'CO4', 'arrays', 'sorting', 'insertion-sort'],
  }),
  experiment({
    id: 'exp-9-sort-names',
    title: 'EXP-9 · Sort Names in a 2D Character Array',
    coTag: 'CO4',
    difficulty: 'Intermediate',
    problem: 'Read a list of names into a 2D character array and sort them alphabetically.',
    approach:
      'Store each name in one row of a char[n][MAX_LEN] array. Use strcmp to compare rows and strcpy with a temporary buffer to swap them during bubble sort.',
    analogy:
      'A shelf of labelled boxes: compare two labels, then physically swap the boxes until the labels read alphabetically.',
    steps: [
      'Start and read the number of names.',
      'Read each name into a separate row with a bounded %49s conversion.',
      'Compare adjacent names with strcmp.',
      'Swap out-of-order rows with strcpy through a temporary buffer.',
      'Print the sorted names one per line.',
    ],
    pseudocode: `procedure SortNames
  read n
  read names[0..n−1]
  for i ← 0 to n − 2 do
     for j ← 0 to n − 2 − i do
        if strcmp(names[j], names[j+1]) > 0 then
           swap names[j], names[j+1]
  print names
end procedure`,
    complexity: {
      best: 'O(n² × L)',
      average: 'O(n² × L)',
      worst: 'O(n² × L)',
      space: 'O(n × L)',
      note: 'Each string comparison and copy costs up to L characters, and bubble sort performs O(n²) comparisons.',
    },
    useCases: ['Sorting directories and contact lists', 'Learning 2D character arrays and string functions'],
    walkthrough: [
      {
        title: 'One row per name',
        detail: 'names[i] is a character array large enough for one name plus the terminating null byte.',
      },
      {
        title: 'Compare with strcmp',
        detail: 'strcmp returns a positive value when the left name should come later alphabetically.',
      },
      {
        title: 'Swap with strcpy',
        detail: 'A temporary buffer holds one name while the two rows exchange contents.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read 5 names: Rahul, Ananya, Vikram, Priya, Arjun
Compare Rahul and Ananya → swap
Compare Rahul and Vikram → keep
Continue bubble passes
Sorted order: Ananya, Arjun, Priya, Rahul, Vikram`,
    },
    code: String.raw`#include <stdio.h>
#include <string.h>

#define MAX_NAMES 50
#define MAX_LEN 50

int main(void) {
    int n, i, j;
    char names[MAX_NAMES][MAX_LEN];
    char temp[MAX_LEN];

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1 || n > MAX_NAMES) {
        printf("Please enter between 1 and %d names.\n", MAX_NAMES);
        return 1;
    }

    for (i = 0; i < n; i++) {
        if (scanf("%49s", names[i]) != 1) {
            printf("Invalid input.\n");
            return 1;
        }
    }

    for (i = 0; i < n - 1; i++) {
        for (j = 0; j < n - 1 - i; j++) {
            if (strcmp(names[j], names[j + 1]) > 0) {
                strcpy(temp, names[j]);
                strcpy(names[j], names[j + 1]);
                strcpy(names[j + 1], temp);
            }
        }
    }

    printf("Sorted names:\n");
    for (i = 0; i < n; i++) {
        printf("%s\n", names[i]);
    }
    return 0;
}`,
    input: `5
Rahul
Ananya
Vikram
Priya
Arjun`,
    output: "Sorted names:\nAnanya\nArjun\nPriya\nRahul\nVikram\n",
    tags: ['experiment', 'CO4', 'strings', 'sorting'],
  }),
  experiment({
    id: 'exp-9-concatenate-strings-pointers',
    title: 'EXP-9 · Concatenate Strings Using Pointers',
    coTag: 'CO4',
    difficulty: 'Beginner',
    problem: 'Concatenate two strings using pointers instead of strcat.',
    approach:
      'Move a destination pointer to the end of the first string, then copy one character at a time from the source string through another pointer. Finish with a null terminator.',
    analogy:
      'Walking to the end of a sentence with a pen, then writing the second sentence immediately after the last word.',
    steps: [
      'Start and read the first and second strings.',
      'Remove trailing newlines from both.',
      'Set dest to the first string and advance it until it points at the null terminator.',
      'Copy each character from source to dest, advancing both pointers.',
      'Write the terminating null byte and print the combined string.',
    ],
    pseudocode: `procedure Concat
  read first, second
  dest ← first
  while *dest ≠ '\0' do dest ← dest + 1
  src ← second
  while *src ≠ '\0' do
     *dest ← *src
     dest ← dest + 1
     src ← src + 1
  *dest ← '\0'
  print first
end procedure`,
    complexity: {
      best: 'O(n + m)',
      average: 'O(n + m)',
      worst: 'O(n + m)',
      space: 'O(n + m)',
      note: 'Every character of both strings is visited once; the destination buffer must have room for both.',
    },
    useCases: ['Building messages from parts', 'Learning pointer traversal and null terminators'],
    walkthrough: [
      {
        title: 'Find the end',
        detail: 'The first while loop advances dest until it points at the null byte that ends the first string.',
      },
      {
        title: 'Copy character by character',
        detail: 'The second loop copies *src into *dest and advances both pointers.',
      },
      {
        title: 'Terminate the result',
        detail: 'A string is not complete until a null byte marks its end.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read first = "Code"
Read second = "Learn"
dest walks to the end of "Code"
Copy 'L', 'e', 'a', 'r', 'n' into dest
Write the null terminator
Print "Concatenated string: CodeLearn"`,
    },
    code: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char first[200];
    char second[100];
    char *dest;
    char *src;

    if (fgets(first, sizeof first, stdin) == NULL) {
        return 1;
    }
    first[strcspn(first, "\r\n")] = '\0';

    if (fgets(second, sizeof second, stdin) == NULL) {
        return 1;
    }
    second[strcspn(second, "\r\n")] = '\0';

    dest = first;
    while (*dest != '\0') {
        dest++;
    }

    src = second;
    while (*src != '\0') {
        *dest = *src;
        dest++;
        src++;
    }
    *dest = '\0';

    printf("Concatenated string: %s\n", first);
    return 0;
}`,
    input: `Code
Learn`,
    output: "Concatenated string: CodeLearn\n",
    tags: ['experiment', 'CO4', 'strings', 'pointers'],
  }),

  experiment({
    id: 'exp-10-student-structures',
    title: 'EXP-10 · Student Records with Structures',
    coTag: 'CO6',
    difficulty: 'Intermediate',
    problem: 'Store student records (ID, name, age) in an array of structures and sort them by age.',
    approach:
      'Define a struct Student with id, name, and age fields. Read an array of records, then bubble-sort the array by comparing ages. Whole structures are swapped as single values.',
    analogy:
      'Each student is a labelled folder containing three fields; sorting the shelf moves the entire folder, not just one page.',
    steps: [
      'Start and read the number of students.',
      'Read id, name, and age into each structure.',
      'Compare adjacent students by age.',
      'Swap the entire structures when the ages are out of order.',
      'Print the sorted records.',
    ],
    pseudocode: `structure Student
  id: integer
  name: string
  age: integer

procedure SortStudents
  read n
  read students[0..n−1]
  for i ← 0 to n − 2 do
     for j ← 0 to n − 2 − i do
        if students[j].age > students[j+1].age then
           swap students[j], students[j+1]
  print students
end procedure`,
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(n)',
      note: 'Bubble sort takes O(n²) comparisons; the array of records uses O(n) space.',
    },
    useCases: ['Student and employee record systems', 'Learning structures and array sorting'],
    walkthrough: [
      {
        title: 'One structure, three fields',
        detail: 'The struct groups id, name, and age so they move together.',
      },
      {
        title: 'Compare one field',
        detail: 'Sorting by age only reads students[j].age, but the swap exchanges the whole record.',
      },
      {
        title: 'Structure assignment',
        detail: 'C copies all fields when one structure is assigned to another, which makes the swap simple.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read 4 students
101 Rahul 21
102 Ananya 20
103 Vikram 22
104 Priya 19
Sort by age: Priya 19, Ananya 20, Rahul 21, Vikram 22
Print "Students sorted by age:" and each record`,
    },
    code: String.raw`#include <stdio.h>

#define MAX 50

struct Student {
    int id;
    char name[50];
    int age;
};

int main(void) {
    struct Student students[MAX];
    struct Student temp;
    int n, i, j;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1 || n > MAX) {
        printf("Please enter between 1 and %d students.\n", MAX);
        return 1;
    }

    for (i = 0; i < n; i++) {
        if (scanf("%d %49s %d", &students[i].id, students[i].name, &students[i].age) != 3) {
            printf("Invalid input.\n");
            return 1;
        }
    }

    for (i = 0; i < n - 1; i++) {
        for (j = 0; j < n - 1 - i; j++) {
            if (students[j].age > students[j + 1].age) {
                temp = students[j];
                students[j] = students[j + 1];
                students[j + 1] = temp;
            }
        }
    }

    printf("Students sorted by age:\n");
    for (i = 0; i < n; i++) {
        printf("%d %s %d\n", students[i].id, students[i].name, students[i].age);
    }
    return 0;
}`,
    input: `4
101 Rahul 21
102 Ananya 20
103 Vikram 22
104 Priya 19`,
    output: "Students sorted by age:\n104 Priya 19\n102 Ananya 20\n101 Rahul 21\n103 Vikram 22\n",
    tags: ['experiment', 'CO6', 'structures', 'sorting'],
  }),
  experiment({
    id: 'exp-10-complex-structure-sum',
    title: 'EXP-10 · Add Complex Numbers with a Structure',
    coTag: 'CO6',
    difficulty: 'Beginner',
    problem: 'Represent a complex number with a structure and add two complex numbers by passing the structure to a function.',
    approach:
      'A Complex structure stores real and imag. add() receives two structures by value, adds the matching parts, and returns a new structure.',
    analogy:
      'Two arrows on a map: adding complex numbers adds their horizontal and vertical components independently.',
    steps: [
      'Start and read the real and imaginary parts of both numbers.',
      'Pass both structures to add().',
      'Add the real parts and the imaginary parts separately.',
      'Return the resulting structure.',
      'Print the sum in a + bi form.',
    ],
    pseudocode: `structure Complex
  real: real number
  imag: real number

function Add(a: Complex, b: Complex) returns Complex
  result.real ← a.real + b.real
  result.imag ← a.imag + b.imag
  return result

procedure Main
  read a, b
  print Add(a, b)
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'Two additions are enough; the structure is small and copied by value.',
    },
    useCases: ['Signal processing and AC circuit calculations', 'Learning structures as function parameters'],
    walkthrough: [
      {
        title: 'Structure groups the pair',
        detail: 'real and imag stay together, so the function signature stays simple.',
      },
      {
        title: 'Pass by value',
        detail: 'add() receives copies, so the original complex numbers are not modified.',
      },
      {
        title: 'Format the sign',
        detail: 'The program prints a separate sign character so negative imaginary parts read correctly.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read a = 3.00 + 4.00i
Read b = 5.00 - 2.00i
real = 3.00 + 5.00 = 8.00
imag = 4.00 + (-2.00) = 2.00
Print "Sum = 8.00 + 2.00i"`,
    },
    code: String.raw`#include <stdio.h>

struct Complex {
    double real;
    double imag;
};

struct Complex add(struct Complex a, struct Complex b) {
    struct Complex sum;
    sum.real = a.real + b.real;
    sum.imag = a.imag + b.imag;
    return sum;
}

int main(void) {
    struct Complex a, b, sum;
    double imag;

    if (scanf("%lf %lf", &a.real, &a.imag) != 2) {
        printf("Invalid input.\n");
        return 1;
    }
    if (scanf("%lf %lf", &b.real, &b.imag) != 2) {
        printf("Invalid input.\n");
        return 1;
    }

    sum = add(a, b);
    imag = sum.imag < 0.0 ? -sum.imag : sum.imag;
    printf("Sum = %.2f %c %.2fi\n", sum.real, sum.imag < 0.0 ? '-' : '+', imag);
    return 0;
}`,
    input: `3 4
5 -2`,
    output: "Sum = 8.00 + 2.00i\n",
    tags: ['experiment', 'CO6', 'structures', 'complex-numbers'],
  }),
  experiment({
    id: 'exp-10-complex-union-sum',
    title: 'EXP-10 · Add Complex Numbers with a Union',
    coTag: 'CO6',
    difficulty: 'Intermediate',
    problem: 'Rewrite the complex-number addition using a union, then compare whether a structure or a union is the better choice.',
    approach:
      'The union shares one memory block between a two-field struct and a two-element array. The addition still uses the struct members. A structure is better for complex numbers because real and imaginary parts must exist at the same time; a union only saves space when exactly one member is active.',
    analogy:
      'A structure is a two-drawer cabinet where both drawers exist together. A union is one drawer with two labels: it can hold either view, but not two independent values at once.',
    steps: [
      'Start and read the real and imaginary parts of both numbers.',
      'Store each number in a union containing a struct view and an array view.',
      'Access the struct view to add the matching parts.',
      'Print the result.',
      'Compare: a structure keeps both parts alive; a union overlays them in one storage block.',
    ],
    pseudocode: `union Complex
  parts: structure { real, imag }
  values: array[2] of real

function Add(a: Complex, b: Complex) returns Complex
  result.parts.real ← a.parts.real + b.parts.real
  result.parts.imag ← a.parts.imag + b.parts.imag
  return result

procedure Main
  read a, b
  print Add(a, b)
end procedure`,
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(1)',
      note: 'The union uses the size of its largest member, but the arithmetic is still constant time.',
    },
    useCases: ['Memory-constrained embedded systems', 'Learning the difference between struct and union'],
    walkthrough: [
      {
        title: 'Overlaid storage',
        detail: 'The struct view and array view start at the same address, so writing one changes the other.',
      },
      {
        title: 'Only one active view',
        detail: 'The program reads and writes the struct view consistently; mixing views without care is unsafe.',
      },
      {
        title: 'Structure wins here',
        detail: 'Complex addition needs real and imag simultaneously, so a structure is the clearer and safer model.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read a = 3.00 + 4.00i
Read b = 5.00 - 2.00i
Union size = max(sizeof(struct view), sizeof(array view))
Access parts.real and parts.imag
Print "Sum = 8.00 + 2.00i"
Conclusion: structure is better for complex numbers`,
    },
    code: String.raw`#include <stdio.h>

typedef union {
    struct {
        double real;
        double imag;
    } parts;
    double values[2];
} Complex;

Complex add(Complex a, Complex b) {
    Complex sum;
    sum.parts.real = a.parts.real + b.parts.real;
    sum.parts.imag = a.parts.imag + b.parts.imag;
    return sum;
}

int main(void) {
    Complex a, b, sum;
    double imag;

    if (scanf("%lf %lf", &a.parts.real, &a.parts.imag) != 2) {
        printf("Invalid input.\n");
        return 1;
    }
    if (scanf("%lf %lf", &b.parts.real, &b.parts.imag) != 2) {
        printf("Invalid input.\n");
        return 1;
    }

    sum = add(a, b);
    imag = sum.parts.imag < 0.0 ? -sum.parts.imag : sum.parts.imag;
    printf("Sum = %.2f %c %.2fi\n", sum.parts.real, sum.parts.imag < 0.0 ? '-' : '+', imag);
    printf("A structure is better here because real and imaginary parts are needed together.\n");
    return 0;
}`,
    input: `3 4
5 -2`,
    output: "Sum = 8.00 + 2.00i\nA structure is better here because real and imaginary parts are needed together.\n",
    tags: ['experiment', 'CO6', 'union', 'structures', 'complex-numbers'],
  }),

  experiment({
    id: 'exp-11-write-read-file',
    title: 'EXP-11 · Write to and Read from second.txt',
    coTag: 'CO6',
    difficulty: 'Beginner',
    problem: 'Read a line from the keyboard, write it to second.txt, reopen the file, read the same data, and display it.',
    approach:
      'Read one line into a buffer, open second.txt in write mode and write the line, close it, reopen in read mode, read the line back, and print it.',
    analogy:
      'Writing a note on paper, closing the notebook, reopening it, and reading the note aloud to confirm it was saved.',
    steps: [
      'Start and read one line from standard input.',
      'Remove the trailing newline.',
      'Open second.txt for writing and check for NULL.',
      'Write the line, close the file, then reopen it for reading.',
      'Read the line back, close the file, and print the confirmation.',
    ],
    pseudocode: `procedure WriteReadFile
  read line
  file ← open("second.txt", write)
  if file = NULL then error
  write line to file
  close file
  file ← open("second.txt", read)
  if file = NULL then error
  read saved line
  close file
  print saved line
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      note: 'The program reads and writes the line once, so time and space grow with the line length.',
    },
    useCases: ['Saving settings or notes', 'Learning fopen modes and file error checks'],
    walkthrough: [
      {
        title: 'Write mode creates the file',
        detail: 'Opening second.txt with "w" creates it if it does not exist and truncates it if it does.',
      },
      {
        title: 'Close before reopening',
        detail: 'fclose flushes buffered data and releases the file handle before the read pass.',
      },
      {
        title: 'Always check fopen',
        detail: 'Both fopen calls test for NULL so a sandbox or permission problem is reported cleanly.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read "C file handling is easy."
Open second.txt in write mode
Write the line and close the file
Reopen second.txt in read mode
Read the line back
Print the confirmation and the saved text`,
    },
    code: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char data[200];
    char buffer[200];
    FILE *file;

    if (fgets(data, sizeof data, stdin) == NULL) {
        return 1;
    }
    data[strcspn(data, "\r\n")] = '\0';

    file = fopen("second.txt", "w");
    if (file == NULL) {
        printf("Could not open second.txt for writing.\n");
        return 1;
    }
    fprintf(file, "%s\n", data);
    fclose(file);

    file = fopen("second.txt", "r");
    if (file == NULL) {
        printf("Could not open second.txt for reading.\n");
        return 1;
    }
    if (fgets(buffer, sizeof buffer, file) == NULL) {
        fclose(file);
        printf("second.txt is empty.\n");
        return 1;
    }
    fclose(file);

    buffer[strcspn(buffer, "\r\n")] = '\0';
    printf("Data written to second.txt\n");
    printf("Data read from second.txt: %s\n", buffer);
    return 0;
}`,
    input: `C file handling is easy.`,
    output: "Data written to second.txt\nData read from second.txt: C file handling is easy.\n",
    tags: ['experiment', 'CO6', 'files', 'file-handling'],
  }),
  experiment({
    id: 'exp-11-file-min-max',
    title: 'EXP-11 · Largest and Smallest in number.txt',
    coTag: 'CO6',
    difficulty: 'Intermediate',
    problem: 'A file named number.txt contains integers. Create the file from sample input, then read it and print the largest and smallest values.',
    approach:
      'Read n and the numbers from standard input, write them to number.txt, close it, reopen it for reading, and scan the values while tracking the minimum and maximum.',
    analogy:
      'Writing a list of temperatures in a notebook, then scanning the list to find the hottest and coldest days.',
    steps: [
      'Start and read the count and the integer values.',
      'Open number.txt for writing and check for NULL.',
      'Write each value on its own line and close the file.',
      'Reopen number.txt for reading and read the first value.',
      'Scan the remaining values, updating largest and smallest; print both.',
    ],
    pseudocode: `procedure FileMinMax
  read n and values
  file ← open("number.txt", write)
  write all values
  close file
  file ← open("number.txt", read)
  read first value into largest and smallest
  while more values do
     update largest and smallest
  close file
  print largest, smallest
end procedure`,
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      note: 'Each value is written once and read once; only two tracking variables are needed.',
    },
    useCases: ['Analysing logs and sensor readings', 'Learning file scanning and min/max tracking'],
    walkthrough: [
      {
        title: 'Create the input file',
        detail: 'The program writes the sample values first, so it works even in an empty sandbox.',
      },
      {
        title: 'Seed both extremes',
        detail: 'The first value read becomes both largest and smallest before the scan continues.',
      },
      {
        title: 'Scan until EOF',
        detail: 'The while loop stops when fscanf can no longer convert another integer.',
      },
    ],
    visualizer: {
      kind: 'timeline',
      text: `Read 6 values: 45 -12 78 0 23 78
Write them to number.txt
Reopen number.txt in read mode
largest = 45, smallest = 45
Update largest to 78 and smallest to -12
Print "Largest = 78" and "Smallest = -12"`,
    },
    code: String.raw`#include <stdio.h>

#define MAX 100

int main(void) {
    int n, i, value;
    int largest, smallest;
    FILE *file;

    if (scanf("%d", &n) != 1) {
        printf("Invalid input.\n");
        return 1;
    }
    if (n < 1 || n > MAX) {
        printf("Please enter between 1 and %d values.\n", MAX);
        return 1;
    }

    file = fopen("number.txt", "w");
    if (file == NULL) {
        printf("Could not open number.txt for writing.\n");
        return 1;
    }
    for (i = 0; i < n; i++) {
        if (scanf("%d", &value) != 1) {
            fclose(file);
            printf("Invalid input.\n");
            return 1;
        }
        fprintf(file, "%d\n", value);
    }
    fclose(file);

    file = fopen("number.txt", "r");
    if (file == NULL) {
        printf("Could not open number.txt for reading.\n");
        return 1;
    }
    if (fscanf(file, "%d", &value) != 1) {
        fclose(file);
        printf("number.txt is empty.\n");
        return 1;
    }

    largest = value;
    smallest = value;
    while (fscanf(file, "%d", &value) == 1) {
        if (value > largest) {
            largest = value;
        }
        if (value < smallest) {
            smallest = value;
        }
    }
    fclose(file);

    printf("Largest = %d\n", largest);
    printf("Smallest = %d\n", smallest);
    return 0;
}`,
    input: `6
45 -12 78 0 23 78`,
    output: "Largest = 78\nSmallest = -12\n",
    tags: ['experiment', 'CO6', 'files', 'file-handling'],
  }),
];
