---
Type: Academic
Format: Class-Lecture
Domain:
  - ♣Mind
categories:
  - Math
Parent:
Teacher: ""
Academic-Level: Undergraduate
Academic-Year: 1
Lecture-Number: 6
Academic-status: Completed
DATE: 2026-11-05T10:00
cssclasses:
  - math
Tags:
---

# Derivatives

%% col-start %%

%% col-break:b:primary %%

###### Concept & Definition

The derivative is the **instantaneous rate of change** of a function at a point. Geometrically, it is the slope of the tangent line. Physically, it is velocity when the function is position.

%% col-break:b:primary %%

###### Formula

$$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$

Common rules:

- Power: $\frac{d}{dx}x^n = nx^{n-1}$
- Product: $(fg)' = f'g + fg'$
- Chain: $\frac{d}{dx}f(g(x)) = f'(g(x))\,g'(x)$

%% col-end %%

---

### Proof / Derivation

Start from the limit definition and expand $f(x+h)$:

$$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$

For $f(x) = x^2$:

$$\frac{(x+h)^2 - x^2}{h} = \frac{x^2 + 2xh + h^2 - x^2}{h} = 2x + h$$

As $h \to 0$, the expression becomes $2x$. The $h$ term disappears because the secant line becomes the tangent line.

### Examples

1. $f(x) = 3x^4 - 2x + 7$ → $f'(x) = 12x^3 - 2$.
2. $f(x) = \sin(x^2)$ → chain rule: $f'(x) = 2x\cos(x^2)$.
3. $f(x) = \frac{1}{x}$ → $f'(x) = -\frac{1}{x^2}$.

### Common Mistakes

- Forgetting the chain rule when the inside is not just $x$.
- Treating $f'(x)$ as a number instead of a **function**.
- Cancelling $h$ before taking the limit.
- Mixing up the product rule: $(fg)' \neq f'g'$.

### Practice & Homework

- [x] Differentiate ten power functions.
- [x] Derive the quotient rule from the product and chain rules.
- [ ] Exercises 4.2, questions 1–12.
- [ ] Re-derive the chain rule without looking.

### Exam Hints

**Teacher said it will be on the exam:**
- The limit definition, written correctly.
- One chain-rule problem with a trigonometric inside function.
- A word problem where the derivative is a rate (velocity, cost, concentration).

**Stressed as important (repeated it, slowed down, "remember this", "pay attention here"):**
- "The derivative is a function, not a point."
- "If you forget the chain rule, you will lose half the marks."
