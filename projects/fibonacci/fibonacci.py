def fibonacci_numbers(n):
    """Generate the first n Fibonacci numbers."""
    fib_sequence = [0, 1]
    while len(fib_sequence) < n:
        next_fib = fib_sequence[-1] + fib_sequence[-2]
        fib_sequence.append(next_fib)
    return fib_sequence

# Calculate and print the first 10 Fibonacci numbers
first_10_fibonacci = fibonacci_numbers(10)
print(first_10_fibonacci)

# Alternatively, print them as space-separated numbers
space_separated_fibonacci = ' '.join(map(str, first_10_fibonacci))
print(space_separated_fibonacci)